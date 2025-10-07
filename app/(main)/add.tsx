import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  Alert,
  Button,
  Image,
  StyleSheet,
  View,
  ActivityIndicator,
} from "react-native";
import { supabase } from "../../utils/supabase";

export default function Add() {
  const [image, setImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // 📂 Seleccionar imagen de la galería
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, // ✅ CORREGIDO
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // 🚀 Subir imagen a Supabase Storage
  const uploadImage = async () => {
    if (!image) {
      Alert.alert("Error", "Selecciona una imagen primero.");
      return;
    }

    try {
      setUploading(true);

      // 1️⃣ Obtener usuario autenticado
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) throw new Error("Usuario no autenticado");

      // 2️⃣ Generar nombre único para el archivo
      const fileName = `${user.id}-${Date.now()}.jpg`;
      const filePath = `${user.id}/${fileName}`;

      // 3️⃣ Convertir la URI en binario
      const response = await fetch(image);
      const arrayBuffer = await response.arrayBuffer();
      const fileBytes = new Uint8Array(arrayBuffer);

      // 4️⃣ Subir al bucket "posts"
      const { error: uploadError } = await supabase.storage
        .from("posts")
        .upload(filePath, fileBytes, {
          contentType: "image/jpeg",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // 5️⃣ Obtener URL pública
      const { data: urlData } = supabase.storage
        .from("posts")
        .getPublicUrl(filePath);

      const publicUrl = urlData.publicUrl;

      // 6️⃣ Guardar registro en tabla "posts"
      const { error: insertError } = await supabase
        .from("posts")
        .insert([{ usuario_id: user.id, image_url: publicUrl, likes: 0 }]);

      if (insertError) throw insertError;

      Alert.alert("✅ Éxito", "Imagen subida y guardada correctamente 🚀");
      setImage(null);
    } catch (err: any) {
      console.error("Upload error:", err);
      Alert.alert("Error", err.message ?? "No se pudo subir la imagen");
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Button title="📂 Seleccionar Imagen" onPress={pickImage} />

      {image && (
        <Image source={{ uri: image }} style={styles.preview} />
      )}

      <Button
        title={uploading ? "Subiendo..." : "🚀 Subir Imagen"}
        onPress={uploadImage}
        disabled={uploading}
      />

      {uploading && <ActivityIndicator size="large" color="#1DA1F2" style={{ marginTop: 10 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  preview: { width: 200, height: 200, marginVertical: 20, borderRadius: 10 },
});
