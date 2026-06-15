import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useEffect, useState } from "react";

import { useLocalSearchParams } from "expo-router";

import { obtenerRestaurantePorId } from "../../servicios/api";

import { obtenerUbicacionUsuario } from "../../servicios/ubicacion";

import { menus } from "../../servicios/menu";

import { useRouter } from "expo-router";

const PRIMARY = "#E63946";

export default function RestauranteDetalle() {
  const { id } = useLocalSearchParams();

  const [restaurante, setRestaurante] = useState<any>(null);

  const [cargando, setCargando] = useState(true);

  const [menu, setMenu] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    cargarRestaurante();
  }, []);

  const cargarRestaurante = async () => {
    try {
      const ubicacion = await obtenerUbicacionUsuario();

      const datos = await obtenerRestaurantePorId(
        String(id),
        ubicacion.latitud,
        ubicacion.longitud,
      );
      console.log("PLACE ID:", String(id), "| NOMBRE:", datos?.nombre);
      setRestaurante(datos);
      const extra = RESTAURANTES_DATA[String(id)];
      if (extra && datos) {
        if (extra.descripcion) datos.descripcion = extra.descripcion;
        if (extra.telefono) datos.telefono = extra.telefono;
        if (extra.paginaWeb) datos.paginaWeb = extra.paginaWeb;
        setRestaurante({ ...datos });
      }
      const menuRestaurante =
        (
          menus as Record<
            string,
            { id: number; nombre: string; precio: string }[]
          >
        )[String(id)] ?? menus.default;
      setMenu(menuRestaurante);
    } catch (error) {
      console.log(error);
    } finally {
      setCargando(false);
    }
  };

  if (cargando) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={PRIMARY} />

        <Text>Cargando restaurante...</Text>
      </SafeAreaView>
    );
  }

  if (!restaurante) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text>Restaurante no encontrado</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image
          source={{
            uri: restaurante.imagen,
          }}
          style={styles.image}
        />

        <View style={styles.content}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>🍽️ {restaurante.categoria}</Text>
          </View>

          <Text style={styles.title}>{restaurante.nombre}</Text>

          <Text style={styles.rating}>⭐ {restaurante.rating}</Text>

          <Text style={styles.phone}>📞 {restaurante.telefono}</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoText}>📍 {restaurante.distancia}</Text>
          </View>

          <View style={styles.locationContainer}>
            <Text style={styles.locationTitle}>Dirección</Text>

            <Text style={styles.locationText}>{restaurante.direccion}</Text>
          </View>

          <View style={styles.websiteContainer}>
            <Text style={styles.sectionTitle}>Página Web</Text>
            {restaurante.paginaWeb !== "No disponible" ? (
              <TouchableOpacity
                onPress={() => Linking.openURL(restaurante.paginaWeb)}
              >
                <Text style={styles.website}>{restaurante.paginaWeb}</Text>
              </TouchableOpacity>
            ) : (
              <Text style={[styles.website, { color: "#999" }]}>
                No disponible
              </Text>
            )}
          </View>

          <View style={styles.descriptionContainer}>
            <Text style={styles.sectionTitle}>Descripción</Text>

            <Text style={styles.description}>{restaurante.descripcion}</Text>
          </View>

          <View style={styles.menuContainer}>
            <Text style={styles.sectionTitle}>Menú</Text>

            {menu.map((plato) => (
              <View key={plato.id} style={styles.menuItem}>
                <View>
                  <Text style={styles.menuName}>{plato.nombre}</Text>

                  <Text style={styles.menuPrice}>{plato.precio}</Text>
                </View>

                <TouchableOpacity
                  style={styles.raButton}
                  onPress={() =>
                    router.push({
                      pathname: "../plato-ar",
                      params: { nombre: plato.nombre },
                    })
                  }
                >
                  <Text style={styles.raButtonText}>Ver RA</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => {
                router.push({
                  pathname: "/map",
                  params: {
                    latitude: restaurante.latitud.toString(),
                    longitude: restaurante.longitud.toString(),
                    name: restaurante.nombre,
                  },
                });
              }}
            >
              <Text style={styles.primaryButtonText}>Cómo llegar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F7F7",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  image: {
    width: "100%",
    height: 320,
  },

  content: {
    padding: 24,
  },

  categoryBadge: {
    alignSelf: "flex-start",

    backgroundColor: PRIMARY,

    paddingVertical: 8,
    paddingHorizontal: 14,

    borderRadius: 20,
  },

  categoryText: {
    color: "#FFF",
    fontWeight: "700",
  },

  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#111",

    marginTop: 18,
  },

  rating: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: "700",
    color: PRIMARY,
  },

  phone: {
    marginTop: 10,
    fontSize: 16,
    color: "#444",
  },

  infoRow: {
    flexDirection: "row",
    gap: 18,

    marginTop: 16,
  },

  infoText: {
    fontSize: 15,
    color: "#666",
    fontWeight: "600",
  },

  locationContainer: {
    marginTop: 28,
  },

  locationTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111",
  },

  locationText: {
    marginTop: 8,

    fontSize: 16,
    color: "#666",

    lineHeight: 24,
  },

  websiteContainer: {
    marginTop: 28,
  },

  website: {
    marginTop: 10,
    color: "#1D4ED8",
    fontSize: 16,
  },

  descriptionContainer: {
    marginTop: 28,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111",
  },

  description: {
    marginTop: 12,

    fontSize: 16,
    color: "#666",

    lineHeight: 28,
  },

  menuContainer: {
    marginTop: 32,
  },

  menuItem: {
    backgroundColor: "#FFF",

    borderRadius: 18,

    padding: 18,

    marginTop: 14,

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    shadowColor: "#000",

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.08,

    shadowRadius: 6,

    elevation: 3,
  },

  menuName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111",
  },

  menuPrice: {
    marginTop: 6,

    fontSize: 15,
    color: "#666",
  },

  raButton: {
    backgroundColor: PRIMARY,

    paddingVertical: 10,
    paddingHorizontal: 18,

    borderRadius: 14,
  },

  raButtonText: {
    color: "#FFF",
    fontWeight: "700",
  },

  buttonsContainer: {
    marginTop: 36,
    gap: 14,
  },

  primaryButton: {
    backgroundColor: PRIMARY,

    height: 58,

    borderRadius: 18,

    justifyContent: "center",
    alignItems: "center",
  },

  primaryButtonText: {
    color: "#FFF",
    fontWeight: "800",
    fontSize: 17,
  },

  secondaryButton: {
    backgroundColor: "#FFF",

    borderWidth: 1.5,
    borderColor: PRIMARY,

    height: 58,

    borderRadius: 18,

    justifyContent: "center",
    alignItems: "center",
  },

  secondaryButtonText: {
    color: PRIMARY,
    fontWeight: "800",
    fontSize: 17,
  },
});
const RESTAURANTES_DATA: Record<
  string,
  { descripcion?: string; telefono?: string; paginaWeb?: string }
> = {
  ChIJLcOQGrQVWY4R0D5bXwQzNYE: {
    descripcion:
      "Pizzería y restaurante de Sincelejo especializada en pizzas, pastas y asados, con servicio en el lugar y a domicilio.",
    paginaWeb: "https://www.instagram.com/buonapizzasincelejo/",
  },
  ChIJHYs4HGEVWY4R04Wfi8T9LU0: {
    descripcion:
      "Trattoria italiana en Sincelejo reconocida por sus pizzas artesanales de masa delgada horneadas en leña y sus pastas caseras.",
  },
  ChIJ00sy9NoVWY4RQUyZDjwf2Qo: {
    descripcion:
      "Cadena costeña especializada en pollo asado al carbón acompañado de bollo de maíz o papa cocida. Ubicada en el Parque Comercial Guacarí de Sincelejo.",
    paginaWeb: "https://www.pikoriko.co",
  },
  ChIJ09y3us8VWY4R6_9qqFfCC6E: {
    descripcion:
      "Cadena colombiana presente en varias ciudades, con sede en Sincelejo, conocida por sus pizzas, pastas y desayunos en ambiente familiar.",
  },
  ChIJ03CW_QUVWY4RPPxGwTSBOkw: {
    descripcion:
      "Franquicia internacional de sándwiches con amplia variedad de opciones personalizables, ensaladas y wraps, ubicada en Sincelejo.",
  },
  "ChIJSe-hD6gVWY4RZtXv_FfX1VQ": {
    descripcion:
      "Gastro bar de cocina colombiana e internacional en Sincelejo, especializado en cortes de carne y platos típicos con ambiente animado.",
    paginaWeb: "https://www.instagram.com/sanantoniogastrobar/",
  },
  "ChIJxXkuOCoVWY4RzTiE-QzLrOI": {
    descripcion:
      "Restaurante de cocina casual en Sincelejo con platos variados, carnes y ambiente familiar reconocido por su buena atención.",
    paginaWeb: "https://www.instagram.com/claudio_col/",
  },
  ChIJ10bfEQAVWY4RA8NjTWrXfvg: {
    descripcion:
      "Restaurante de comida rápida de Sincelejo reconocido por sus hamburguesas, perros calientes y desgranados a precios accesibles.",
    paginaWeb: "https://www.instagram.com/gallosfastfood/",
  },
  ChIJKapyWrQVWY4RYvzfxXmqyVI: {
    descripcion:
      "Restaurante ubicado en el centro de Sincelejo, conocido por ofrecer desayunos, almuerzos y servicio para llevar. Cuenta con servicio a domicilio.",
    paginaWeb: "https://www.instagram.com/gourmetexpress_restaurante/",
  },
  ChIJH9YGbQAVWY4Ri2MqM8nIkno: {
    descripcion:
      "Hamburguesería artesanal ubicada en la zona céntrica de Sincelejo, especializada en hamburguesas y comida rápida.",
    telefono: "311 730-3864",
    paginaWeb: "https://www.instagram.com/laburgueriaoficial/",
  },
  ChIJQVbiWXIVWY4R8IRXRc5KRkU: {
    descripcion:
      "Franquicia internacional de pizzas con servicio en restaurante, para llevar y domicilio. Destacan pizzas de pepperoni, BBQ, pollo y salami.",
  },
  ChIJ4WG2FckVWY4RLfZPJmSWQ1U: {
    descripcion:
      "Restaurante de ambiente familiar con opciones de hamburguesas, carnes y comida casual.",
  },
  ChIJ1wfU4UDxW44R8HgvZ_NIDY4: {
    descripcion:
      "Restaurante de comida rápida y platos casuales ubicado en el centro de Sincelejo.",
  },
  ChIJGyC6k_0VWY4R6a4Wv2dLvL0: {
    descripcion: "Restaurante enfocado en hamburguesas y comida rápida.",
    telefono: "3107421195",
    paginaWeb: "https://www.instagram.com/car.losburger/",
  },
  ChIJrb4EPLQVWY4Rff3VF60rREw: {
    descripcion:
      "Cadena colombiana especializada en hamburguesas premium, papas fritas, malteadas y acompañamientos.",
  },
  ChIJ60GjFgAVWY4RsnenIjUs_B8: {
    descripcion:
      "Hamburguesería local reconocida por sus hamburguesas artesanales y comida rápida.",
  },
  ChIJt66WC7QVWY4Ry_jluQjZBJM: {
    descripcion:
      "Restaurante-bar especializado en cervezas artesanales, hamburguesas, picadas, carnes y comida tipo pub.",
  },
  "ChIJFWQIOikVWY4RNM_CTW-zux4": {
    descripcion:
      "Restaurante especializado en comida árabe y mediterránea, reconocido por shawarmas, kibbes y platos tradicionales libaneses.",
  },
  "ChIJ3ToSe3AVWY4R_9Q5Q6b6-zA": {
    paginaWeb: "https://www.instagram.com/loscauchos/",
    descripcion:
      "Restaurante y cafetería tradicional que ofrece desayunos, almuerzos y comidas rápidas.",
  },
  ChIJOV9wcEkUWY4R34tMnxAmBQQ: {
    descripcion:
      "Panadería, repostería, heladería y restaurante ubicado en el centro de Sincelejo (Calle 20 No. 19-45). Ofrece desayunos, almuerzos, postres artesanales, helados y pan fresco. Ambiente familiar con buena ubicación y precios accesibles. Calificado con 4.1 en Google.",
    telefono: "300 868 1607",
    paginaWeb: "https://www.facebook.com/PtoRojo/",
  },
  "ChIJO7RXLIkVWY4Rxwv-WmPwPfI": {
    descripcion:
      "Restaurante de comida típica colombiana y costeña, con platos tradicionales de la región.",
    paginaWeb: "https://www.instagram.com/demitierra.sincelejo/?hl=es",
  },
  "ChIJUb3XLEsUWY4R-iO_CAYlCCI": {
    descripcion:
      "Restaurante de comida rápida y picadas ubicado en Sincelejo, conocido por sus porciones generosas y variedad de platos para compartir.",
  },
  "ChIJR_ojWmoVWY4R-20yzNqrEA4": {
    descripcion:
      "Establecimiento de comidas con ambiente familiar, ubicado en Sincelejo, que ofrece almuerzos y platos típicos de la región.",
  },
  "ChIJw1-HV7YVWY4RNByvPe0E2eo": {
    descripcion:
      "Restaurante elegante de Sincelejo reconocido por su parrilla, carnes y ambiente distinguido. Considerado uno de los mejores de la ciudad.",
    paginaWeb: "https://www.instagram.com/burgo.col/",
  },
  ChIJ9dtcgmIVWY4ROjm892HmEVQ: {
    descripcion:
      "Restaurante campestre ubicado a las afueras de Sincelejo, rodeado de naturaleza. Ideal para pasadías en familia con platos criollos y actividades al aire libre.",
    paginaWeb: "https://www.facebook.com/ecoparquebellavista",
  },
  ChIJaXwIK1AUWY4RPzoJTa3AXbg: {
    descripcion:
      "Asadero y restaurante de comida rápida ubicado en el sector de Majagual. Especializado en carnes asadas, hamburguesas y picadas.",
    paginaWeb: "https://www.facebook.com/restaurantelavacaasa1",
  },
  ChIJn6Qh5zQUWY4RIvxPpiGEvqw: {
    descripcion:
      "Restaurante de comida rápida especializado en burritos, sándwiches, rollos y picadas, con ambiente juvenil y moderno en Sincelejo.",
  },
  ChIJMVcaPEsUWY4RbkgXdTiyT00: {
    descripcion:
      "Tradicional asadero de pollos con más de 30 años en Sincelejo. Reconocido por su pollo asado, mote de queso y sopa de gallina.",
  },
  ChIJVRgsJhQVWY4R7F10GMqK4m8: {
    telefono: "315 493 9964",
    descripcion:
      "Cevichería ubicada en el Parque Comercial Guacarí de Sincelejo, reconocida por sus ceviches y cócteles de mariscos frescos preparados al momento.",
    paginaWeb: "https://www.instagram.com/calicheceviche/",
  },
  ChIJ0dnt0rUVWY4R9hmBsnpD1Eg: {
    paginaWeb: "https://www.instagram.com/gordolindorestauranteee/",
    descripcion:
      "Restaurante de comida rápida y almuerzos ejecutivos ubicado en la Calle 25a de Sincelejo, conocido por su buena sazón y variedad de platos.",
  },
  ChIJDQzu9LYVWY4RZn_VtNi6llc: {
    descripcion:
      "Restaurante de cocina peruana y fusión asiática en Sincelejo, especializado en ceviches, lomo saltado y arroces chaufa.",
    telefono: "310 635 7725",
    paginaWeb: "https://www.instagram.com/sirachasincelejo",
  },
  "ChIJK7_W-UoUWY4RvJdmoEW1pjo": {
    descripcion:
      "Restaurante reconocido por sus preparaciones al disco y platos para compartir en Sincelejo, con especialidad en paellas y arroces.",
    telefono: "321 829 4172",
    paginaWeb: "https://www.instagram.com/basancocinaaldisco",
  },
  ChIJpwEorYMVWY4RXdjroKcRqUw: {
    paginaWeb: "https://www.instagram.com/alohapokecol/?hl=es",
    descripcion:
      "Restaurante de cocina hawaiana en Sincelejo especializado en poke bowls frescos y saludables, con opciones para todos los gustos.",
  },
  ChIJ9QTUaa0VWY4RRL54WUH6N3Y: {
    descripcion:
      "Espacio gastronómico con variedad de puestos de comida tradicional y productos frescos de la región, ubicado en Sincelejo.",
    paginaWeb:
      "https://carta.menu/restaurants/sincelejo/mercado-privado-de-sincelejo",
  },
  "ChIJQ2-tqGgVWY4RUzQac2MPQGA": {
    descripcion:
      "Clásico restaurante de comida rápida ubicado cerca de la Plaza de Majagual en Sincelejo. Conocido por sus hamburguesas, desgranados especiales y precios competitivos.",
    paginaWeb: "https://www.instagram.com/mrburgersjo/",
  },
  ChIJzQ2yJWwVWY4RSS2lA_AgvKk: {
    descripcion:
      "Hamburguesería con temática de los años 80 americano, ubicada en la Avenida Mariscal de Sincelejo. Especializada en hamburguesas artesanales, malteadas, alitas y papas fritas.",
  },
  ChIJ56Mee9UVWY4Rqf_L9bSynI0: {
    descripcion:
      "Hamburguesería artesanal de Sincelejo reconocida por sus hamburguesas gourmet, hot dogs y desgranados. Atiende con servicio en el lugar y domicilios.",
    telefono: "310 620-6411",
    paginaWeb: "https://www.instagram.com/lamondiu.burger/",
  },
  ChIJFwvx6ckVWY4RgfKPhbLqu_A: {
    descripcion:
      "Hamburguesería premium ubicada en el barrio Venecia, Sincelejo. Reconocida por su ambiente acogedor con buena música y hamburguesas artesanales de alta calidad.",
  },
  ChIJAxOiJQAVWY4RqnAQcMYZPw4: {
    descripcion:
      "Local de comida rápida especializado en cubanitos, sándwiches y perros calientes, con servicio a domicilio en Sincelejo.",
  },
  ChIJ2UIhPFEUWY4RjmRBDkhtOeM: {
    descripcion:
      "Gastro bar ubicado en Sincelejo, abierto de martes a domingo desde las 6 pm. Ofrece cócteles, comida rápida, carnes a la parrilla y ambiente nocturno.",
    paginaWeb: "https://www.instagram.com/benditopecado44/",
  },
  ChIJseIfo9IVWY4ROyskO_gaGPg: {
    descripcion:
      "Restaurante de comida rápida ubicado en el barrio La Terraza de Sincelejo, reconocido por sus hamburguesas, perros calientes y servicio a domicilio.",
    paginaWeb: "https://www.instagram.com/accfastfood/",
  },
  ChIJFamEA4sVWY4RW1a2EEXAr1c: {
    descripcion:
      "Restaurante especializado en salchipapas, choripapas y desgranados, con dos sedes en Sincelejo: Av. San Carlos y Av. Bucaramanga. Un clásico de la comida rápida local.",
    paginaWeb: "https://www.instagram.com/elpalaciofastfood/?hl=es",
  },
  ChIJry9I2rUVWY4R6jRfk0PTtik: {
    descripcion:
      "Restaurante de comida rápida con amplia trayectoria en Sincelejo, reconocido por su sabor, calidad y servicio. Con sede en la Carrera 28b del centro de la ciudad.",
    paginaWeb: "https://www.instagram.com/curramba_fastfood/?hl=es",
  },
  ChIJGVEzUqUVWY4RqR_9JOE6G2Y: {
    descripcion:
      "Restaurante y gastro bar ubicado en el sector Alto Ford de Sincelejo. Ambiente acogedor ideal para compartir en familia, con comidas rápidas y platos variados.",
    paginaWeb:
      "https://www.facebook.com/elmeridiano.co/videos/la-casita-gastro-bar-322-9507194calle-13-17-109-sincelejo-sucre-alto-ford-a-300m/663067775637541/",
  },
  ChIJVR1_hiEVWY4R52_Fl1LWvls: {
    descripcion:
      "Restaurante ubicado en el barrio El Bosque de Sincelejo, ganador del Desgranado Fest 2023. Reconocido por sus pizzas, hamburguesas, hot dogs y desgranados.",
  },
  ChIJa2U0tjUUWY4RoLe5oDC0XLc: {
    descripcion:
      "Especialistas en pescados y mariscos frescos, con preparaciones tradicionales de la costa y opciones para todos los gustos.",
    paginaWeb: "https://www.facebook.com/RestaurantePescaoVivo/",
  },
  ChIJK9bLuJsVWY4RjJlo6v8w5CE: {
    descripcion:
      "Restaurante de cocina contemporánea que combina cortes de carne premium, pastas y platos gourmet en un ambiente elegante.",
    paginaWeb: "https://www.instagram.com/reservado_rest",
  },
  ChIJa8ywubMVWY4RDbAmpUcWgOY: {
    descripcion:
      "Parrilla y cocina de autor que destaca por sus carnes, costillas y especialidades de mariscos gratinados.",
    paginaWeb: "https://www.instagram.com/waroka_parrilla",
  },
  ChIJFaeM8gAVWY4R_fKJ4SAb3ns: {
    descripcion:
      "Propuesta gastronómica inspirada en la cocina italiana, con pastas artesanales, risottos y sabores del mar.",
  },
  ChIJKwA8iNQVWY4R1aryf4L6M9c: {
    descripcion:
      "Gastro bar que fusiona comida rápida mexicana y americana con coctelería única en Sincelejo. Famoso por su variedad de salchipapas, hamburguesas y perros calientes a precios cómodos.",
    paginaWeb: "https://www.instagram.com/pardocasual/?hl=es",
  },
  ChIJuRyViSIVWY4RYZABRkWVOk4: {
    descripcion:
      "Restaurante gastro bar de cocina contemporánea en Sincelejo, reconocido por sus preparaciones de salmón, mariscos y ambiente sofisticado.",
    paginaWeb: "https://www.instagram.com/restaurantediverso",
  },
  ChIJWw1ZiMsVWY4RIyQxg0k9E8g: {
    telefono: "300 494 9317",
    paginaWeb: "https://www.facebook.com/MariaTomasaSincelejo",
    descripcion:
      "Restaurante de cocina saludable y casera en Sincelejo, con opciones vegetarianas, pastas y proteínas a la plancha.",
  },
  ChIJTyWrU1cVWY4RkcUl4Cb4RkU: {
    descripcion:
      "Restaurante especializado en pescados y mariscos preparados al estilo costeño, reconocido por sus recetas tradicionales y ambiente familiar.",
  },
  "ChIJLfC5RE4UWY4RC-loxiIdjiw": {
    descripcion:
      "Restaurante de cocina internacional que combina mariscos, carnes y preparaciones gourmet.",
    paginaWeb: "https://treinta.shop/loschefsinternacional",
  },
  ChIJRRLkKbQVWY4RrfDH9FQrmJc: {
    descripcion:
      "Restaurante campestre reconocido por sus parrilladas, carnes y platos típicos para compartir.",
    paginaWeb: "https://www.instagram.com/rancho.grandesincelejo/?hl=es",
  },
  "ChIJ6yawQZ4VWY4RG87bubZo-1g": {
    descripcion:
      "Rincón culinario tradicional especializado en pescados frescos como tilapia, mojarra y bocachico, con preparaciones auténticas de la región costeña.",
  },
  "ChIJ-5bkwioVWY4RL3K6MXMjoTo": {
    descripcion:
      "Cevichería de estilo costeño colombiano especializada en ceviches de camarón, pulpo y mariscos preparados al momento.",
  },
  ChIJ_590nUsVWY4RRAaaLr_K9DM: {
    descripcion:
      "Restaurante de fusión oriental y occidental en Sincelejo, reconocido por sus hamburguesas con salsa gong, burritos orientales y ramen.",
    telefono: "301 692-5474",
    paginaWeb: "https://www.facebook.com/Terifusion/",
  },
  "ChIJRX7RGrQVWY4RqsRdGEncY-Q": {
    descripcion:
      "Asadero ubicado en el Parque Comercial Guacarí de Sincelejo, especializado en carnes a la parrilla con ambiente familiar y servicio todos los días.",
    paginaWeb: "https://www.instagram.com/donparrillaexpress/",
  },
  ChIJWY_ZTWAVWY4Ry3sRYpM2UEY: {
    descripcion:
      "Restaurante especializado en costillas, ofreciendo una experiencia casual con amigos. Es la opción perfecta si buscas probar las mejores costillas de la ciudad.",
    paginaWeb: "https://www.instagram.com/buffaloribs_co/?hl=es",
  },
  ChIJPW3yBjMVWY4RXT_woii6vNk: {
    descripcion:
      "Restaurante de comida árabe y mediterránea en Sincelejo, reconocido por sus shawarmas, mixtos árabes y platos tradicionales de la cocina del medio oriente.",
  },
  ChIJdzw9YGgVWY4RkQfK2SzxDE4: {
    paginaWeb:
      "https://www.facebook.com/people/Ke-Komo-Brasa-y-Carb%C3%B3n/100054269270285/",
    descripcion:
      "Restaurante especializado en platos a la brasa y al carbón en Sincelejo, con domicilio y una propuesta de cocina gourmet enfocada en carnes y asados.",
  },
  ChIJU8NawtgVWY4RDaW6QpsUrKc: {
    descripcion:
      "Restaurante bar de cocina colombiana ubicado en la Cl. 32 de Sincelejo, reconocido por sus platos típicos, ambiente acogedor y propuesta gastronómica local.",
  },
  "ChIJdacaSwAVWY4RAP0Ao2U6a-Y": {
    telefono: "321 6494605",
    descripcion:
      "Propuesta gastronómica de cocina criolla y costeña en Sincelejo, con desayunos, almuerzos y platos típicos de la región en un ambiente acogedor.",
    paginaWeb: "https://www.instagram.com/demitierra.sincelejo/",
  },
  "ChIJ2-Gzd54VWY4Rniidzc9GNhI": {
    descripcion:
      "El primer restaurante bar currambero de Sincelejo, ubicado en la zona rosa. Ofrece comida tradicional colombiana y amplia oferta de bebidas para celebrar.",
    paginaWeb:
      "https://www.facebook.com/p/La-Verbena-Restaurante-Bar-100090557217706/",
  },
  ChIJgciSe5AVWY4R_7zlfX9BtOQ: {
    descripcion:
      "Restaurante de carnes y parrilla ubicado en el segundo piso del Parque Comercial Guacarí de Sincelejo, con comida típica y asados.",
    paginaWeb: "https://www.instagram.com/fogondelena_/",
  },
  ChIJDW1FELYVWY4R_gMH3ToDvV8: {
    descripcion:
      "Restaurante a la carta ubicado en la Cl. 25 de Sincelejo, reconocido por su sabor casero, excelente servicio y platos como arroz con pollo y mariscos.",
    paginaWeb: "https://www.facebook.com/RestauranteDelEstablo/",
  },
  ChIJLZBijvwVWY4RHp4HHe2VLnI: {
    descripcion:
      "Restaurante de almuerzos corrientes y platos a la carta en el barrio Florencia de Sincelejo, conocido por sus buenas porciones y precios accesibles.",
    telefono: "300 725 5172",
    paginaWeb: "https://www.instagram.com/restaurante736_/",
  },
  ChIJjz2GNxIVWY4R6v87FcBw364: {
    descripcion:
      "Llanera tradicional de Sincelejo especializada en carnes a la llanera, almuerzos ejecutivos, picadas, mondongo y sancocho de gallina.",
    telefono: "304 488 0404",
    paginaWeb: "https://www.instagram.com/llaneraelreydelsazon/?hl=es",
  },
  "ChIJbQAQg3gVWY4RapX3YEXfa-A": {
    descripcion:
      "Restaurante bar de hamburguesas artesanales y comidas rápidas en el barrio El Socorro de Sincelejo. Conocido por ofrecer 'the best burger in Sincelejo' con propuestas creativas y ambiente juvenil.",
    telefono: "302 289 2969",
    paginaWeb: "https://www.instagram.com/hunterbutcher.co/",
  },
  ChIJuwX0C1IUWY4RIbic31F92EA: {
    descripcion:
      "Restaurante especializado en alitas y costillitas bañadas en salsas únicas: BBQ dulce, picante y miel mostaza. También ofrece hamburguesas, toripapas y desgranados. Un clásico de la zona rosa de Sincelejo.",
    telefono: "301 317 3834",
    paginaWeb: "https://www.instagram.com/toritowings/",
  },
  ChIJaeFHDOMVWY4RraK_wVLU9Bs: {
    descripcion:
      "Café y restaurante de historia en Sincelejo, fundado por Luisa Burgos. Ofrece café de especialidad, panadería artesanal, waffles, desayunos, pastas, tortas y postres en un ambiente acogedor.",
    telefono: "300 243 6249",
    paginaWeb: "https://www.instagram.com/antanohornoycafe",
  },
  ChIJVYlgJU0UWY4RHbFZWnKVAkQ: {
    descripcion:
      "Restaurante llanero en Sincelejo especializado en asados, carnes a la parrilla, cerdo asado y platos típicos de la región. Destaca por sus precios asequibles y buen ambiente familiar. Calificado con 4.4 en Google.",
    telefono: "300 717 1326",
    paginaWeb: "https://www.instagram.com/llaneraham/",
  },
  ChIJl1CKaOEVWY4R_tHdFqAm354: {
    descripcion:
      "GastroBar en Sincelejo ubicado en Cra. 23 #20-60, reconocido por sus hamburguesas gourmet, costillas perfectamente cocinadas y papas en cascos. Ambiente acogedor para almuerzos y cenas, con excelente servicio. Calificado con 4.6 en Google.",
    telefono: "300 312 4826",
    paginaWeb: "https://www.instagram.com/laterracitagastrobar/",
  },
  ChIJIyTcaK0VWY4RwA0OM1vBE8k: {
    descripcion:
      "Restaurante especializado en arroces preparados al estilo paisa y colombiano, con gran variedad de combinaciones: arroz con carnes, mariscos, pollo, chorizo y verduras. Ubicado en el mercado de Sincelejo.",
    telefono: "605 282 1544",
    paginaWeb:
      "https://www.paginasamarillas.com.co/empresas/palacio-del-arroz/sincelejo-16843204?ad=50257860",
  },
  ChIJX3h1zE4UWY4RzSVuF1Q00yQ: {
    descripcion:
      "Cafetería y restaurante de comida mexicana en el centro de Sincelejo (Calle 20 #18-41). Inspirado en la sazón casera mexicana, ofrece ambiente acogedor y repostería artesanal.",
    telefono: "",
    paginaWeb: "https://www.facebook.com/mariabonitaexpres/",
  },
  ChIJtYD40qQVWY4R4yLmHOIcILY: {
    descripcion:
      "Gastro bar en Sincelejo con propuesta de coctelería, vinos y comida al estilo bar-restaurante. Ambiente moderno para noches de ocio y encuentros.",

    telefono: "300 4209663",

    paginaWeb: "https://www.facebook.com/CAMILAGASTROBAR/",
  },
};
