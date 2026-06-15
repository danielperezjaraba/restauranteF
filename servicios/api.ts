const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_API_KEY;

function calcularDistancia(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) {
  const R = 6371;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;

  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return (R * c).toFixed(1);
}

function obtenerFotoGoogle(photoReference: string) {
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoReference}&key=${GOOGLE_API_KEY}`;
}

function traducirCategoria(tipo: string) {
  const categorias: any = {
    restaurant: "Restaurante",
    food: "Comida",
    cafe: "Café",
    bakery: "Panadería",
    bar: "Bar",
    meal_takeaway: "Comida rápida",
    pizza_restaurant: "Pizzería",
    seafood_restaurant: "Mariscos",
    hamburger_restaurant: "Hamburguesas",
    coffee_shop: "Cafetería",
    fast_food_restaurant: "Comida rápida",
  };

  return categorias[tipo] || "Restaurante";
}

// Grupos de keywords por categoría
const FILTROS: Record<string, string[]> = {
  rapida: [
    "fast food",
    "comida rapida",
    "pollo",
    "perro caliente",
    "hot dog",
    "pizza",
    "pizzeria",
    "burger",
    "hamburguesa",
    "hamburgueseria",
    "subway",
    "mcdonald",
  ],
  seafood: [
    "mariscos sincelejo",
    "pescado frito sincelejo",
    "ceviche sincelejo",
    "cazuela de mariscos",
    "mojarra frita sincelejo",
  ],
  asados: [
    "asado de res sincelejo",
    "parrilla colombiana",
    "barbecue sincelejo",
    "churrasco sincelejo",
    "costillas asadas sincelejo",
  ],
  tipica: [
    "bandeja paisa",
    "sancocho costeño",
    "comida tipica colombiana",
    "corrientazo sincelejo",
    "fritanga",
  ],
  cafe: ["cafe", "cafeteria", "coffee", "panaderia", "bakery"],
};

export async function obtenerRestaurantesCercanos(
  latitud: number,
  longitud: number,
  filtro?: string,
) {
  // Filtros simples de una sola llamada
  if (!filtro || filtro === "distancia") {
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitud},${longitud}&rankby=distance&type=restaurant&key=${GOOGLE_API_KEY}`;
    const respuesta = await fetch(url);
    const datos = await respuesta.json();
    return formatearResultados(datos.results, latitud, longitud);
  }

  if (filtro === "rating") {
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitud},${longitud}&radius=10000&type=restaurant&key=${GOOGLE_API_KEY}`;
    const respuesta = await fetch(url);
    const datos = await respuesta.json();
    const ordenados = [...datos.results].sort(
      (a, b) => (b.rating || 0) - (a.rating || 0),
    );
    return formatearResultados(ordenados, latitud, longitud);
  }

  // Filtros multi-keyword
  // Filtros multi-keyword
  const keywords = FILTROS[filtro];
  if (!keywords) return [];

  const llamadas = keywords.map((kw) =>
    fetch(
      `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitud},${longitud}&radius=10000&keyword=${encodeURIComponent(kw)}&type=restaurant&key=${GOOGLE_API_KEY}`,
    ).then((r) => r.json()),
  );

  const respuestas = await Promise.all(llamadas);

  const vistos = new Set<string>();
  const combinados: any[] = [];

  for (const datos of respuestas) {
    for (const lugar of datos.results || []) {
      if (!vistos.has(lugar.place_id)) {
        vistos.add(lugar.place_id);
        combinados.push(lugar);
      }
    }
  }
  const combinadosOrdenados = combinados.sort((a, b) => {
    const distA = calcularDistancia(
      latitud,
      longitud,
      a.geometry.location.lat,
      a.geometry.location.lng,
    );
    const distB = calcularDistancia(
      latitud,
      longitud,
      b.geometry.location.lat,
      b.geometry.location.lng,
    );
    return Number(distA) - Number(distB);
  });
  return formatearResultados(combinadosOrdenados, latitud, longitud);
}
// Función auxiliar para formatear
function formatearResultados(
  resultados: any[],
  latitud: number,
  longitud: number,
) {
  return resultados
    .filter(
      (lugar) =>
        lugar.photos?.[0]?.photo_reference &&
        lugar.rating &&
        lugar.rating !== 0,
    )
    .slice(0, 12)
    .map((lugar: any) => {
      const distancia = calcularDistancia(
        latitud,
        longitud,
        lugar.geometry.location.lat,
        lugar.geometry.location.lng,
      );

      return {
        id: lugar.place_id,
        nombre: lugar.name || "Restaurante",
        descripcion: traducirCategoria(lugar.types?.[0]),
        imagen: obtenerFotoGoogle(lugar.photos[0].photo_reference),
        ubicacion: lugar.vicinity || "Ubicación no disponible",
        categoria: traducirCategoria(lugar.types?.[0]),
        tipoOriginal: lugar.types?.[0] || "",
        distancia: `${distancia} km`,
        rating: lugar.rating || "N/A",
        latitud: lugar.geometry.location.lat,
        longitud: lugar.geometry.location.lng,
      };
    });
}
export async function obtenerRestaurantePorId(
  id: string,
  latitud: number,
  longitud: number,
) {
  const respuesta = await fetch(
    `https://maps.googleapis.com/maps/api/place/details/json?place_id=${id}&fields=name,formatted_address,formatted_phone_number,opening_hours,photos,rating,types,geometry,website,reviews&key=${GOOGLE_API_KEY}`,
  );

  const datos = await respuesta.json();

  const lugar = datos.result;

  if (!lugar) {
    return null;
  }

  const distancia = calcularDistancia(
    latitud,
    longitud,
    lugar.geometry.location.lat,
    lugar.geometry.location.lng,
  );

  return {
    id,

    nombre: lugar.name || "Restaurante",

    descripcion: traducirCategoria(lugar.types?.[0]),

    imagen: lugar.photos?.[0]?.photo_reference
      ? obtenerFotoGoogle(lugar.photos[0].photo_reference)
      : "https://via.placeholder.com/600x400",

    ubicacion: lugar.formatted_address || "Ubicación no disponible",

    categoria: traducirCategoria(lugar.types?.[0]),

    distancia: `${distancia} km`,

    direccion: lugar.formatted_address || "Dirección no disponible",

    horario:
      lugar.opening_hours?.weekday_text?.join("\n") || "Horario no disponible",

    rating: lugar.rating || "N/A",

    telefono: lugar.formatted_phone_number || "No disponible",

    paginaWeb: lugar.website || "No disponible",
    latitud: lugar.geometry.location.lat,
    longitud: lugar.geometry.location.lng,
  };
}
