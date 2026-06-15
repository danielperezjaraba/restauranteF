import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Onboarding2() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.animatedContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={styles.container}>
        {/* HERO CARD */}
        <View style={styles.heroCard}>
          <Image
            source={require("../assets/images/TasteGo.png")}
            style={styles.heroLogo}
          />
        </View>

        {/* TÍTULO */}
        <Text style={styles.title}>
          Una nueva forma de{"\n"}
          disfrutar la comida
        </Text>

        {/* DESCRIPCIÓN */}
        <Text style={styles.description}>
          Prueba los platos en 3D con realidad aumentada{"\n"}y vive
          experiencias únicas antes de ordenar.
        </Text>

        {/* BOTÓN */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.replace("/(tabs)/restaurantes")}
        >
          <Text style={styles.buttonText}>¡Quiero probar!</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  animatedContainer: {
    flex: 1,
  },

  container: {
    flex: 1,
    backgroundColor: "#FFFDF9",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },

  heroCard: {
    width: 260,
    height: 260,

    borderRadius: 999,

    backgroundColor: "#FFFFFF",

    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#FB923C",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,

    marginBottom: 50,
  },

  heroLogo: {
    width: 220,
    height: 110,
    resizeMode: "contain",
  },

  title: {
    textAlign: "center",
    fontSize: 22,
    fontWeight: "700",
    color: "#EA580C",
    lineHeight: 32,
    marginBottom: 20,
  },

  description: {
    textAlign: "center",
    fontSize: 16,
    color: "#78716C",
    lineHeight: 24,
    marginBottom: 80,
  },

  button: {
    width: "100%",
    height: 55,

    borderRadius: 30,

    alignItems: "center",
    justifyContent: "center",

    backgroundColor: "#F97316",

    shadowColor: "#F97316",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },

  buttonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "700",
  },
});
