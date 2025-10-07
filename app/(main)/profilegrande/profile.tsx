import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";

import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { User } from "../../../types/common.type";
import { supabase } from "../../../utils/supabase";

export default function Profile() {
  const { profile } = useLocalSearchParams<{ profile?: string }>();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [dbUser, setDbUser] = useState<User | null>(null);

  let user: User | null = null;
  if (profile) {
    try {
      user = JSON.parse(profile);
    } catch (e) {
      console.error("Error parseando user:", e);
    }
  }

  const defaultUser: User = {
    id: "0",
    name: "Daniel",
    lastname: "",
    username: "IamDaniel",
    email: "dan.santiago.rc2005@gmail.com",
    age: 19,
    bio: "",
    imageUrl: "https://randomuser.me/api/portraits/men/32.jpg",
  };

  // 🔄 función para cargar usuario de Supabase
  const loadUser = useCallback(async () => {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (authUser) {
      const { data, error } = await supabase
        .from("usuarios")
        .select("*")
        .eq("id", authUser.id)
        .single();

      if (!error && data) {
        setDbUser({
          id: data.id,
          name: data.name ?? "",
          lastname: data.lastname ?? "",
          username: data.username ?? "",
          email: data.email ?? "",
          age: data.age ?? 0,
          bio: data.bio ?? "",
          imageUrl: data.image_url ?? "https://i.pravatar.cc/300",
        });
      }
    }
  }, []);

  // 👉 cargar al montar
  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // 👉 recargar cada vez que entres a Profile
  useFocusEffect(
    useCallback(() => {
      loadUser();
    }, [loadUser])
  );

  // 🏆 prioridad: 1) dbUser, 2) profile por params, 3) default
  const currentUser = dbUser || user || defaultUser;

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
      {/* Avatar */}
      <TouchableOpacity
        onPress={() => setIsDarkMode((v) => !v)}
        activeOpacity={0.8}
        style={[
          styles.avatarWrap,
          Platform.select({
            ios: {
              shadowColor: "#000",
              shadowOpacity: 0.25,
              shadowOffset: { width: 0, height: 8 },
              shadowRadius: 12,
            },
            android: { elevation: 8 },
          }),
        ]}
      >
        <Image
          source={{ uri: currentUser.imageUrl }}
          style={styles.avatar}
        />
      </TouchableOpacity>

      {/* Datos */}
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.name, { color: theme.primary }]}>
          {currentUser.name} {currentUser.lastname}
        </Text>
        <Text style={[styles.username, { color: theme.subtitle }]}>
          @{currentUser.username || "usuario"}
        </Text>
        <Text style={[styles.bio, { color: theme.text }]}>
          {currentUser.bio || "Sin biografía"}
        </Text>
        <Text style={[styles.info, { color: theme.text }]}>
          📧 {currentUser.email}
        </Text>
        <Text style={[styles.info, { color: theme.text }]}>
          🎂 {currentUser.age ? `${currentUser.age} años` : "Edad no definida"}
        </Text>
      </ScrollView>
      <TouchableOpacity
  style={{
    backgroundColor: theme.secondary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 20,
  }}
  onPress={() => router.push("/(main)/profilegrande/edit-profile")}
>
  <Text style={{ color: isDarkMode ? "#000" : "#fff", fontWeight: "700" }}>
    Editar Perfil ✏️
  </Text>
</TouchableOpacity>

    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, paddingHorizontal: 20 },
  avatarWrap: {
    alignSelf: "center",
    borderRadius: 100,
    padding: 6,
    marginBottom: 20,
    backgroundColor: "transparent",
  },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    resizeMode: "cover",
  },
  content: {
    alignItems: "center",
    gap: 10,
    paddingBottom: 50,
  },
  name: { fontSize: 28, fontWeight: "900", marginBottom: 6 },
  username: { fontSize: 18, marginBottom: 15, fontWeight: "600" },
  bio: {
    fontSize: 16,
    fontStyle: "italic",
    marginBottom: 20,
    textAlign: "center",
    paddingHorizontal: 10,
  },
  info: { fontSize: 16, marginBottom: 10 },
});
