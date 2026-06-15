import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import { registerUser } from "../servicios/usuarios";
const PRIMARY = "#FF7A00";

export default function RegistroScreen() {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const handleRegister = async () => {
    if (!name || !birthDate || !phone || !email || !password || !confirm) {
      Alert.alert("Campos vacíos", "Completa todos los campos.");
      return;
    }

    if (password !== confirm) {
      Alert.alert("Error", "Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    const ok = await registerUser(
      name.trim(),
      birthDate.trim(),
      phone.trim(),
      email.trim(),
      password,
    );
    setLoading(false);

    if (ok) {
      Alert.alert("¡Listo!", "Cuenta creada correctamente.", [
        { text: "Iniciar sesión", onPress: () => router.replace("/") },
      ]);
    } else {
      Alert.alert("Error", "Este correo ya está registrado.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Text style={styles.backText}>← Volver</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Crear cuenta</Text>
          <Text style={styles.subtitle}>
            Ingresa tus datos para registrarte
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Nombre completo"
            placeholderTextColor="#999"
            value={name}
            onChangeText={setName}
          />
          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.8}
          >
            <Text
              style={{
                fontSize: 16,
                color: birthDate ? "#1D1D1D" : "#999",
                lineHeight: 58 - 2,
              }}
            >
              {birthDate || "Fecha de nacimiento"}
            </Text>
          </TouchableOpacity>

          <DateTimePickerModal
            isVisible={showDatePicker}
            mode="date"
            maximumDate={new Date()}
            minimumDate={new Date(1920, 0, 1)}
            onConfirm={(date) => {
              setBirthDate(date.toISOString().split("T")[0]);
              setShowDatePicker(false);
            }}
            onCancel={() => setShowDatePicker(false)}
            locale="es_ES"
          />
          <TextInput
            style={styles.input}
            placeholder="Teléfono"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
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
          <TextInput
            style={styles.input}
            placeholder="Confirmar contraseña"
            placeholderTextColor="#999"
            secureTextEntry
            value={confirm}
            onChangeText={setConfirm}
          />

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.6 }]}
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? "Registrando..." : "Crear cuenta"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.loginText}>
            ¿Ya tienes cuenta?{" "}
            <Text
              style={styles.loginHighlight}
              onPress={() => router.replace("/")}
            >
              Inicia sesión
            </Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F4F4" },
  scroll: { padding: 24, paddingBottom: 60 },
  backBtn: { marginBottom: 20 },
  backText: { color: PRIMARY, fontSize: 16, fontWeight: "600" },
  title: { fontSize: 32, fontWeight: "900", color: "#1D1D1D", marginBottom: 6 },
  subtitle: { fontSize: 15, color: "#777", marginBottom: 30 },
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
  button: {
    width: "100%",
    height: 58,
    backgroundColor: PRIMARY,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 5,
    marginBottom: 20,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  buttonText: { color: "#FFF", fontSize: 18, fontWeight: "700" },
  loginText: { fontSize: 15, color: "#777", textAlign: "center" },
  loginHighlight: { color: "#E74C3C", fontWeight: "bold" },
});
