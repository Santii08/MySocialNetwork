import { AuthContext } from "@/context/AuthContext";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router"; // ✅ Importa router

import React, { useContext, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const logo = require("../../assets/images/Lumina_logo_preview_rev_1.png");

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(true);
  const context = useContext(AuthContext); 


  const router = useRouter(); // ✅ Inicializa router

  const handleLogin = async () => {
  if (!email || !password) {
    Alert.alert("Error", "Por favor completa todos los campos");
    return;
  }

  const success = await context.login(email, password); // 👈 esperar resultado real

  if (success) {
    Alert.alert("Login exitoso", `Bienvenido, ${email}`);
    router.replace("/(main)/add");
  } else {
    Alert.alert("Error", "Correo o contraseña incorrectos");
  }
};


  const darkTheme = {
    gradient: ["#6C63FF", "#4DD0E1"] as const,
    primary: "#f5f5f5",
    secondary: "#4DD0E1",
    accent: "#FFEB3B",
    text: "#FFFFFF",
    Textosennegro: "#FFFFFF",
    inputBg: "#333333",
  };

  const lightTheme = {
    gradient: ["#FFFFFF", "#6C63FF"] as const,
    primary: "#6C63FF",
    secondary: "#4DD0E1",
    accent: "#000000",
    text: "#212121",
    Textosennegro: "#000000",
    inputBg: "#F5F5F5",
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  return (
    <LinearGradient colors={theme.gradient} style={styles.container}>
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
      <Text style={[styles.title, { color: theme.Textosennegro }]}>
        Iniciar Sesión
      </Text>

      <View style={styles.form}>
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
          onPress={handleLogin}
        >
          <Text style={[styles.buttonText, { color: theme.text }]}>Entrar</Text>
        </TouchableOpacity>

        <TouchableOpacity>
          <Text style={[styles.link, { color: theme.accent }]}>
            ¿Olvidaste tu contraseña?
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  logo: {
    width: 200,
    height: 200,
    resizeMode: "contain",
  },
  logoWrap: {
    alignSelf: "center",
    borderRadius: 28,
    padding: 6,
    marginBottom: 20,
    backgroundColor: "transparent",
  },
  appName: {
    fontSize: 36,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: 3,
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    textAlign: "center",
    marginBottom: 24,
  },
  form: {
    width: "100%",
    alignItems: "center",
  },
  input: {
    width: "90%",
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    borderWidth: 1.5,
  },
  button: {
    width: "90%",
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
  link: {
    marginTop: 15,
    fontSize: 14,
    textDecorationLine: "underline",
    textAlign: "center",
  },
});
