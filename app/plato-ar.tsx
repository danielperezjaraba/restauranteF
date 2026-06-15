import VisorGL from "@/components/ar/VisorGL";
import { MODELOS_PLATOS } from "@/constants/modelos/modelos";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: SW, height: SH } = Dimensions.get("screen");

export default function PlatoAR() {
  const { nombre } = useLocalSearchParams<{ nombre: string }>();
  const router = useRouter();
  const [ampliado, setAmpliado] = useState(false);

  const nombreNormalizado = nombre?.toLowerCase().trim() ?? "";
  const modelo = MODELOS_PLATOS[nombreNormalizado];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backTxt}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.titulo} numberOfLines={1}>
          {nombre}
        </Text>
      </View>

      {/* Visor normal */}
      <View style={styles.visorContainer}>
        {modelo ? (
          <>
            <VisorGL modelo={modelo} width={340} height={340} />
            {/* Botón ampliar */}
            <TouchableOpacity
              style={styles.btnAmpliar}
              onPress={() => setAmpliado(true)}
            >
              <Text style={styles.btnAmpliarTxt}>⛶ Ampliar</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.sinModelo}>
            <Text style={styles.sinModeloTxt}>😔 Sin modelo 3D disponible</Text>
            <Text style={styles.sinModeloSub}>"{nombre}"</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.infoBox}>
        <Text style={styles.infoTitulo}>👆 Interacción</Text>
        <Text style={styles.infoTxt}>
          Arrastra para rotar · Pellizca para hacer zoom
        </Text>
      </View>

      {/* Modal pantalla completa */}
      <Modal visible={ampliado} animationType="fade" statusBarTranslucent>
        <View style={styles.modalContainer}>
          <VisorGL modelo={modelo} width={SW} height={SH} />
          <TouchableOpacity
            style={styles.btnCerrar}
            onPress={() => setAmpliado(false)}
          >
            <Text style={styles.btnCerrarTxt}>✕ Cerrar</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f1a", alignItems: "center" },
  header: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backBtn: {
    backgroundColor: "#ffffff15",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backTxt: { color: "#fff", fontWeight: "600", fontSize: 14 },
  titulo: { flex: 1, color: "#fff", fontSize: 18, fontWeight: "700" },
  visorContainer: {
    marginTop: 20,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#F97316",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  btnAmpliar: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "#F97316dd",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  btnAmpliarTxt: { color: "#fff", fontWeight: "700", fontSize: 13 },
  sinModelo: {
    width: 340,
    height: 340,
    backgroundColor: "#1a1a2e",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
  },
  sinModeloTxt: { color: "#aaa", fontSize: 16 },
  sinModeloSub: { color: "#666", fontSize: 13, marginTop: 6 },
  infoBox: {
    marginTop: 28,
    backgroundColor: "#ffffff10",
    borderRadius: 16,
    padding: 16,
    width: "88%",
    alignItems: "center",
  },
  infoTitulo: { color: "#F97316", fontWeight: "700", fontSize: 15 },
  infoTxt: { color: "#aaa", fontSize: 13, marginTop: 4, textAlign: "center" },
  modalContainer: { flex: 1, backgroundColor: "#000" },
  btnCerrar: {
    position: "absolute",
    top: 52,
    right: 20,
    backgroundColor: "#F97316dd",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
  },
  btnCerrarTxt: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
