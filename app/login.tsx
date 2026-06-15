import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
    Alert,
    Animated,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
} from "react-native";
import { loginUser } from "../servicios/usuarios";

export default function Login() {
  const logoTranslateY = useRef(new Animated.Value(0)).current;
  const registerOpacity = useRef(new Animated.Value(0)).current;
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const screenOpacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(screenOpacity, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
    Animated.sequence([
      Animated.delay(500),
      Animated.timing(logoTranslateY, {
        toValue: -250,
        duration: 1400,
        useNativeDriver: true,
      }),
      Animated.timing(registerOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Campos vacíos", "Ingresa tu correo y contraseña.");
      return;
    }

    const user = await loginUser(email.trim(), password);

    if (user) {
      router.replace("/inicio2");
    } else {
      Alert.alert("Error", "Correo o contraseña incorrectos.");
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: screenOpacity,
        },
      ]}
    >
      <Animated.Image
        source={require("../assets/images/TasteGo.png")}
        style={[
          styles.logo,
          {
            transform: [{ translateY: logoTranslateY }],
          },
        ]}
      />

      <Animated.View
        style={[styles.loginContainer, { opacity: registerOpacity }]}
      >
        <TextInput
          style={styles.input}
          placeholder="Correo electrónico"
          placeholderTextColor="#999"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          placeholderTextColor="#999"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {/* onPress ahora llama handleLogin */}
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Iniciar sesión</Text>
        </TouchableOpacity>

        <Text style={styles.registerText}>
          ¿No tienes una cuenta?{" "}
          <Text
            style={styles.registerHighlight}
            onPress={() => router.push("/registro")} // ← añade esto
          >
            Regístrate
          </Text>
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

// styles sin cambios
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
  loginContainer: {
    width: "85%",
    alignItems: "center",
  },
  loginButton: {
    width: "100%",
    height: 58,
    backgroundColor: "#FF7A00",
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 20,
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  loginButtonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "700",
  },
  input: {
    width: "100%",
    height: 58,
    backgroundColor: "#FFF",
    borderRadius: 18,
    paddingHorizontal: 18,
    marginBottom: 15,
    fontSize: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  logo: {
    position: "absolute",

    width: 240,
    height: 120,

    resizeMode: "contain",
  },
  registerContainer: {
    position: "absolute",
    bottom: 120,
  },
  registerText: {
    fontSize: 15,
    color: "#777",
    textAlign: "center",
  },
  registerHighlight: {
    color: "#E74C3C",
    fontWeight: "bold",
  },
});
