import { obtenerFavoritos, toggleFavorito } from "@/servicios/favoritos";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export default function FavoritosScreen() {
  const [favoritos, setFavoritos] = useState<any[]>([]);

  const cargar = async () => {
    const datos = await obtenerFavoritos();

    setFavoritos(datos);
  };

  const manejarFavorito = async (item: any) => {
    await toggleFavorito(item);

    setFavoritos((prev) =>
      prev.filter((r) => String(r.id) !== String(item.id)),
    );
  };
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, []),
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Tus Favoritos ❤️</Text>

        <Text style={styles.subtitle}>
          Todos los restaurantes que has guardado para visitar después.
        </Text>
      </View>

      <FlatList
        data={favoritos}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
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
                  onPress={() => {
                    router.push({
                      pathname: "/restaurante/[id]",
                      params: {
                        id: String(item.id),
                      },
                    });
                  }}
                >
                  <Text style={styles.secondaryButtonText}>Ver más</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() => {
                    router.push({
                      pathname: "/map",
                      params: {
                        latitude: item.latitud.toString(),
                        longitude: item.longitud.toString(),
                        name: item.nombre,
                      },
                    });
                  }}
                >
                  <Text style={styles.primaryButtonText}>Cómo llegar</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity onPress={() => manejarFavorito(item)}>
              <Ionicons name="heart" size={24} color="#E63946" />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-dislike-outline" size={90} color="#FDBA74" />

            <Text style={styles.emptyTitle}>No tienes favoritos aún</Text>

            <Text style={styles.emptySubtitle}>
              Explora restaurantes, descubre nuevos sabores y toca el corazón de
              los lugares que más te gusten para guardarlos aquí.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFDF9",
  },
  emptyTitle: {
    marginTop: 20,
    fontSize: 22,
    fontWeight: "700",
    color: "#374151",
  },

  emptySubtitle: {
    marginTop: 10,
    fontSize: 14,
    color: "#78716C",
    textAlign: "center",
    lineHeight: 22,
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111827",
  },

  nombre: {
    fontSize: 18,
    fontWeight: "600",
  },

  empty: {
    textAlign: "center",
    marginTop: 40,
    color: "#888",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 120,
    paddingHorizontal: 20,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },

  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#78716C",
  },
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
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },

  cardImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
  },

  cardContent: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },

  ratingText: {
    marginTop: 4,
    fontSize: 13,
    color: "#EA580C",
    fontWeight: "700",
  },

  cardDescription: {
    display: "none",
  },

  infoContainer: {
    flexDirection: "row",
    marginTop: 6,
    gap: 8,
    flexWrap: "wrap",
  },

  infoText: {
    fontSize: 12,
    color: "#6B7280",
  },

  // ELEMENTOS QUE YA NO SE USAN

  badgesContainer: {
    display: "none",
  },

  badge: {
    display: "none",
  },

  categoryBadge: {
    display: "none",
  },

  badgeText: {
    display: "none",
  },

  categoryBadgeText: {
    display: "none",
  },

  // BOTONES

  buttonsContainer: {
    marginTop: 10,
    flexDirection: "row",
    gap: 8,
  },

  primaryButton: {
    backgroundColor: "#F97316",

    height: 36,
    paddingHorizontal: 14,
    borderRadius: 999,

    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#F97316",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 3,
  },

  primaryButtonText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },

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
  favoriteButton: {
    width: 30,
    height: 30,
  },
  secondaryButtonText: {
    color: "#C2410C",
    fontSize: 12,
    fontWeight: "600",
  },
});
