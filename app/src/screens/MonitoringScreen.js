import { useCallback, useState, useLayoutEffect } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useMqttSensor } from "../hooks/useMqttSensor.js";
import { Api } from "../services/api.js";
import { DataTable } from "../components/DataTable.js";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext.js";

export function MonitoringScreen() {
  const {
    temperature,
    timestamp,
    connectionState,
    error: mqttError,
  } = useMqttSensor();
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [apiError, setApiError] = useState(null);

  // --- State Pagination Baru ---
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  // -----------------------------

  const { user } = useAuth();
  const navigation = useNavigation();

  const fetchReadings = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      // Kirim parameter page ke API
      const response = await Api.getSensorReadings(`?page=${page}&limit=10`);

      // Backend sekarang mengembalikan objek { data: [], meta: {} }
      setReadings(response.data ?? []);
      setTotalPages(response.meta?.totalPages || 1);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]); // Fetch ulang saat page berubah

  useFocusEffect(
    useCallback(() => {
      fetchReadings();
    }, [fetchReadings])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // Reset ke halaman 1 saat refresh tarik
      setPage(1);
      await fetchReadings();
    } finally {
      setRefreshing(false);
    }
  }, [fetchReadings]);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {!user && (
          <View style={styles.guestBanner}>
            <Text style={styles.guestText}>Anda dalam mode Tamu.</Text>
            <TouchableOpacity
              style={styles.loginBtnInline}
              onPress={() => navigation.replace("Login")}
            >
              <Text style={styles.loginBtnText}>Masuk Sekarang</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.title}>Realtime Temperature</Text>
          <View style={styles.valueRow}>
            <Text style={styles.temperatureText}>
              {typeof temperature === "number"
                ? `${temperature.toFixed(2)}°C`
                : "--"}
            </Text>
          </View>
          <Text style={styles.metaText}>MQTT status: {connectionState}</Text>
          {timestamp && (
            <Text style={styles.metaText}>
              Last update: {new Date(timestamp).toLocaleString()}
            </Text>
          )}
          {mqttError && (
            <Text style={styles.errorText}>MQTT error: {mqttError}</Text>
          )}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Riwayat Pemicu (Page {page})</Text>
          {loading && <ActivityIndicator size="small" color="#2563eb" />}
        </View>
        {apiError && (
          <Text style={styles.errorText}>Gagal memuat: {apiError}</Text>
        )}

        <DataTable
          columns={[
            {
              key: "recorded_at",
              title: "Waktu",
              render: (value) =>
                value ? new Date(value).toLocaleString() : "--",
            },
            {
              key: "temperature",
              title: "Suhu (°C)",
              render: (value) =>
                typeof value === "number"
                  ? `${Number(value).toFixed(2)}`
                  : "--",
            },
            {
              key: "threshold_value",
              title: "Batas",
              render: (value) =>
                typeof value === "number"
                  ? `${Number(value).toFixed(2)}`
                  : "--",
            },
          ]}
          data={readings}
          keyExtractor={(item) => item.id}
        />

        {/* --- Kontrol Pagination --- */}
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[styles.pageBtn, page <= 1 && styles.disabledBtn]}
            disabled={page <= 1}
            onPress={() => setPage((p) => Math.max(1, p - 1))}
          >
            <Text style={styles.btnText}>Sebelumnya</Text>
          </TouchableOpacity>

          <Text style={styles.pageInfo}>
            Hal {page} / {totalPages}
          </Text>

          <TouchableOpacity
            style={[styles.pageBtn, page >= totalPages && styles.disabledBtn]}
            disabled={page >= totalPages}
            onPress={() => setPage((p) => p + 1)}
          >
            <Text style={styles.btnText}>Berikutnya</Text>
          </TouchableOpacity>
        </View>
        {/* -------------------------- */}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fb", padding: 16 },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: { fontSize: 18, fontWeight: "600", marginBottom: 12 },
  valueRow: { flexDirection: "row", alignItems: "flex-end" },
  temperatureText: { fontSize: 48, fontWeight: "700", color: "#ff7a59" },
  metaText: { marginTop: 8, color: "#555" },
  errorText: { marginTop: 8, color: "#c82333" },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: "600" },

  guestBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#e0f2fe",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#bae6fd",
  },
  guestText: { color: "#0369a1", fontWeight: "500" },
  loginBtnInline: {
    backgroundColor: "#0284c7",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  loginBtnText: { color: "#fff", fontWeight: "bold", fontSize: 12 },

  // Style Pagination
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 30,
    paddingHorizontal: 5,
  },
  pageBtn: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  disabledBtn: { opacity: 0.5, backgroundColor: "#f5f5f5" },
  btnText: { color: "#333", fontWeight: "600", fontSize: 14 },
  pageInfo: { color: "#555", fontWeight: "500" },
});
