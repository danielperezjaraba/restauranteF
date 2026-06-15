import { obtenerRestaurantesCercanos } from "@/servicios/api";
import { obtenerFavoritos, toggleFavorito } from "@/servicios/favoritos";
import { obtenerUbicacionUsuario } from "@/servicios/ubicacion";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PRIMARY = "#F97316"; // naranja principal

const FILTROS = [
  { key: "distancia", label: "📍 Más cercanos" },
  { key: "rating", label: "⭐ Mejor valorados" },
  { key: "rapida", label: "🍟 Comida rápida" },
  { key: "seafood", label: "🦞 Mariscos" },
  { key: "asados", label: "🔥 Asados" },
  { key: "tipica", label: "🍲 Comida típica" },
];

export default function HomeScreen() {
  const [restaurantes, setRestaurantes] = useState<any[]>([]);
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const [filtroActivo, setFiltroActivo] = useState<string>("distancia");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarRestaurantes(filtroActivo);
  }, []);

  useFocusEffect(
    useCallback(() => {
      const cargarFavoritos = async () => {
        const favs = await obtenerFavoritos();
        setFavoritos(favs.map((f: any) => String(f.id)));
      };
      cargarFavoritos();
    }, []),
  );

  const manejarFavorito = async (item: any) => {
    const id = String(item.id);
    const yaExiste = favoritos.includes(id);
    if (yaExiste) {
      setFavoritos((prev) => prev.filter((x) => x !== id));
    } else {
      setFavoritos((prev) => [...prev, id]);
    }
    await toggleFavorito(item);
  };

  const cargarRestaurantes = async (filtro?: string) => {
    try {
      setCargando(true);
      const ubicacion = await obtenerUbicacionUsuario();
      const favs = await obtenerFavoritos();
      setFavoritos(favs.map((f: any) => String(f.id)));
      const datos = await obtenerRestaurantesCercanos(
        ubicacion.latitud,
        ubicacion.longitud,
        filtro,
      );
      setRestaurantes(datos);
    } catch (error) {
      console.log("Error cargando restaurantes:", error);
    } finally {
      setCargando(false);
    }
  };

  const renderRestaurant = ({ item }: any) => (
    <View style={styles.card}>
      <Image source={{ uri: item.imagen }} style={styles.cardImage} />

      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.nombre}</Text>

        <Text style={styles.ratingText}>⭐ {item.rating}</Text>

        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>📍 {item.distancia}</Text>
          <Text style={styles.infoText}>🍽️ {item.categoria}</Text>
        </View>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() =>
              router.push({
                pathname: "/restaurante/[id]",
                params: { id: String(item.id) },
              })
            }
          >
            <Text style={styles.secondaryButtonText}>Ver más</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() =>
              router.push({
                pathname: "/map",
                params: {
                  latitude: item.latitud.toString(),
                  longitude: item.longitud.toString(),
                  name: item.nombre,
                },
              })
            }
          >
            <Text style={styles.primaryButtonText}>Cómo llegar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={() => manejarFavorito(item)}
      >
        <Ionicons
          name={favoritos.includes(String(item.id)) ? "heart" : "heart-outline"}
          size={24}
          color="#E63946"
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {cargando ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={PRIMARY} />
          <Text style={styles.loadingText}>
            Buscando restaurantes cercanos...
          </Text>
        </View>
      ) : (
        <FlatList
          data={restaurantes}
          extraData={favoritos}
          keyExtractor={(item) => item.id}
          renderItem={renderRestaurant}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
          ListHeaderComponent={
            <>
              <View style={styles.header}>
                <Text style={styles.title}>¡Bienvenido a Sucre! 🌴</Text>
                <Text style={styles.subtitle}>
                  Descubre restaurantes y sabores auténticos del Caribe
                </Text>
              </View>

              <View style={styles.banner}>
                <Text style={styles.bannerTitle}>🍽️ Restaurantes Cercanos</Text>
                <Text style={styles.bannerSubtitle}>
                  Encontrados según tu ubicación actual
                </Text>
              </View>

              {/* FILTROS — generados desde el array FILTROS */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categories}
              >
                {FILTROS.map((f) => (
                  <TouchableOpacity
                    key={f.key}
                    style={
                      filtroActivo === f.key
                        ? styles.activeCategory
                        : styles.category
                    }
                    onPress={async () => {
                      setFiltroActivo(f.key);
                      await cargarRestaurantes(f.key);
                    }}
                  >
                    <Text
                      style={
                        filtroActivo === f.key
                          ? styles.activeCategoryText
                          : styles.categoryText
                      }
                    >
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFDF9",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFDF9",
  },
  loadingText: { marginTop: 12, fontSize: 15, color: "#666" },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111827",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#78716C",
  },
  banner: {
    backgroundColor: "#FFF7ED",
    marginHorizontal: 16,
    marginTop: 10,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FED7AA",

    shadowColor: "#FB923C",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  bannerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#C2410C",
  },
  bannerSubtitle: { marginTop: 4, fontSize: 13, color: "#6B7280" },
  categories: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 14,
    gap: 8,
    paddingBottom: 6,
  },
  activeCategory: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,

    shadowColor: "#F97316",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
    elevation: 3,
  },
  activeCategoryText: { color: "#FFF", fontSize: 13, fontWeight: "600" },
  category: {
    backgroundColor: "#FFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,

    borderWidth: 1,
    borderColor: "#FED7AA",
  },
  categoryText: { color: "#374151", fontSize: 13, fontWeight: "500" },
  card: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#FFFFFF",

    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,

    borderRadius: 20,

    borderWidth: 1,
    borderColor: "#FFF1E6",

    shadowColor: "#FB923C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
  },
  cardContent: { flex: 1, marginLeft: 12, justifyContent: "center" },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  ratingText: {
    marginTop: 4,
    fontSize: 13,
    color: "#EA580C",
    fontWeight: "700",
  },
  infoContainer: {
    flexDirection: "row",
    marginTop: 6,
    gap: 8,
    flexWrap: "wrap",
  },
  infoText: { fontSize: 12, color: "#6B7280" },
  buttonsContainer: { marginTop: 10, flexDirection: "row", gap: 8 },
  primaryButton: {
    backgroundColor: PRIMARY,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 999,

    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#F97316",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryButtonText: { color: "#FFF", fontSize: 12, fontWeight: "600" },
  secondaryButton: {
    backgroundColor: "#FFF7ED",
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 999,

    justifyContent: "center",
    alignItems: "center",

    borderWidth: 1,
    borderColor: "#FED7AA",
  },
  secondaryButtonText: {
    color: "#C2410C",
    fontSize: 12,
    fontWeight: "600",
  },
  favoriteButton: { width: 30, height: 30 },
});
