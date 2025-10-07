import { ResizeMode, Video } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../../utils/supabase";

export default function ReelsScreen() {
  const [uploading, setUploading] = useState(false);
  const [reels, setReels] = useState<any[]>([]);

  // 📥 Cargar reels con likes y comentarios
  const fetchReels = async () => {
    try {
      const { data, error } = await supabase
        .from("reels")
        .select(`
          *,
          reel_likes(id, user_id),
          reel_comments(id, user_id, comment, created_at)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formattedReels = (data || []).map((r: any) => ({
        ...r,
        likes: r.reel_likes?.length || 0,
        comments: r.reel_comments || [],
        newComment: "",
      }));

      setReels(formattedReels);
    } catch (err: any) {
      console.error("Error al obtener reels:", err);
    }
  };

  useEffect(() => {
    fetchReels();
  }, []);

  // 📂 Seleccionar video
  const pickVideo = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso denegado", "Se necesita acceso a la galería.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      const videoUri = result.assets[0].uri;
      await uploadVideo(videoUri);
    }
  };

  // ☁️ Subir video a Supabase
  const uploadVideo = async (videoUri: string) => {
    try {
      setUploading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("Usuario no autenticado");

      const fileName = `${user.id}-${Date.now()}.mp4`;
      const filePath = `${user.id}/${fileName}`;

      const response = await fetch(videoUri);
      const arrayBuffer = await response.arrayBuffer();
      const videoBytes = new Uint8Array(arrayBuffer);

      const { error: uploadError } = await supabase.storage
        .from("reels")
        .upload(filePath, videoBytes, { contentType: "video/mp4", upsert: false });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage.from("reels").getPublicUrl(filePath);
      const publicUrl = publicData.publicUrl;

      const { error: insertError } = await supabase
        .from("reels")
        .insert([{ user_id: user.id, video_url: publicUrl }]);

      if (insertError) throw insertError;

      Alert.alert("✅ Éxito", "Video subido correctamente 🚀");
      await fetchReels();
    } catch (err: any) {
      console.error("Error subiendo video:", err);
      Alert.alert("Error", err.message || "No se pudo subir el video");
    } finally {
      setUploading(false);
    }
  };

  // ❤️ Dar like
  const handleLike = async (reelId: number) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) return;

      const { data: existingLike } = await supabase
        .from("reel_likes")
        .select("*")
        .eq("reel_id", reelId)
        .eq("user_id", userData.user.id)
        .single();

      if (existingLike) return;

      const { error } = await supabase
        .from("reel_likes")
        .insert([{ reel_id: reelId, user_id: userData.user.id }]);

      if (error) throw error;
      fetchReels();
    } catch (err: any) {
      console.error("Error dando like:", err);
    }
  };

  // 💬 Enviar comentario
  const submitComment = async (reelId: number) => {
    try {
      const reel = reels.find((r) => r.id === reelId);
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user || !reel?.newComment) return;

      const { error } = await supabase
        .from("reel_comments")
        .insert([{ reel_id: reelId, user_id: userData.user.id, comment: reel.newComment }]);

      if (error) throw error;

      reel.newComment = "";
      fetchReels();
    } catch (err: any) {
      console.error("Error enviando comentario:", err);
    }
  };

  const setCommentText = (reelId: number, text: string) => {
    setReels((prev) =>
      prev.map((r) => (r.id === reelId ? { ...r, newComment: text } : r))
    );
  };

  return (
    <LinearGradient colors={["#6C63FF", "#9A8CFF"]} style={styles.container}>
      <Text style={styles.text}>🎬 Reels</Text>

      <Button
        title={uploading ? "Subiendo..." : "📂 Subir Reel"}
        onPress={pickVideo}
        disabled={uploading}
      />

      {uploading && <ActivityIndicator size="large" color="#fff" style={{ marginTop: 10 }} />}

      <FlatList
        data={reels}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.reelCard}>
            <Video
              source={{ uri: item.video_url }}
              useNativeControls
              resizeMode={ResizeMode.COVER}
              style={styles.video}
              shouldPlay={false}
              isLooping
            />
            <Text style={styles.reelText}>Subido por: {item.user_id}</Text>

            {/* Likes */}
            <TouchableOpacity onPress={() => handleLike(item.id)}>
              <Text style={styles.likeText}>❤️ {item.likes}</Text>
            </TouchableOpacity>

            {/* Comentarios */}
            <FlatList
              data={item.comments}
              keyExtractor={(c) => c.id.toString()}
              renderItem={({ item: c }) => (
                <Text style={styles.commentText}>
                  {c.user_id}: {c.comment}
                </Text>
              )}
            />

            <View style={{ flexDirection: "row", marginTop: 5 }}>
              <TextInput
                style={styles.commentInput}
                placeholder="Escribe un comentario..."
                placeholderTextColor="#ccc"
                value={item.newComment}
                onChangeText={(text) => setCommentText(item.id, text)}
              />
              <Button title="Enviar" onPress={() => submitComment(item.id)} />
            </View>
          </View>
        )}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  text: { fontSize: 28, fontWeight: "bold", color: "#fff", marginBottom: 20, textAlign: "center" },
  reelCard: { backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 15, padding: 15, marginBottom: 20 },
  reelText: { color: "#fff", marginTop: 10, fontSize: 14, textAlign: "center" },
  video: { width: "100%", height: 300, borderRadius: 10 },
  likeText: { color: "#fff", fontSize: 16, marginTop: 5, textAlign: "center" },
  commentText: { color: "#fff", fontSize: 14, marginTop: 2 },
  commentInput: { flex: 1, borderWidth: 1, borderColor: "#fff", borderRadius: 10, color: "#fff", paddingHorizontal: 10, height: 40, marginRight: 5 },
});
