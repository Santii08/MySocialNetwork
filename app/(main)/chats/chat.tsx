import { AuthContext } from "@/context/AuthContext";
import { DataContext } from "@/context/DataContext";
import { supabase } from "@/utils/supabase";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ChatScreen() {
  const { otherName, otherId } = useLocalSearchParams();
  const { user } = useContext(AuthContext);
  const { getOrCreateChat, getChatMessages, sendMessage, subscribeToChat } =
    useContext(DataContext);

  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [chatId, setChatId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // ✅ Pedir permiso de galería al inicio
  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Necesitas permitir acceso a la galería para enviar imágenes.");
      }
    })();
  }, []);

  // 🎯 Cargar chat y mensajes
  useEffect(() => {
    const loadChat = async () => {
      if (!otherId) return;
      const chat = await getOrCreateChat(otherId as string);
      if (chat) {
        setChatId(chat.id);
        const msgs = await getChatMessages(chat.id);
        setMessages(msgs);
      }
    };
    loadChat();
  }, [otherId]);

  // 🔔 Suscripción en tiempo real
  useEffect(() => {
    if (!chatId) return;
    const unsubscribe = subscribeToChat(chatId, (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
    });
    return unsubscribe;
  }, [chatId]);

  // 🚀 Enviar mensaje de texto
  const handleSend = async () => {
    if (!input.trim() || !chatId) return;
    const newMsg = await sendMessage(chatId, input, null);
    if (newMsg) {
      setMessages((prev) => [...prev, newMsg]);
      setInput("");
    }
  };

  // 🖼️ Seleccionar imagen desde galería
  const handleSendImage = async () => {
    try {
      if (!chatId || !user) return;

      // Abrir galería
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (result.canceled) return;

      setUploading(true);
      const imageUri = result.assets[0].uri;

      // Convertir a bytes
      const response = await fetch(imageUri);
      const arrayBuffer = await response.arrayBuffer();
      const fileBytes = new Uint8Array(arrayBuffer);

      // Subir al bucket
      const fileName = `${user.id}-${Date.now()}.jpg`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("chat-images")
        .upload(filePath, fileBytes, {
          contentType: "image/jpeg",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Obtener URL pública
      const { data } = supabase.storage
        .from("chat-images")
        .getPublicUrl(filePath);

      const publicUrl = data.publicUrl;

      // Guardar mensaje con imagen
      const newMsg = await sendMessage(chatId, "", publicUrl);
      if (newMsg) setMessages((prev) => [...prev, newMsg]);
    } catch (err: any) {
      console.error("❌ Error al seleccionar/enviar imagen:", err);
      Alert.alert("Error", err.message ?? "No se pudo abrir la galería");
    } finally {
      setUploading(false);
    }
  };

  const theme = {
    gradient: ["#6C63FF", "#4DD0E1"] as const,
    myMessage: "#4DD0E1",
    otherMessage: "#333333",
    text: "#FFFFFF",
    inputBg: "#222222",
    placeholder: "#aaa",
  };

  return (
    <LinearGradient colors={theme.gradient} style={styles.container}>
      <Text style={styles.title}>💬 Chat con {otherName}</Text>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        style={styles.chatList}
        renderItem={({ item }) => (
          <View
            style={[
              styles.messageBubble,
              {
                backgroundColor:
                  item.sent_by === user?.id
                    ? theme.myMessage
                    : theme.otherMessage,
                alignSelf:
                  item.sent_by === user?.id ? "flex-end" : "flex-start",
              },
            ]}
          >
            {item.image_url ? (
              <Image
                source={{ uri: item.image_url }}
                style={{ width: 200, height: 200, borderRadius: 10 }}
                resizeMode="cover"
              />
            ) : (
              <Text style={{ color: theme.text }}>{item.text}</Text>
            )}
          </View>
        )}
      />

      <View style={[styles.inputContainer, { backgroundColor: theme.inputBg }]}>
        <TouchableOpacity onPress={handleSendImage}>
          <Text style={{ fontSize: 22, color: "#fff", marginHorizontal: 8 }}>🖼️</Text>
        </TouchableOpacity>

        <TextInput
          style={[styles.input, { color: theme.text }]}
          placeholder="Escribe un mensaje..."
          placeholderTextColor={theme.placeholder}
          value={input}
          onChangeText={setInput}
        />

        <TouchableOpacity
          onPress={handleSend}
          style={[styles.sendButton, { backgroundColor: theme.myMessage }]}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>➤</Text>
        </TouchableOpacity>
      </View>

      {uploading && (
        <ActivityIndicator
          size="large"
          color="#fff"
          style={{ marginBottom: 10 }}
        />
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === "ios" ? 50 : 30,
  },
  title: {
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
    marginBottom: 8,
  },
  chatList: {
    flex: 1,
    padding: 10,
  },
  messageBubble: {
    maxWidth: "75%",
    padding: 10,
    borderRadius: 16,
    marginVertical: 6,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    margin: 10,
    paddingHorizontal: 10,
  },
  input: {
    flex: 1,
    height: 45,
    fontSize: 16,
    paddingHorizontal: 10,
  },
  sendButton: {
    marginLeft: 10,
    borderRadius: 50,
    width: 45,
    height: 45,
    alignItems: "center",
    justifyContent: "center",
  },
});
