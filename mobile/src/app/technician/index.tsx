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
  device_name?: string | null;
  description: string;
  status: "pending" | "assigned" | "in_progress" | "completed" | "cancelled";
  date_created: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_phone: string | null;
};

type AvailableTicket = {
  ticket_id: number;
  device_name?: string | null;
  description: string;
  date_created: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_city: string | null;
};

const STATUS_OPTIONS: {
  value: TechnicianTicket["status"];
  label: string;
}[] = [
  { value: "pending", label: "Pending" },
  { value: "assigned", label: "Assigned" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const truncateText = (text: string, maxLength = 50) => {
  if (!text) return "";
  return text.length > maxLength
    ? `${text.slice(0, maxLength).trim()}...`
    : text;
};

export default function TechnicianHomeScreen() {
  const [tab, setTab] = useState<"my" | "available">("my");
  const [myTickets, setMyTickets] = useState<TechnicianTicket[]>([]);
  const [availableTickets, setAvailableTickets] = useState<AvailableTicket[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [openMenuTicketId, setOpenMenuTicketId] = useState<number | null>(null);
  const [pendingStatus, setPendingStatus] = useState<
    Record<number, TechnicianTicket["status"]>
  >({});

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
      setPendingStatus((prev) => {
        const updated = { ...prev };
        delete updated[ticketId];
        return updated;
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
          onPress={() => {
            setTab("my");
            setOpenMenuTicketId(null);
            fetchTickets();
          }}
        >
          <Text style={styles.tabText}>My Jobs ({myTickets.length})</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === "available" && styles.activeTab]}
          onPress={() => {
            setTab("available");
            setOpenMenuTicketId(null);
            fetchTickets();
          }}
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
          renderItem={({ item }) => {
            const selectedStatus = pendingStatus[item.ticket_id] ?? item.status;
            const hasUnconfirmedChange = selectedStatus !== item.status;

            return (
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.card}
                onPress={() => {
                  // Placeholder for navigating to ticket/[id] later
                  console.log("Open ticket:", item.ticket_id);
                }}
              >
                <Text style={styles.cardHeader}>
                  #{item.ticket_id} — {item.device_name || "Device"}
                </Text>
                <Text style={styles.text} numberOfLines={2}>
                  {truncateText(item.description, 50)}
                </Text>

                <View style={styles.dropdownWrapper}>
                  <View style={styles.statusActionRow}>
                    <TouchableOpacity
                      style={[styles.dropdownTrigger, { flex: 1 }]}
                      onPress={() =>
                        setOpenMenuTicketId(
                          openMenuTicketId === item.ticket_id
                            ? null
                            : item.ticket_id,
                        )
                      }
                    >
                      <Text style={styles.buttonText}>
                        Status:{" "}
                        {STATUS_OPTIONS.find((s) => s.value === selectedStatus)
                          ?.label ?? selectedStatus}
                      </Text>
                      <Text style={styles.buttonText}>
                        {openMenuTicketId === item.ticket_id ? "▲" : "▼"}
                      </Text>
                    </TouchableOpacity>

                    {hasUnconfirmedChange && (
                      <TouchableOpacity
                        style={styles.confirmBtn}
                        onPress={() =>
                          handleStatusUpdate(item.ticket_id, selectedStatus)
                        }
                      >
                        <Text style={styles.buttonText}>Potrdi</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {openMenuTicketId === item.ticket_id && (
                    <View style={styles.dropdownMenu}>
                      {STATUS_OPTIONS.map((option) => {
                        const isSelected = selectedStatus === option.value;
                        return (
                          <TouchableOpacity
                            key={option.value}
                            style={[
                              styles.dropdownOption,
                              isSelected && styles.dropdownOptionSelected,
                            ]}
                            onPress={() => {
                              setOpenMenuTicketId(null);
                              setPendingStatus((prev) => ({
                                ...prev,
                                [item.ticket_id]: option.value,
                              }));
                            }}
                          >
                            <Text
                              style={[
                                styles.dropdownOptionText,
                                isSelected && styles.dropdownOptionTextSelected,
                              ]}
                            >
                              {option.label} {isSelected ? "✓" : ""}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          }}
        />
      ) : (
        <FlatList
          data={availableTickets}
          keyExtractor={(item) => item.ticket_id.toString()}
          ListEmptyComponent={
            <Text style={styles.muted}>No available requests.</Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.card}
              onPress={() => {
                // Placeholder for navigating to ticket/[id] later
                console.log("Open available ticket:", item.ticket_id);
              }}
            >
              <Text style={styles.cardHeader}>
                #{item.ticket_id} — {item.device_name || "Device"}
              </Text>
              <Text style={styles.text} numberOfLines={2}>
                {truncateText(item.description, 50)}
              </Text>

              <TouchableOpacity
                style={[
                  styles.button,
                  { marginTop: 10, alignSelf: "flex-start" },
                ]}
                onPress={() => handleClaim(item.ticket_id)}
              >
                <Text style={styles.buttonText}>Claim Repair</Text>
              </TouchableOpacity>
            </TouchableOpacity>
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
  cardHeader: {
    color: "#93c5fd",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
  },
  text: { color: "#fff", fontSize: 16, marginVertical: 4 },
  muted: { color: "#94a3b8", fontSize: 13 },
  button: { backgroundColor: "#2563eb", padding: 10, borderRadius: 8 },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 13 },
  dropdownWrapper: { marginTop: 10 },
  statusActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dropdownTrigger: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#2563eb",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  confirmBtn: {
    backgroundColor: "#16a34a",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  dropdownMenu: {
    marginTop: 4,
    backgroundColor: "#0f172a",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#334155",
    overflow: "hidden",
  },
  dropdownOption: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1e293b",
  },
  dropdownOptionSelected: {
    backgroundColor: "#1d4ed8",
  },
  dropdownOptionText: {
    color: "#e2e8f0",
    fontSize: 14,
  },
  dropdownOptionTextSelected: {
    color: "#fff",
    fontWeight: "bold",
  },
});
