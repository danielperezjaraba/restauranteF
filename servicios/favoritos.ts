import AsyncStorage from "@react-native-async-storage/async-storage";
import db from "./database";

const CURRENT_USER_KEY = "@current_user";

const getUserId = async (): Promise<number | null> => {
  try {
    const id = await AsyncStorage.getItem(CURRENT_USER_KEY);
    return id ? Number(id) : null;
  } catch {
    return null;
  }
};

export const obtenerFavoritos = async () => {
  try {
    const userId = await getUserId();

    if (!userId) return [];

    const resultado = db.getAllSync(
      `SELECT * FROM favoritos WHERE userId = ?`,
      [userId],
    );

    return resultado;
  } catch (error) {
    console.log("Error obtenerFavoritos:", error);
    return [];
  }
};
export const esFavorito = async (id: string): Promise<boolean> => {
  try {
    const userId = await getUserId();
    if (!userId) return false;

    const result = db.getFirstSync(
      `SELECT id FROM favoritos WHERE id = ? AND userId = ?`,
      [id, userId],
    );
    return !!result;
  } catch (error) {
    console.log("Error esFavorito:", error);
    return false;
  }
};

export const agregarFavorito = async (restaurante: any) => {
  try {
    const userId = await getUserId();

    if (!userId) return;

    const existe = db.getFirstSync(
      `SELECT id FROM favoritos WHERE id = ? AND userId = ?`,
      [String(restaurante.id), userId],
    );

    if (!existe) {
      db.runSync(
        `INSERT INTO favoritos
          (id, userId, nombre, imagen, rating, categoria, distancia, descripcion, latitud, longitud)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          String(restaurante.id),
          userId,
          restaurante.nombre ?? null,
          restaurante.imagen ?? null,
          restaurante.rating ?? null,
          restaurante.categoria ?? null,
          restaurante.distancia ?? null,
          restaurante.descripcion ?? null,
          restaurante.latitud ?? null,
          restaurante.longitud ?? null,
        ],
      );
    }
  } catch (error) {
    console.log("Error agregarFavorito:", error);
  }
};

export const eliminarFavorito = async (id: string) => {
  try {
    const userId = await getUserId();
    if (!userId) return;

    db.runSync(`DELETE FROM favoritos WHERE id = ? AND userId = ?`, [
      id,
      userId,
    ]);
  } catch (error) {
    console.log("Error eliminarFavorito:", error);
  }
};

export const toggleFavorito = async (restaurante: any): Promise<boolean> => {
  try {
    const userId = await getUserId();
    if (!userId) return false;

    const existe = db.getFirstSync(
      `SELECT id FROM favoritos WHERE id = ? AND userId = ?`,
      [String(restaurante.id), userId],
    );

    if (existe) {
      await eliminarFavorito(String(restaurante.id));
      return false;
    }

    await agregarFavorito(restaurante);
    return true;
  } catch (error) {
    console.log("Error toggleFavorito:", error);
    return false;
  }
};
