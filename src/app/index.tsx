import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { API_URL, authenticatedHeaders } from "../laravel-api/api";

type Summary = {
  income: number;
  expense: number;
  saving: number;
  balance: number;
};

export default function Index() {
  const router = useRouter();

  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadDashboard() {
        try {
          setLoading(true);
          setError(null);

          const token = await AsyncStorage.getItem("auth_token");

          // No token: return to Laravel login.
          if (!token) {
            window.location.href = "http://localhost:8000/login";
            return;
          }

          // Check whether the Laravel token is valid.
          const authHeaders = await authenticatedHeaders();

          const userResponse = await fetch(`${API_URL}/auth/user`, {
            headers: authHeaders,
          });

          if (userResponse.status === 401) {
            await AsyncStorage.multiRemove(["auth_token", "auth_user"]);

            window.location.href = "http://localhost:8000/login";
            return;
          }

          if (!userResponse.ok) {
            throw new Error("Unable to verify your Laravel account.");
          }

          // Load the PocketTrack financial summary.
          const summaryResponse = await fetch(`${API_URL}/summary`, {
            headers: authHeaders,
          });

          if (!summaryResponse.ok) {
            throw new Error(
              "Could not load your financial summary. Check the Laravel summary API.",
            );
          }

          const data: Summary = await summaryResponse.json();

          if (active) {
            setSummary(data);
          }
        } catch (e) {
          if (active) {
            setError(e instanceof Error ? e.message : "Something went wrong.");
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadDashboard();

      return () => {
        active = false;
      };
    }, []),
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Checking your account...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (!summary) {
    return (
      <View style={styles.container}>
        <Text>No financial summary available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.balance}>₱{summary.balance.toFixed(2)}</Text>

      <Text style={styles.label}>Available balance</Text>

      <View style={styles.row}>
        <Text>Income: ₱{summary.income.toFixed(2)}</Text>
        <Text>Expenses: ₱{summary.expense.toFixed(2)}</Text>
        <Text>Saved: ₱{summary.saving.toFixed(2)}</Text>
      </View>

      <Pressable
        style={styles.addBtn}
        onPress={() => router.push("/add-expense")}
      >
        <Text style={styles.addText}>+ Add transaction</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  balance: {
    fontSize: 48,
    fontWeight: "bold",
  },
  label: {
    color: "gray",
    marginBottom: 24,
  },
  row: {
    gap: 6,
    alignItems: "center",
  },
  error: {
    color: "red",
    textAlign: "center",
  },
  addBtn: {
    backgroundColor: "#111",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 32,
  },
  addText: {
    color: "white",
    fontWeight: "bold",
  },
});
