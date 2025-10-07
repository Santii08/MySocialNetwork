import { User } from "@/types/common.type";
import { supabase } from "@/utils/supabase";
import { createContext, useContext, useEffect } from "react";
import { AuthContext } from "./AuthContext";

interface DataContextProps {
  getUsers: () => Promise<User[]>;
  getChatMessages: (chatId: string) => Promise<any[]>;
  getOrCreateChat: (otherUserId: string) => Promise<any>;
  sendMessage: (chatId: string, text: string, imageUri?: string | null) => Promise<any>;
  deleteChat: (chatId: string) => Promise<boolean>;
  pinChat: (chatId: string, pinned: boolean) => Promise<boolean>;
  subscribeToChat: (
    chatId: string,
    callback: (newMessage: any) => void
  ) => () => void;
}

export const DataContext = createContext<DataContextProps>(
  {} as DataContextProps
);

export const DataProvider = ({ children }: any) => {
  const { user } = useContext(AuthContext);

  // 🟢 Escucha global (debug)
  useEffect(() => {
    const channel = supabase
      .channel("global-messages")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages" },
        (payload) => console.log("📩 Evento global detectado:", payload)
      )
      .subscribe((status) => console.log("🔌 Estado Realtime:", status));

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // ✅ Obtener todos los usuarios menos el logueado
  const getUsers = async (): Promise<User[]> => {
    try {
      const { data, error } = await supabase
        .from("usuarios")
        .select("*")
        .neq("id", user?.id);
      if (error) throw error;
      return (data as User[]) ?? [];
    } catch (error) {
      console.log("Error getUsers:", error);
      return [];
    }
  };

  // ✅ Obtener mensajes de un chat
  const getChatMessages = async (chatId: string) => {
    try {
      const { data, error } = await supabase
        .from("messages")
        .select(`
          id,
          chat_id,
          sent_by,
          text,
          image_url,
          created_at
        `)
        .eq("chat_id", chatId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    } catch (err) {
      console.log("Error getChatMessages:", err);
      return [];
    }
  };

  // ✅ Obtener o crear chat
  const getOrCreateChat = async (otherUserId: string) => {
    try {
      if (!user?.id) throw new Error("Usuario no autenticado");

      const filter = [
        `and(user_id_1.eq.${user.id},user_id_2.eq.${otherUserId})`,
        `and(user_id_1.eq.${otherUserId},user_id_2.eq.${user.id})`,
      ].join(",");

      const { data: existingChat, error: findError } = await supabase
        .from("chats")
        .select("*")
        .or(filter)
        .maybeSingle();

      if (findError) throw findError;
      if (existingChat) return existingChat;

      const { data: newChat, error: insertError } = await supabase
        .from("chats")
        .insert({
          user_id_1: user.id,
          user_id_2: otherUserId,
        })
        .select()
        .single();

      if (insertError) throw insertError;
      return newChat;
    } catch (err) {
      console.log("Error getOrCreateChat:", err);
      return null;
    }
  };

  // ✅ Enviar mensaje (texto o imagen)
  const sendMessage = async (
    chatId: string,
    text: string,
    imageUri?: string | null
  ) => {
    try {
      if (!user?.id) {
        console.log("⚠️ No hay usuario logueado");
        return null;
      }

      // 1️⃣ Crear mensaje base
      const { data: messageData, error: messageError } = await supabase
        .from("messages")
        .insert({
          chat_id: chatId,
          sent_by: user.id,
          text: text || null,
          image_url: null,
        })
        .select()
        .single();

      if (messageError) throw messageError;
      const messageId = messageData.id;

      // 2️⃣ Subir imagen si existe
      if (imageUri) {
        const response = await fetch(imageUri);
        const blob = await response.blob();
        const fileName = `${messageId}-${Date.now()}.jpg`;

        const { error: uploadError } = await supabase.storage
          .from("chat-media")
          .upload(fileName, blob, { contentType: "image/jpeg" });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("chat-media")
          .getPublicUrl(fileName);

        const imageUrl = publicUrlData.publicUrl;

        // 3️⃣ Actualizar mensaje con la URL
        const { error: updateError } = await supabase
          .from("messages")
          .update({ image_url: imageUrl })
          .eq("id", messageId);

        if (updateError) throw updateError;

        messageData.image_url = imageUrl;
      }

      console.log("✅ Mensaje enviado:", messageData);
      return messageData;
    } catch (err) {
      console.error("🚨 Error en sendMessage:", err);
      return null;
    }
  };

  // ✅ Suscripción en tiempo real
  const subscribeToChat = (chatId: string, callback: (newMsg: any) => void) => {
    const channel = supabase
      .channel(`chat-${chatId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `chat_id=eq.${chatId}`,
        },
        (payload) => callback(payload.new)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const deleteChat = async (chatId: string) => {
    try {
      const { error } = await supabase.from("chats").delete().eq("id", chatId);
      if (error) throw error;
      return true;
    } catch (err) {
      console.log("Error deleteChat:", err);
      return false;
    }
  };

  const pinChat = async (chatId: string, pinned: boolean) => {
    try {
      const { error } = await supabase
        .from("chats")
        .update({ pinned })
        .eq("id", chatId);
      if (error) throw error;
      return true;
    } catch (err) {
      console.log("Error pinChat:", err);
      return false;
    }
  };

  return (
    <DataContext.Provider
      value={{
        getUsers,
        getChatMessages,
        getOrCreateChat,
        sendMessage,
        deleteChat,
        pinChat,
        subscribeToChat,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};
