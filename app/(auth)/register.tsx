import { LinearGradient } from "expo-linear-gradient";
import React, { useContext, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity
} from "react-native";
import { AuthContext } from "../../context/AuthContext";

// ✅ Ruta del logo
const logo = require("../../assets/images/Lumina_logo_preview_rev_1.png");

export default function Register() {
  const { register } = useContext(AuthContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(true);

  const handleRegister = async () => {
  if (name && email && password) {
    const success = await register(name, email, password); // 👈 aquí sí llamamos al contexto
    if (success) {
      Alert.alert("Registro exitoso", `Bienvenido, ${name}`);
    }
  } else {
    Alert.alert("Error", "Por favor completa todos los campos");
  }
};

  // 🎨 Tema oscuro
  const darkTheme = {
    primary: "#f5f5f5ff",
    secondary: "#4DD0E1",
    text: "#ffffffff",
    textDark: "#000000ff",
    inputBg: "#333333",
  };

  // 🎨 Tema claro
  const lightTheme = {
    primary: "#6C63FF",
    secondary: "#4DD0E1",
    text: "#212121",
    textDark: "#000000ff",
    inputBg: "#F5F5F5",
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  return (
    <LinearGradient
      colors={
        isDarkMode
          ? ["#6C63FF", "#4DD0E1"]
          : ["#FFFFFF", "#6C63FF"]
      }
      style={styles.container}
    >
      <TouchableOpacity
        onPress={() => setIsDarkMode((v) => !v)}
        activeOpacity={0.85}
        style={[
          styles.logoWrap,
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
        <Image source={logo} style={styles.logo} />
      </TouchableOpacity>

      <Text style={[styles.appName, { color: theme.primary }]}>LUMINA</Text>
      <Text style={[styles.title, { color: theme.textDark }]}>Crear Cuenta</Text>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.inputBg,
            color: theme.text,
            borderColor: theme.secondary,
          },
        ]}
        placeholder="Nombre completo"
        placeholderTextColor={isDarkMode ? "#aaa" : "#666"}
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.inputBg,
            color: theme.text,
            borderColor: theme.secondary,
          },
        ]}
        placeholder="Correo electrónico"
        placeholderTextColor={isDarkMode ? "#aaa" : "#666"}
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.inputBg,
            color: theme.text,
            borderColor: theme.secondary,
          },
        ]}
        placeholder="Contraseña"
        placeholderTextColor={isDarkMode ? "#aaa" : "#666"}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.secondary }]}
        onPress={handleRegister}
      >
        <Text style={[styles.buttonText, { color: theme.text }]}>
          Registrarse
        </Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  logo: {
    width: 300,
    height: 300,
    resizeMode: "contain",
  },
  logoWrap: {
    borderRadius: 28,
    padding: 6,
    marginBottom: 12,
    backgroundColor: "transparent",
  },
  appName: {
    fontSize: 40,
    fontWeight: "900",
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    marginBottom: 24,
  },
  input: {
    width: "100%",
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    borderWidth: 1.5,
  },
  button: {
    width: "100%",
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  buttonText: {
    fontWeight: "bold",
    fontSize: 18,
  },
});
