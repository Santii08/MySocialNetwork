import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import {
  Button,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../../utils/supabase";

interface Comment {
  id: string;
  user_id: string;
  comment: string;
  created_at: string;
}

interface Post {
  id: string;
  image_url: string;
  created_at: string;
  likes: number;
  newComment?: string;
  comentarios: Comment[];
  usuarios: {
    name: string;
    lastname: string;
    username: string;
  };
}

// Tipo para Realtime
interface RealtimeComment {
  id: string;
  post_id: string;
  user_id: string;
  comment: string;
  created_at: string;
}

export default function Home() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [posts, setPosts] = useState<Post[]>([]);

  // 🔄 Cargar posts iniciales
  const loadPosts = async () => {
    const { data, error } = await supabase
      .from("posts")
      .select(`
        id,
        image_url,
        created_at,
        likes,
        usuarios (
          name,
          lastname,
          username
        ),
        post_comments(id, user_id, comment, created_at)
      `)
      .order("created_at", { ascending: false });

    if (error) return console.error(error);

    const formattedPosts: Post[] = (data || []).map((p: any) => ({
      id: p.id,
      image_url: p.image_url,
      created_at: p.created_at,
      likes: p.likes,
      usuarios: p.usuarios,
      comentarios: p.post_comments || [],
      newComment: "",
    }));

    setPosts(formattedPosts);
  };

  useEffect(() => {
    loadPosts();

    // 🔴 Suscripción Realtime a likes
    const postChannel = supabase
      .channel("realtime-posts")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "posts" },
        (payload) => {
          setPosts((prevPosts) =>
            prevPosts.map((p) =>
              p.id === payload.new.id
                ? { ...p, likes: payload.new.likes }
                : p
            )
          );
        }
      )
      .subscribe();

    // 🔴 Suscripción Realtime a comentarios
    const commentChannel = supabase
      .channel("realtime-comments")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "post_comments" },
        (payload) => {
          const newComment = payload.new as RealtimeComment; // ✅ cast seguro

          setPosts((prevPosts) =>
            prevPosts.map((p) =>
              p.id === newComment.post_id
                ? {
                    ...p,
                    comentarios: [
                      ...p.comentarios,
                      {
                        id: newComment.id,
                        user_id: newComment.user_id,
                        comment: newComment.comment,
                        created_at: newComment.created_at,
                      },
                    ],
                  }
                : p
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(postChannel);
      supabase.removeChannel(commentChannel);
    };
  }, []);

  // ❤️ Dar like
  const handleLike = async (postId: string, currentLikes: number) => {
    await supabase.from("posts").update({ likes: currentLikes + 1 }).eq("id", postId);
  };

  // 💬 Enviar comentario
  const submitComment = async (postId: string) => {
    const post = posts.find((p) => p.id === postId);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user || !post?.newComment) return;

    await supabase.from("post_comments").insert({
      post_id: postId,
      user_id: userData.user.id,
      comment: post.newComment,
    });

    // Limpiar input inmediatamente
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, newComment: "" } : p))
    );
  };

  const setCommentText = (postId: string, text: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, newComment: text } : p))
    );
  };

  const darkTheme = {
    gradient: ["#6C63FF", "#4DD0E1"] as const,
    primary: "#FFFFFF",
    secondary: "#FFD700",
    text: "#FFFFFF",
    subtitle: "#F5F5F5",
    card: "#1E1E1E",
  };

  const lightTheme = {
    gradient: ["#FFFFFF", "#6C63FF"] as const,
    primary: "#6C63FF",
    secondary: "#4DD0E1",
    text: "#000000",
    subtitle: "#444444",
    card: "#FFFFFF",
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  return (
    <LinearGradient colors={theme.gradient} style={styles.container}>
      <TouchableOpacity
        onPress={() => setIsDarkMode((v) => !v)}
        activeOpacity={0.8}
        style={[
          styles.logoWrap,
          Platform.select({
            ios: { shadowColor: "#000", shadowOpacity: 0.25, shadowOffset: { width: 0, height: 8 }, shadowRadius: 12 },
            android: { elevation: 8 },
          }),
        ]}
      >
        <Text style={{ color: theme.primary, fontSize: 18 }}>LUMINA</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.feed}>
        {posts.map((post) => (
          <View key={post.id} style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={{ color: theme.text, fontWeight: "bold" }}>
              {post.usuarios?.name} {post.usuarios?.lastname} (@{post.usuarios?.username})
            </Text>
            <Image
              source={{ uri: post.image_url }}
              style={{ width: "100%", height: 250, borderRadius: 12, marginTop: 10 }}
            />
            <Text style={{ color: theme.text, marginTop: 6 }}>❤️ {post.likes}</Text>
            <Button title="Like" onPress={() => handleLike(post.id, post.likes)} />

            {/* Comentarios */}
            {post.comentarios.map((c) => (
              <Text key={c.id} style={{ color: theme.text, marginTop: 2 }}>
                {c.user_id}: {c.comment}
              </Text>
            ))}

            {/* Input para comentario */}
            <View style={{ flexDirection: "row", marginTop: 6 }}>
              <TextInput
                style={[styles.commentInput, { color: theme.text, borderColor: theme.text }]}
                placeholder="Escribe un comentario..."
                placeholderTextColor="#ccc"
                value={post.newComment}
                onChangeText={(text) => setCommentText(post.id, text)}
              />
              <Button title="Enviar" onPress={() => submitComment(post.id)} />
            </View>
          </View>
        ))}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, paddingHorizontal: 20 },
  logoWrap: { alignSelf: "center", borderRadius: 28, padding: 6, marginBottom: 20, backgroundColor: "transparent" },
  feed: { paddingBottom: 100, gap: 16 },
  card: { borderRadius: 15, padding: 16, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  commentInput: { flex: 1, borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, height: 40, marginRight: 5 },
});
