import {
  addEmergencyContact,
  getCurrentUser,
  getEmergencyContacts,
  logoutUser,
  removeEmergencyContact,
  updateBloodType,
  updateUserPhoto,
} from "@/servicios/usuarios";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";
import {
  AlertTriangle,
  Ambulance,
  Camera,
  ChevronRight,
  Edit,
  Flame,
  Heart,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Settings,
  Shield,
  Truck,
  UserPlus,
  X,
} from "lucide-react-native";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PRIMARY = "#FF6F26";

export default function ProfileScreen() {
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [userName, setUserName] = useState("Cargando...");
  const [userPhone, setUserPhone] = useState("-");
  const [userEmail, setUserEmail] = useState("-");
  const [userBloodType, setUserBloodType] = useState("O+");
  const [userLocation, setUserLocation] = useState("Sincelejo, Sucre");
  const [emergencyContacts, setEmergencyContacts] = useState<any[]>([]);
  const [showBloodModal, setShowBloodModal] = useState(false);
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [newContactName, setNewContactName] = useState("");
  const [newContactRelation, setNewContactRelation] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");

  const [showImageViewer, setShowImageViewer] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  // ── CARGA DE DATOS ──────────────────────────────────────────
  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        const user = await getCurrentUser();
        if (user) {
          setCurrentUserId(user.id);
          setUserName(user.name);
          setUserPhone(user.phone);
          setUserEmail(user.email);
          setUserBloodType((user as any).bloodType ?? "O+");
          setProfileImage((user as any).photo ?? null);
          setEmergencyContacts(getEmergencyContacts(user.id));
        }
      };
      cargar();
    }, []),
  );

  // ── IMAGEN ──────────────────────────────────────────────────
  const pickImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Necesitamos acceso a la galería.");
        return;
      }
      setIsLoadingImage(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        setProfileImage(uri);
        if (currentUserId) updateUserPhoto(currentUserId, uri);
      }
    } catch (error) {
      console.error("Error pickImage:", error);
      Alert.alert("Error", "No se pudo abrir la galería.");
    } finally {
      setIsLoadingImage(false);
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Necesitamos acceso a la cámara.");
        return;
      }
      setIsLoadingImage(true);
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        setProfileImage(uri);
        if (currentUserId) updateUserPhoto(currentUserId, uri);
      }
    } catch (error) {
      console.error("Error takePhoto:", error);
      Alert.alert(
        "Error",
        "No se pudo abrir la cámara. Verifica los permisos.",
      );
    } finally {
      setIsLoadingImage(false);
    }
  };

  const handleChangePhoto = () => {
    Alert.alert("Foto de perfil", "Selecciona una opción", [
      { text: "Tomar foto", onPress: takePhoto },
      { text: "Elegir de galería", onPress: pickImage },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  const handleViewPhoto = () => {
    if (profileImage) {
      setShowImageViewer(true);
    } else {
      Alert.alert("Sin foto", "Aún no has agregado una foto de perfil.");
    }
  };

  // ── EMERGENCIA ──────────────────────────────────────────────
  const callService = (phone: string) => {
    setShowEmergencyModal(false);
    Linking.openURL(`tel:${phone}`);
  };

  // ── CONTACTOS ───────────────────────────────────────────────
  const addContact = () => {
    if (
      !newContactName.trim() ||
      !newContactRelation.trim() ||
      !newContactPhone.trim()
    ) {
      Alert.alert("Campos incompletos", "Completa todos los campos.");
      return;
    }
    if (!currentUserId) return;

    addEmergencyContact(
      currentUserId,
      newContactName.trim(),
      newContactRelation.trim(),
      newContactPhone.trim(),
    );
    setEmergencyContacts(getEmergencyContacts(currentUserId));

    setNewContactName("");
    setNewContactRelation("");
    setNewContactPhone("");
    setShowAddContactModal(false);
  };

  const removeContact = (id: string) => {
    removeEmergencyContact(id);
    setEmergencyContacts((prev) => prev.filter((c) => c.id !== id));
  };

  // ── SESIÓN ──────────────────────────────────────────────────
  const handleLogout = () => {
    Alert.alert("Cerrar sesión", "¿Estás seguro?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Salir",
        style: "destructive",
        onPress: async () => {
          await logoutUser();
          router.replace("/");
        },
      },
    ]);
  };

  const handleSettings = () => {
    Alert.alert("Ajustes", "Próximamente");
  };

  const handleEditName = () => {
    Alert.prompt("Editar nombre", "Ingresa tu nombre completo", (text) => {
      if (text && text.trim()) setUserName(text.trim());
    });
  };

  // ── TIPO DE SANGRE ──────────────────────────────────────────
  const handleEditBloodType = () => {
    setShowBloodModal(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* MODAL TIPO DE SANGRE */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showBloodModal}
        onRequestClose={() => setShowBloodModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Tipo de sangre</Text>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 10,
                justifyContent: "center",
                width: "100%",
              }}
            >
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((t) => (
                <TouchableOpacity
                  key={t}
                  style={{
                    width: "22%",
                    paddingVertical: 14,
                    borderRadius: 12,
                    alignItems: "center",
                    backgroundColor: userBloodType === t ? PRIMARY : "#F3F4F6",
                  }}
                  onPress={() => {
                    setUserBloodType(t);
                    if (currentUserId) updateBloodType(currentUserId, t);
                    setShowBloodModal(false);
                  }}
                >
                  <Text
                    style={{
                      fontWeight: "bold",
                      fontSize: 16,
                      color: userBloodType === t ? "white" : "#374151",
                    }}
                  >
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={[styles.cancelBtn, { marginTop: 5 }]}
              onPress={() => setShowBloodModal(false)}
            >
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* CABECERA */}
        <View style={styles.cover}>
          <TouchableOpacity style={styles.settingsBtn} onPress={handleSettings}>
            <Settings color="white" size={20} />
          </TouchableOpacity>
        </View>

        {/* TARJETA DE PERFIL */}
        <View style={styles.profileCard}>
          <View style={styles.avatarRow}>
            <TouchableOpacity onPress={handleViewPhoto} style={styles.avatar}>
              {profileImage ? (
                <Image
                  source={{ uri: profileImage }}
                  style={styles.avatarImage}
                />
              ) : (
                <Text style={styles.avatarText}>
                  {userName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase()}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cameraIconWrapper}
              onPress={handleChangePhoto}
            >
              {isLoadingImage ? (
                <ActivityIndicator size="small" color={PRIMARY} />
              ) : (
                <Camera color={PRIMARY} size={18} />
              )}
            </TouchableOpacity>

            <View style={styles.basicInfo}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
              >
                <Text style={styles.userName}>{userName}</Text>
                <TouchableOpacity onPress={handleEditName}>
                  <Edit color="#6C757D" size={14} />
                </TouchableOpacity>
              </View>
              <View style={styles.locRow}>
                <MapPin color="#6C757D" size={14} />
                <Text style={styles.locText}>{userLocation}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* BOTÓN DE EMERGENCIA */}
        <TouchableOpacity
          style={styles.emergencyBtn}
          onPress={() => setShowEmergencyModal(true)}
          activeOpacity={0.8}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 15 }}>
            <AlertTriangle color="white" size={32} />
            <View>
              <Text style={styles.emTitle}>Botón de Emergencia</Text>
              <Text style={styles.emSub}>Ayuda inmediata 24/7</Text>
            </View>
          </View>
          <ChevronRight color="white" size={20} />
        </TouchableOpacity>

        {/* INFORMACIÓN PERSONAL */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Información Personal</Text>

          <View style={styles.infoRow}>
            <Phone color={PRIMARY} size={20} />
            <View>
              <Text style={styles.infoLabel}>Teléfono</Text>
              <Text style={styles.infoVal}>{userPhone}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Mail color={PRIMARY} size={20} />
            <View>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoVal}>{userEmail}</Text>
            </View>
          </View>

          {/* TIPO DE SANGRE — editable */}
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Heart color={PRIMARY} size={20} />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Tipo de Sangre</Text>
              <Text
                style={[styles.infoVal, { color: PRIMARY, fontWeight: "bold" }]}
              >
                {userBloodType}
              </Text>
            </View>
            <TouchableOpacity onPress={handleEditBloodType}>
              <Edit color="#6C757D" size={16} />
            </TouchableOpacity>
          </View>
        </View>

        {/* CONTACTOS DE EMERGENCIA */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Contactos de Emergencia</Text>
            <TouchableOpacity onPress={() => setShowAddContactModal(true)}>
              <UserPlus color={PRIMARY} size={20} />
            </TouchableOpacity>
          </View>

          {emergencyContacts.map((contact) => (
            <View key={contact.id} style={styles.contactItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactRel}>{contact.relation}</Text>
              </View>
              <View
                style={{ flexDirection: "row", gap: 10, alignItems: "center" }}
              >
                <TouchableOpacity
                  style={styles.callBtn}
                  onPress={() => Linking.openURL(`tel:${contact.phone}`)}
                >
                  <Text style={styles.callBtnText}>Llamar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => removeContact(contact.id)}>
                  <X color="#6C757D" size={18} />
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {emergencyContacts.length === 0 && (
            <Text style={{ color: "#999", textAlign: "center", marginTop: 10 }}>
              No hay contactos de emergencia.
            </Text>
          )}
        </View>

        {/* CERRAR SESIÓN */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut color={PRIMARY} size={20} />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>

        {/* MODAL DE EMERGENCIA */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showEmergencyModal}
          onRequestClose={() => setShowEmergencyModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>¿Qué ayuda necesitas?</Text>
              <View style={styles.emergencyGrid}>
                <TouchableOpacity
                  style={[styles.emCard, { backgroundColor: "#EF4444" }]}
                  onPress={() => callService("123")}
                >
                  <Ambulance color="white" size={24} />
                  <Text style={styles.emCardText}>Médico</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.emCard, { backgroundColor: "#3B82F6" }]}
                  onPress={() => callService("112")}
                >
                  <Shield color="white" size={24} />
                  <Text style={styles.emCardText}>Policía</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.emCard, { backgroundColor: "#F97316" }]}
                  onPress={() => callService("119")}
                >
                  <Flame color="white" size={24} />
                  <Text style={styles.emCardText}>Bomberos</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.emCard, { backgroundColor: "#CA8A04" }]}
                  onPress={() => callService("767")}
                >
                  <Truck color="white" size={24} />
                  <Text style={styles.emCardText}>Grúa</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowEmergencyModal(false)}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* MODAL AGREGAR CONTACTO */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showAddContactModal}
          onRequestClose={() => setShowAddContactModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>Nuevo Contacto</Text>
              <TextInput
                style={styles.input}
                placeholder="Nombre completo"
                placeholderTextColor="#999"
                value={newContactName}
                onChangeText={setNewContactName}
              />
              <TextInput
                style={styles.input}
                placeholder="Parentesco"
                placeholderTextColor="#999"
                value={newContactRelation}
                onChangeText={setNewContactRelation}
              />
              <TextInput
                style={styles.input}
                placeholder="Teléfono (con código)"
                placeholderTextColor="#999"
                value={newContactPhone}
                onChangeText={setNewContactPhone}
                keyboardType="phone-pad"
              />
              <View style={{ flexDirection: "row", gap: 10, marginTop: 15 }}>
                <TouchableOpacity
                  style={[styles.cancelBtn, { flex: 1 }]}
                  onPress={() => setShowAddContactModal(false)}
                >
                  <Text style={styles.cancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveBtn, { flex: 1 }]}
                  onPress={addContact}
                >
                  <Text style={styles.saveBtnText}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* MODAL VISOR DE IMAGEN */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={showImageViewer}
          onRequestClose={() => setShowImageViewer(false)}
        >
          <TouchableOpacity
            style={styles.imageViewerOverlay}
            activeOpacity={1}
            onPress={() => setShowImageViewer(false)}
          >
            <View style={styles.imageViewerContainer}>
              <Image
                source={{ uri: profileImage! }}
                style={styles.fullImage}
                resizeMode="contain"
              />
              <TouchableOpacity
                style={styles.closeImageViewer}
                onPress={() => setShowImageViewer(false)}
              >
                <X color="white" size={24} />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  cover: {
    height: 120,
    backgroundColor: PRIMARY,
    padding: 20,
    alignItems: "flex-end",
  },
  settingsBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 8,
    borderRadius: 20,
  },
  profileCard: {
    backgroundColor: "white",
    marginHorizontal: 20,
    marginTop: -50,
    borderRadius: 20,
    padding: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginBottom: 10,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  avatarImage: { width: 80, height: 80, borderRadius: 40 },
  avatarText: { color: "white", fontSize: 24, fontWeight: "bold" },
  cameraIconWrapper: {
    position: "absolute",
    bottom: 0,
    left: 65,
    backgroundColor: "white",
    padding: 6,
    borderRadius: 15,
    elevation: 5,
    borderWidth: 1,
    borderColor: "#EEE",
  },
  basicInfo: { flex: 1, justifyContent: "center" },
  userName: { fontSize: 18, fontWeight: "bold", color: "#1D1D1D" },
  locRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginVertical: 4,
  },
  locText: { color: "#6C757D", fontSize: 13 },
  emergencyBtn: {
    backgroundColor: PRIMARY,
    margin: 20,
    padding: 20,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  emTitle: { color: "white", fontSize: 18, fontWeight: "bold" },
  emSub: { color: "white", opacity: 0.9, fontSize: 13 },
  section: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: "white",
    padding: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#1D1D1D" },
  infoRow: {
    flexDirection: "row",
    gap: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    alignItems: "center",
  },
  infoLabel: { fontSize: 11, color: "#6C757D" },
  infoVal: { fontSize: 14, color: "#1D1D1D", fontWeight: "500" },
  contactItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  contactName: { fontWeight: "bold", fontSize: 15, color: "#1D1D1D" },
  contactRel: { fontSize: 12, color: "#6C757D" },
  callBtn: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  callBtnText: { color: "white", fontWeight: "bold", fontSize: 12 },
  logoutBtn: {
    margin: 20,
    padding: 15,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: PRIMARY,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  logoutText: { color: PRIMARY, fontWeight: "bold" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    alignItems: "center",
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#DDD",
    borderRadius: 2,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#1D1D1D",
  },
  emergencyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    width: "100%",
  },
  emCard: {
    width: "48%",
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 10,
  },
  emCardText: { color: "white", fontWeight: "bold", marginTop: 10 },
  cancelBtn: { padding: 15, alignItems: "center", marginTop: 10 },
  cancelText: { color: "#666", fontWeight: "bold" },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 15,
    color: "#1D1D1D",
    marginBottom: 12,
  },
  saveBtn: {
    backgroundColor: PRIMARY,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  saveBtnText: { color: "white", fontWeight: "bold", fontSize: 16 },
  imageViewerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  imageViewerContainer: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: { width: "100%", height: "80%" },
  closeImageViewer: {
    position: "absolute",
    top: 40,
    right: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 10,
    borderRadius: 30,
  },
});
