import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { API_URL, headers } from "../laravel-api/api";

type TxType = "income" | "expense" | "saving";

type Transaction = {
  id: number;
  type: TxType;
  amount: string; // Laravel sends decimals as strings, e.g. "250.00"
  category: string | null;
  note: string | null;
  transaction_date: string;
};

const FILTERS: (TxType | "all")[] = ["all", "income", "expense", "saving"];

const COLORS: Record<TxType, string> = {
  income: "#16a34a",
  expense: "#dc2626",
  saving: "#2563eb",
};

const SIGNS: Record<TxType, string> = {
  income: "+",
  expense: "-",
  saving: "→",
};

export default function History() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<TxType | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      const query = filter === "all" ? "" : `?type=${filter}`;
      setLoading(true);

      fetch(`${API_URL}/transactions${query}`, { headers })
        .then((res) => res.json())
        .then((data) => {
          setItems(data);
          setError(null);
        })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, [filter]),
  );

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
          >
            <Text style={filter === f && styles.filterTextActive}>{f}</Text>
          </Pressable>
        ))}
      </View>

      {error ? (
        <Text style={styles.error}>Could not reach the API: {error}</Text>
      ) : loading ? (
        <Text style={styles.empty}>Loading...</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          ListEmptyComponent={
            <Text style={styles.empty}>No transactions yet.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.category}>
                  {item.category ?? item.type}
                </Text>
                <Text style={styles.meta}>
                  {item.transaction_date.slice(0, 10)}
                  {item.note ? `  ·  ${item.note}` : ""}
                </Text>
              </View>
              <Text style={[styles.amount, { color: COLORS[item.type] }]}>
                {SIGNS[item.type]} ₱{Number(item.amount).toFixed(2)}
              </Text>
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
    padding: 16,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  filterRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  filterBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  filterBtnActive: { backgroundColor: "#111", borderColor: "#111" },
  filterTextActive: { color: "white" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  category: { fontSize: 16, fontWeight: "600" },
  meta: { color: "gray", marginTop: 2 },
  amount: { fontSize: 16, fontWeight: "bold" },
  empty: { textAlign: "center", color: "gray", marginTop: 40 },
  error: { color: "red", marginTop: 20 },
});
