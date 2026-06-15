import * as Location from "expo-location";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";

const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_API_KEY ?? "";

const calcularBearing = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
};

export default function MapScreen() {
  const { latitude, longitude, name } = useLocalSearchParams<{
    latitude: string;
    longitude: string;
    name?: string;
  }>();
  const mapRef = useRef<MapView>(null);

  // Validación de coordenadas del destino
  const lat = parseFloat(latitude || "0");
  const lon = parseFloat(longitude || "0");
  const destino = { latitude: lat, longitude: lon };

  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
    heading?: number;
  } | null>(null);
  const [routeCoords, setRouteCoords] = useState<
    { latitude: number; longitude: number }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 1. Obtener ubicación en tiempo real
  useEffect(() => {
    let subscriber: Location.LocationSubscription | null = null;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setErrorMsg(
            "Permiso de ubicación denegado. No se puede mostrar la ruta.",
          );
          setLoading(false);
          return;
        }

        // Última ubicación conocida (rápida)
        const lastKnown = await Location.getLastKnownPositionAsync();
        if (lastKnown) {
          setUserLocation({
            latitude: lastKnown.coords.latitude,
            longitude: lastKnown.coords.longitude,
            heading: lastKnown.coords.heading ?? undefined,
          });
        }

        // Escucha en tiempo real
        subscriber = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 2000,
            distanceInterval: 2,
          },
          (newLocation) => {
            const { latitude, longitude, heading } = newLocation.coords;
            setUserLocation({
              latitude,
              longitude,
              heading: heading ?? undefined,
            });
          },
        );
      } catch (error) {
        console.error("Error al obtener ubicación:", error);
        setErrorMsg("No se pudo acceder a la ubicación.");
        setLoading(false);
      }
    })();

    return () => {
      if (subscriber) subscriber.remove();
    };
  }, []);

  useEffect(() => {
    if (!userLocation || !lat || !lon || isNaN(lat) || isNaN(lon)) return;
    obtenerRuta(userLocation, destino);
  }, [userLocation, lat, lon]);

  const decodificarPolyline = (
    encoded: string,
  ): { latitude: number; longitude: number }[] => {
    const coords: { latitude: number; longitude: number }[] = [];
    let index = 0;
    let lat = 0;
    let lng = 0;
    while (index < encoded.length) {
      let b: number;
      let shift = 0;
      let result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      lat += result & 1 ? ~(result >> 1) : result >> 1;
      shift = 0;
      result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      lng += result & 1 ? ~(result >> 1) : result >> 1;
      coords.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
    }
    return coords;
  };

  const obtenerRuta = async (
    inicio: { latitude: number; longitude: number },
    fin: { latitude: number; longitude: number },
  ) => {
    try {
      if (!GOOGLE_API_KEY || GOOGLE_API_KEY.trim() === "") {
        setErrorMsg("Google API Key no configurada.");
        setLoading(false);
        return;
      }

      const url = `https://routes.googleapis.com/directions/v2:computeRoutes?key=${GOOGLE_API_KEY}`;
      const body = {
        origin: {
          location: {
            latLng: { latitude: inicio.latitude, longitude: inicio.longitude },
          },
        },
        destination: {
          location: {
            latLng: { latitude: fin.latitude, longitude: fin.longitude },
          },
        },
        travelMode: "DRIVE",
        routingPreference: "TRAFFIC_AWARE",
        computeAlternativeRoutes: false,
        languageCode: "es",
      };

      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-FieldMask": "routes.polyline.encodedPolyline",
        },
        body: JSON.stringify(body),
      });

      if (!resp.ok) {
        const errorText = await resp.text();
        console.error(`Error HTTP ${resp.status}: ${errorText}`);
        setErrorMsg(`Error al obtener la ruta (${resp.status}). Reintenta.`);
        setLoading(false);
        return;
      }

      const data = await resp.json();

      if (data.routes && data.routes.length > 0) {
        const polyline = data.routes[0].polyline.encodedPolyline;
        const coords = decodificarPolyline(polyline);
        if (coords.length > 0) {
          setRouteCoords(coords);
        } else {
          setErrorMsg("La ruta no tiene puntos válidos.");
        }
      } else {
        console.warn("Routes API sin resultados:", JSON.stringify(data));
        setErrorMsg("No se pudo encontrar una ruta hacia el destino.");
      }
    } catch (error) {
      console.error("Error en obtenerRuta:", error);
      setErrorMsg("Error de conexión. Verifica tu internet.");
    } finally {
      setLoading(false);
    }
  };

  const centrarRuta = () => {
    if (!userLocation) {
      Alert.alert(
        "Ubicación no disponible",
        "Esperando la ubicación actual...",
      );
      return;
    }
    if (!mapRef.current) {
      console.warn("mapRef no está listo aún");
      return;
    }

    const bearing = calcularBearing(
      userLocation.latitude,
      userLocation.longitude,
      lat,
      lon,
    );

    mapRef.current.animateCamera(
      {
        center: {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
        },
        altitude: 300,
        heading: bearing,
        pitch: 0,
      },
      { duration: 1000 },
    );
  };

  // Mostrar pantalla de error
  if (errorMsg) {
    return (
      <View style={styles.centered}>
        <Text
          style={{
            color: "red",
            textAlign: "center",
            padding: 20,
            marginBottom: 20,
          }}
        >
          {errorMsg}
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: "#FF6F26",
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 10,
          }}
          onPress={() => {
            setErrorMsg(null);
            setLoading(true);
            // Reintentar: forzar recarga de ruta si ya hay userLocation
            if (userLocation && lat && lon && !isNaN(lat) && !isNaN(lon)) {
              obtenerRuta(userLocation, destino);
            } else {
              setLoading(false);
            }
          }}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Validar coordenadas del destino antes de mostrar el mapa
  if (
    !latitude ||
    !longitude ||
    isNaN(lat) ||
    isNaN(lon) ||
    lat === 0 ||
    lon === 0
  ) {
    return (
      <View style={styles.centered}>
        <Text style={{ textAlign: "center", padding: 20 }}>
          Esperando coordenadas del destino...
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF6F26" />
        <Text style={{ marginTop: 10 }}>Calculando ruta...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: lat,
          longitude: lon,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
      >
        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeColor="#FF6F26"
            strokeWidth={4}
          />
        )}
        {userLocation && (
          <Marker
            coordinate={userLocation}
            title="Tu ubicación"
            pinColor="blue"
            rotation={userLocation.heading ?? 0}
          />
        )}
        <Marker
          coordinate={{ latitude: lat, longitude: lon }}
          title={name || "Destino"}
          pinColor="#FF6F26"
        />
      </MapView>

      {userLocation && (
        <TouchableOpacity style={styles.centrarBoton} onPress={centrarRuta}>
          <Text style={styles.centrarTexto}>Centrar ruta</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  centrarBoton: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
    backgroundColor: "#FF6F26",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 5,
  },
  centrarTexto: { color: "white", fontWeight: "bold" },
});
