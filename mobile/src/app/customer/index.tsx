import { api } from "@/api/client";
import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type Ticket = {
  ticket_id: number;
  description: string;
  status:
    | "pending"
    | "assigned"
    | "in_progress"
    | "waiting_for_parts"
    | "completed";
  date_created: string;
  date_completed: string | null;
};

export default function CustomerHomeScreen() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTickets = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const response = await api.get("/api/tickets");
      setTickets(response.data.tickets || []);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "failed to load tickets",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // refetch after returning to screen
  useFocusEffect(
    useCallback(() => {
      fetchTickets();
    }, []),
  );

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("auth_token");
    await SecureStore.deleteItemAsync("auth_user");
    router.replace("/login");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Repairs</Text>
        <View style={styles.row}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push("/customer/new-ticket" as any)}
          >
            <Text style={styles.buttonText}>Request Repair</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={handleLogout}>
            <Text style={styles.buttonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <FlatList
          data={tickets}
          keyExtractor={(item) => item.ticket_id.toString()}
          refreshing={refreshing}
          onRefresh={() => fetchTickets(true)}
          ListEmptyComponent={
            <Text style={styles.muted}>
              No repair requests yet. Tap '+ Request Repair' to start."
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.muted}>
                #{item.ticket_id} — {item.status}
              </Text>
              <Text style={styles.text}>{item.description}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
    padding: 20,
    paddingTop: 50,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  row: { flexDirection: "row", gap: 8 },
  title: { fontSize: 22, fontWeight: "bold", color: "#fff" },
  button: { backgroundColor: "#2563eb", padding: 10, borderRadius: 8 },
  buttonText: { color: "#fff", fontWeight: "bold" },
  card: {
    backgroundColor: "#1e293b",
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
  },
  text: { color: "#fff", fontSize: 16, marginTop: 4 },
  muted: { color: "#94a3b8", fontSize: 13 },
});
