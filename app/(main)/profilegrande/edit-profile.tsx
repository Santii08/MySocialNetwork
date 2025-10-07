import { LinearGradient } from "expo-linear-gradient";
import { router, Stack } from "expo-router";
import React, { useState } from "react";

import {
  Image,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from "react-native";
import { openCamera } from "../../../camera_controller/camera"; // 👈 import cámara
import { supabase } from "../../../utils/supabase"; // 👈 NEW

export default function EditProfile() {
  const [isDarkMode, setIsDarkMode] = useState(true);

  const darkTheme = {
    gradient: ["#6C63FF", "#4DD0E1"] as const,
    primary: "#FFFFFF",
    secondary: "#FFD700",
    text: "#FFFFFF",
    subtitle: "#F5F5F5",
    card: "#1E1E1E",
    border: "#444",
  };

  const lightTheme = {
    gradient: ["#FFFFFF", "#6C63FF"] as const,
    primary: "#6C63FF",
    secondary: "#4DD0E1",
    text: "#000000",
    subtitle: "#444444",
    card: "#FFFFFF",
    border: "#ccc",
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  const [name, setName] = useState("");
  const [lastname, setLastname] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const handleTakePhoto = async () => {
    const uri = await openCamera();
    if (uri) setImageUrl(uri); // 👈 guardamos la foto en imageUrl
  };


const handleSave = async () => {
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    await supabase.from("usuarios").update({
      name,
      lastname,
      username,
      email,
      age: Number(age),
      bio,
      image_url: imageUrl,
    }).eq("id", user.id);

    router.push("/(main)/profilegrande/profile"); 
  }
};


  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <LinearGradient colors={theme.gradient} style={styles.container}>
          <TouchableOpacity
            onPress={() => setIsDarkMode((v) => !v)}
            activeOpacity={0.8}
            style={[
              styles.themeToggle,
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
            <Text style={{ color: theme.text }}>
              {isDarkMode ? "🌙" : "☀️"}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.title, { color: theme.primary }]}>
            Editar Perfil
          </Text>

          <ScrollView contentContainerStyle={styles.form}>
            {/* Foto de perfil */}
            <TouchableOpacity onPress={handleTakePhoto} style={{ alignSelf: "center", marginBottom: 20 }}>
              {imageUrl ? (
                <Image
                  source={{ uri: imageUrl }}
                  style={{ width: 120, height: 120, borderRadius: 60 }}
                />
              ) : (
                <Text style={{ color: theme.text }}>📷 Tomar foto de perfil</Text>
              )}
            </TouchableOpacity>

            <Text style={[styles.label, { color: theme.text }]}>Nombre</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text }]}
              value={name}
              onChangeText={setName}
              placeholder="Ingresa tu nombre"
              placeholderTextColor={theme.subtitle}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />

            <Text style={[styles.label, { color: theme.text }]}>Apellido</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text }]}
              value={lastname}
              onChangeText={setLastname}
              placeholder="Ingresa tu apellido"
              placeholderTextColor={theme.subtitle}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />

            <Text style={[styles.label, { color: theme.text }]}>Usuario</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text }]}
              value={username}
              onChangeText={setUsername}
              placeholder="@usuario"
              placeholderTextColor={theme.subtitle}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />

            <Text style={[styles.label, { color: theme.text }]}>Correo</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text }]}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              placeholder="ejemplo@correo.com"
              placeholderTextColor={theme.subtitle}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />

            <Text style={[styles.label, { color: theme.text }]}>Edad</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text }]}
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
              placeholder="19"
              placeholderTextColor={theme.subtitle}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />

            <Text style={[styles.label, { color: theme.text }]}>Biografía</Text>
            <TextInput
              style={[
                styles.input,
                styles.textarea,
                { borderColor: theme.border, color: theme.text },
              ]}
              value={bio}
              onChangeText={setBio}
              placeholder="Escribe algo sobre ti..."
              placeholderTextColor={theme.subtitle}
              multiline
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />

            <Text style={[styles.label, { color: theme.text }]}>Imagen (URL)</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text }]}
              value={imageUrl}
              onChangeText={setImageUrl}
              placeholder="https://..."
              placeholderTextColor={theme.subtitle}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />

            <TouchableOpacity
              style={[styles.button, { backgroundColor: theme.secondary }]}
              onPress={handleSave}
            >
              <Text
                style={[styles.buttonText, { color: isDarkMode ? "#000" : "#fff" }]}
              >
                Guardar
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </LinearGradient>
      </TouchableWithoutFeedback>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  form: {
    padding: 20,
    gap: 12,
    paddingBottom: 100,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 10,
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  textarea: {
    height: 80,
    textAlignVertical: "top",
  },
  button: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "700",
  },
  themeToggle: {
    alignSelf: "flex-end",
    margin: 20,
    padding: 8,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
});
