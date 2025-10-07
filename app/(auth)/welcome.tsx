import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const logo = require("../../assets/images/Lumina_logo_preview_rev_1.png");

export default function Welcome() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [wordIndex, setWordIndex] = useState(0);

  const words = ["amigos", "comunidades", "experiencias", "momentos únicos"];

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % words.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // 🎨 Tema oscuro
  const darkTheme = {
    gradient: ["#6C63FF", "#4DD0E1"] as const,
    primary: "#FFFFFF",
    secondary: "#FFD700",
    text: "#FFFFFF",
    subtitle: "#F5F5F5",
  };

  // 🎨 Tema claro
  const lightTheme = {
    gradient: ["#FFFFFF", "#6C63FF"] as const,
    primary: "#6C63FF",
    secondary: "#4DD0E1",
    text: "#000000",
    subtitle: "#444444",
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
      <Text style={[styles.subtitle, { color: theme.subtitle }]}>
        Conecta con{" "}
        <Text style={{ color: theme.secondary, fontWeight: "700" }}>
          {words[wordIndex]}
        </Text>
      </Text>

      <View style={styles.buttonContainer}>
        <Link href="/login" asChild>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: theme.secondary }]}
          >
            <Text style={[styles.primaryButtonText, { color: theme.text }]}>
              Iniciar Sesión
            </Text>
          </TouchableOpacity>
        </Link>

        <Link href="/register" asChild>
          <TouchableOpacity
            style={[styles.secondaryButton, { borderColor: theme.secondary }]}
          >
            <Text
              style={[styles.secondaryButtonText, { color: theme.secondary }]}
            >
              Registrarse
            </Text>
          </TouchableOpacity>
        </Link>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  logo: {
    width: 200,
    height: 200,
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
    textAlign: "center",
  },
  subtitle: {
    fontSize: 20,
    textAlign: "center",
    marginBottom: 50,
    lineHeight: 26,
    maxWidth: 300,
    fontWeight: "600",
  },
  buttonContainer: {
    width: "80%",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  primaryButton: {
    width: "100%",
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: "center",
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: "700",
  },
  secondaryButton: {
    width: "100%",
    paddingVertical: 15,
    borderRadius: 25,
    borderWidth: 2,
    alignItems: "center",
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: "700",
  },
});
