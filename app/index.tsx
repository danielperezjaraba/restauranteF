import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Image, StyleSheet, View } from "react-native";

export default function LoadingScreen() {
  const scale = useRef(new Animated.Value(1)).current;
  const [whiteScreen, setWhiteScreen] = useState(false);

  useEffect(() => {
    Animated.timing(scale, {
      toValue: 15,
      duration: 1500,
      useNativeDriver: true,
    }).start(() => {
      setWhiteScreen(true);

      setTimeout(() => {
        router.replace("/login");
      }, 250);
    });
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.circle,
          {
            transform: [{ scale }],
          },
        ]}
      />

      <Image
        source={require("../assets/images/logoTG.png")}
        style={styles.logo}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EE5145",
    justifyContent: "center",
    alignItems: "center",
  },

  whiteContainer: {
    backgroundColor: "#FFFFFF",
  },

  circle: {
    width: 120,
    height: 120,
    borderRadius: 60,

    backgroundColor: "#FFFFFF",

    justifyContent: "center",
    alignItems: "center",
  },

  logo: {
    position: "absolute",

    width: 100,
    height: 100,

    resizeMode: "contain",
  },
});
