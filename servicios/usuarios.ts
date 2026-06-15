import AsyncStorage from "@react-native-async-storage/async-storage";
import db from "./database";

const CURRENT_USER_KEY = "@current_user";

export type User = {
  id: number;
  name: string;
  birthDate: string;
  phone: string;
  email: string;
  password: string;
};

/* =========================
   USUARIO DEMO
========================= */

export function createDefaultUser() {
  try {
    const existingUser = db.getFirstSync<User>(
      "SELECT * FROM users WHERE email = ?",
      ["intento@intento.com"],
    );

    if (!existingUser) {
      db.runSync(
        `
        INSERT INTO users
        (name, birthDate, phone, email, password)
        VALUES (?, ?, ?, ?, ?)
        `,
        [
          "Usuario Demo",
          "2000-01-01",
          "3000000000",
          "intento@intento.com",
          "123",
        ],
      );

      console.log("Usuario demo creado");
    }
  } catch (error) {
    console.log("Error creando usuario demo:", error);
  }
}

/* =========================
   REGISTRO
========================= */

export async function registerUser(
  name: string,
  birthDate: string,
  phone: string,
  email: string,
  password: string,
): Promise<boolean> {
  try {
    const existingUser = db.getFirstSync<User>(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );

    if (existingUser) {
      return false;
    }

    db.runSync(
      `
      INSERT INTO users
      (name, birthDate, phone, email, password)
      VALUES (?, ?, ?, ?, ?)
      `,
      [name, birthDate, phone, email, password],
    );

    return true;
  } catch (error) {
    console.log("Error al registrar usuario:", error);
    return false;
  }
}

/* =========================
   SESIÓN
========================= */

export async function saveCurrentUser(userId: number) {
  try {
    await AsyncStorage.setItem(CURRENT_USER_KEY, String(userId));
  } catch (error) {
    console.log("Error guardando sesión:", error);
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const userId = await AsyncStorage.getItem(CURRENT_USER_KEY);

    if (!userId) return null;

    const user = db.getFirstSync<User>(
      `
      SELECT *
      FROM users
      WHERE id = ?
      `,
      [Number(userId)],
    );

    return user ?? null;
  } catch (error) {
    console.log("Error obteniendo usuario actual:", error);
    return null;
  }
}

export async function logoutUser() {
  try {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
  } catch (error) {
    console.log("Error cerrando sesión:", error);
  }
}

/* =========================
   LOGIN
========================= */

export async function loginUser(
  email: string,
  password: string,
): Promise<User | null> {
  try {
    const user = db.getFirstSync<User>(
      `
      SELECT *
      FROM users
      WHERE email = ? AND password = ?
      `,
      [email, password],
    );

    if (user) {
      await saveCurrentUser(user.id);
    }

    return user ?? null;
  } catch (error) {
    console.log("Error al iniciar sesión:", error);
    return null;
  }
}

/* =========================
   CONSULTAS
========================= */

export function getUsers(): User[] {
  try {
    return db.getAllSync<User>("SELECT * FROM users");
  } catch (error) {
    console.log("Error al obtener usuarios:", error);
    return [];
  }
}

export function getUserById(id: number): User | null {
  try {
    const user = db.getFirstSync<User>(
      `
      SELECT *
      FROM users
      WHERE id = ?
      `,
      [id],
    );

    return user ?? null;
  } catch (error) {
    console.log("Error obteniendo usuario:", error);
    return null;
  }
}

/* =========================
   ACTUALIZAR PERFIL
========================= */

export function updateUser(
  id: number,
  name: string,
  phone: string,
  email: string,
) {
  try {
    db.runSync(
      `
      UPDATE users
      SET
        name = ?,
        phone = ?,
        email = ?
      WHERE id = ?
      `,
      [name, phone, email, id],
    );

    return true;
  } catch (error) {
    console.log("Error actualizando usuario:", error);
    return false;
  }
}

/* =========================
   ELIMINAR
========================= */

export function deleteUser(id: number): boolean {
  try {
    db.runSync(
      `
      DELETE FROM users
      WHERE id = ?
      `,
      [id],
    );

    return true;
  } catch (error) {
    console.log("Error al eliminar usuario:", error);
    return false;
  }
}

// ── FOTO DE PERFIL ─────────────────────────────────
export function updateUserPhoto(id: number, photo: string): boolean {
  try {
    db.runSync(`UPDATE users SET photo = ? WHERE id = ?`, [photo, id]);
    return true;
  } catch (error) {
    console.log("Error actualizando foto:", error);
    return false;
  }
}

// ── TIPO DE SANGRE ─────────────────────────────────
export function updateBloodType(id: number, bloodType: string): boolean {
  try {
    db.runSync(`UPDATE users SET bloodType = ? WHERE id = ?`, [bloodType, id]);
    return true;
  } catch (error) {
    console.log("Error actualizando tipo de sangre:", error);
    return false;
  }
}

// ── CONTACTOS DE EMERGENCIA ────────────────────────
export interface EmergencyContact {
  id: string;
  userId: number;
  name: string;
  relation: string;
  phone: string;
}

export function getEmergencyContacts(userId: number): EmergencyContact[] {
  try {
    return db.getAllSync<EmergencyContact>(
      `SELECT * FROM emergency_contacts WHERE userId = ?`,
      [userId],
    );
  } catch (error) {
    console.log("Error obteniendo contactos:", error);
    return [];
  }
}

export function addEmergencyContact(
  userId: number,
  name: string,
  relation: string,
  phone: string,
): boolean {
  try {
    db.runSync(
      `INSERT INTO emergency_contacts (id, userId, name, relation, phone)
       VALUES (?, ?, ?, ?, ?)`,
      [Date.now().toString(), userId, name, relation, phone],
    );
    return true;
  } catch (error) {
    console.log("Error añadiendo contacto:", error);
    return false;
  }
}

export function removeEmergencyContact(id: string): boolean {
  try {
    db.runSync(`DELETE FROM emergency_contacts WHERE id = ?`, [id]);
    return true;
  } catch (error) {
    console.log("Error eliminando contacto:", error);
    return false;
  }
}
