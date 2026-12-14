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

type TechnicianTicket = {
  ticket_id: number;
  description: string;
  status: "assigned" | "in_progress" | "waiting_for_parts" | "completed";
  date_created: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_phone: string | null;
};

type AvailableTicket = {
  ticket_id: number;
  description: string;
  date_created: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_city: string | null;
};

export default function TechnicianHomeScreen() {
  const [tab, setTab] = useState<"my" | "available">("my");
  const [myTickets, setMyTickets] = useState<TechnicianTicket[]>([]);
  const [availableTickets, setAvailableTickets] = useState<AvailableTicket[]>(
    [],
  );
  const [loading, setLoading] = useState(true);

  const fetchTickets = async () => {
    try {
      const [myRes, availRes] = await Promise.all([
        api.get("/api/technician/tickets"),
        api.get("/api/technician/available-tickets"),
      ]);
      setMyTickets(myRes.data.tickets || []);
      setAvailableTickets(availRes.data.tickets || []);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to load tickets",
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTickets();
    }, []),
  );
  const handleClaim = async (ticketId: number) => {
    try {
      await api.patch(`/api/technician/tickets/${ticketId}/claim`);
      Alert.alert("Claimed", `Repair #${ticketId} assigned to you.`);
      setTab("my");
      fetchTickets();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Could not claim repair",
      );
    }
  };

  const handleStatusUpdate = async (
    ticketId: number,
    nextStatus: TechnicianTicket["status"],
  ) => {
    try {
      await api.patch(`/api/technician/tickets/${ticketId}/status`, {
        status: nextStatus,
      });
      fetchTickets();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to update status",
      );
    }
  };

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("auth_token");
    await SecureStore.deleteItemAsync("auth_user");
    router.replace("/login");
  };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Technician</Text>
        <TouchableOpacity style={styles.button} onPress={handleLogout}>
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === "my" && styles.activeTab]}
          onPress={() => setTab("my")}
        >
          <Text style={styles.tabText}>My Jobs ({myTickets.length})</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === "available" && styles.activeTab]}
          onPress={() => setTab("available")}
        >
          <Text style={styles.tabText}>
            Available ({availableTickets.length})
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : tab === "my" ? (
        <FlatList
          data={myTickets}
          keyExtractor={(item) => item.ticket_id.toString()}
          ListEmptyComponent={
            <Text style={styles.muted}>No assigned jobs.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.muted}>
                #{item.ticket_id} — {item.status}
              </Text>
              <Text style={styles.text}>{item.description}</Text>
              <Text style={styles.muted}>
                Customer: {item.customer_first_name} {item.customer_last_name}
                {item.customer_phone ? ` (${item.customer_phone})` : ""}
              </Text>

              <View style={styles.actions}>
                {item.status === "assigned" && (
                  <TouchableOpacity
                    style={styles.button}
                    onPress={() =>
                      handleStatusUpdate(item.ticket_id, "in_progress")
                    }
                  >
                    <Text style={styles.buttonText}>Start Work</Text>
                  </TouchableOpacity>
                )}

                {item.status === "in_progress" && (
                  <>
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={() =>
                        handleStatusUpdate(item.ticket_id, "waiting_for_parts")
                      }
                    >
                      <Text style={styles.buttonText}>Waiting for Parts</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.button}
                      onPress={() =>
                        handleStatusUpdate(item.ticket_id, "completed")
                      }
                    >
                      <Text style={styles.buttonText}>Complete</Text>
                    </TouchableOpacity>
                  </>
                )}

                {item.status === "waiting_for_parts" && (
                  <>
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={() =>
                        handleStatusUpdate(item.ticket_id, "in_progress")
                      }
                    >
                      <Text style={styles.buttonText}>Resume Work</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.button}
                      onPress={() =>
                        handleStatusUpdate(item.ticket_id, "completed")
                      }
                    >
                      <Text style={styles.buttonText}>Complete</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          )}
        />
      ) : (
        <FlatList
          data={availableTickets}
          keyExtractor={(item) => item.ticket_id.toString()}
          ListEmptyComponent={
            <Text style={styles.muted}>No available requests.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.muted}>
                #{item.ticket_id} — {item.customer_first_name}{" "}
                {item.customer_last_name}
                {item.customer_city ? ` (${item.customer_city})` : ""}
              </Text>
              <Text style={styles.text}>{item.description}</Text>

              <TouchableOpacity
                style={[
                  styles.button,
                  { marginTop: 10, alignSelf: "flex-start" },
                ]}
                onPress={() => handleClaim(item.ticket_id)}
              >
                <Text style={styles.buttonText}>Claim Repair</Text>
              </TouchableOpacity>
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
    marginBottom: 16,
  },
  title: { fontSize: 22, fontWeight: "bold", color: "#fff" },
  tabs: { flexDirection: "row", gap: 8, marginBottom: 16 },
  tab: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#1e293b",
    alignItems: "center",
  },
  activeTab: { backgroundColor: "#2563eb" },
  tabText: { color: "#fff", fontWeight: "bold" },
  card: {
    backgroundColor: "#1e293b",
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
  },
  text: { color: "#fff", fontSize: 16, marginVertical: 4 },
  muted: { color: "#94a3b8", fontSize: 13 },
  actions: { flexDirection: "row", gap: 8, marginTop: 10 },
  button: { backgroundColor: "#2563eb", padding: 10, borderRadius: 8 },
  secondaryBtn: { backgroundColor: "#475569", padding: 10, borderRadius: 8 },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 13 },
});
