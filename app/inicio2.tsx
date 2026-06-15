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

export default function Onboarding() {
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
      style={{
        opacity: fadeAnim,
        transform: [{ translateY }],
        flex: 1,
      }}
    >
      <View style={styles.container}>
        <View style={styles.heroCard}>
          <Image
            source={require("../assets/images/logoTG.png")}
            style={styles.heroLogo}
          />
        </View>

        <Text style={styles.title}>
          Descubre los{"\n"}
          sabores que te rodean
        </Text>

        <Text style={styles.description}>
          Explora rutas gastronómicas y encuentra{"\n"}
          los mejores restaurantes y platos{"\n"}
          típicos cerca de ti.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("/inicio3")}
        >
          <Text style={styles.buttonText}>¡Comenzar!</Text>
        </TouchableOpacity>

        <View style={styles.indicators}>
          <View style={[styles.dot, styles.activeDot]} />
          <View style={styles.dot} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F3F3",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  heroCard: {
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: "#FFF",

    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#FB923C",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,

    marginBottom: 50,
  },
  heroLogo: {
    width: 200,
    height: 150,
    resizeMode: "contain",
  },
  circle: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "#EB4E42",
    marginBottom: 50,
  },

  title: {
    textAlign: "center",
    fontSize: 22,
    fontWeight: "bold",
    color: "#EB4E42",
    lineHeight: 32,
    marginBottom: 20,
  },

  description: {
    textAlign: "center",
    fontSize: 16,
    color: "#666",
    lineHeight: 24,
    marginBottom: 80,
    fontStyle: "italic",
  },

  button: {
    width: "100%",
    height: 55,
    borderRadius: 30,
    backgroundColor: "#FF7A00",
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "bold",
    fontStyle: "italic",
  },

  indicators: {
    flexDirection: "row",
    marginTop: 25,
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#D0D0D0",
    marginHorizontal: 5,
  },

  activeDot: {
    backgroundColor: "#EB4E42",
  },
});
