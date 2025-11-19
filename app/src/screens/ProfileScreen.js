import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import Ionicons from "@expo/vector-icons/Ionicons";

export function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert("Konfirmasi Logout", "Apakah Anda yakin ingin keluar?", [
      { text: "Batal", style: "cancel" },
      { text: "Keluar", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#f8f9fb" }}
      edges={["top"]}
    >
      <View style={styles.container}>
        {/* Header Profil */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={40} color="#fff" />
          </View>
          <Text style={styles.emailText}>{user?.email}</Text>
          <Text style={styles.roleText}>
            User ID: {user?.id?.slice(0, 8)}...
          </Text>
        </View>

        {/* Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informasi Akun</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Status</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Aktif</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Login Terakhir</Text>
            <Text style={styles.value}>
              {user?.last_sign_in_at
                ? new Date(user.last_sign_in_at).toLocaleString()
                : "-"}
            </Text>
          </View>
        </View>

        {/* Tombol Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons
            name="log-out-outline"
            size={20}
            color="#fff"
            style={{ marginRight: 8 }}
          />
          <Text style={styles.logoutText}>Keluar Aplikasi</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: {
    alignItems: "center",
    marginBottom: 30,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  emailText: { fontSize: 18, fontWeight: "bold", color: "#1f2937" },
  roleText: { fontSize: 14, color: "#6b7280", marginTop: 4 },

  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 10,
    marginLeft: 4,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  label: { color: "#4b5563", fontSize: 15 },
  value: { color: "#1f2937", fontWeight: "500" },
  badge: {
    backgroundColor: "#dcfce7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: { color: "#166534", fontSize: 12, fontWeight: "bold" },

  logoutButton: {
    flexDirection: "row",
    backgroundColor: "#ef4444",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: "auto", // Dorong ke bawah
  },
  logoutText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
