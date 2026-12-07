import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { API_URL, headers } from "../laravel-api/api";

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

  useFocusEffect(
    useCallback(() => {
      fetch(`${API_URL}/summary`, { headers })
        .then((res) => res.json())
        .then((data) => {
          setSummary(data);
          setError(null);
        })
        .catch((e) => setError(e.message));
    }, []),
  );

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Could not reach the API: {error}</Text>
      </View>
    );
  }

  if (!summary) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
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

      {/* <Pressable style={styles.addBtn} onPress={() => router.push("/add")}>
        <Text style={styles.addText}>+ Add transaction</Text>
      </Pressable> */}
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
  balance: { fontSize: 48, fontWeight: "bold" },
  label: { color: "gray", marginBottom: 24 },
  row: { gap: 6, alignItems: "center" },
  error: { color: "red" },
  addBtn: {
    backgroundColor: "#111",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 32,
  },
  addText: { color: "white", fontWeight: "bold" },
});
