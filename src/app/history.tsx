import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { API_URL, authenticatedHeaders } from "../laravel-api/api";

type TxType = "income" | "expense" | "saving";

type Transaction = {
  id: number;
  type: TxType;
  amount: string;
  category: string | null;
  note: string | null;
  transaction_date: string;
};

const FILTERS: (TxType | "all")[] = ["all", "income", "expense", "saving"];

const COLORS: Record<TxType, string> = {
  income: "#83B982",
  expense: "#D98272",
  saving: "#79A9D6",
};

const SIGNS: Record<TxType, string> = {
  income: "+",
  expense: "-",
  saving: "→",
};

function getIcon(type: TxType) {
  switch (type) {
    case "income":
      return "↓";
    case "expense":
      return "↗";
    case "saving":
      return "⇄";
  }
}

function formatDate(date: string) {
  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function History() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<TxType | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadTransactions() {
        try {
          setLoading(true);
          setError(null);

          const authHeaders = await authenticatedHeaders();
          const query = filter === "all" ? "" : `?type=${filter}`;

          const response = await fetch(`${API_URL}/transactions${query}`, {
            headers: authHeaders,
          });

          if (response.status === 401) {
            await AsyncStorage.multiRemove(["auth_token", "auth_user"]);

            window.location.href = "http://localhost:8000/login";
            return;
          }

          if (!response.ok) {
            throw new Error("Unable to load transactions.");
          }

          const data: Transaction[] = await response.json();

          if (active) {
            setItems(data);
          }
        } catch (e) {
          if (active) {
            setError(
              e instanceof Error ? e.message : "Could not reach the API.",
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadTransactions();

      return () => {
        active = false;
      };
    }, [filter]),
  );

  const income = items
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const expenses = items
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  const savings = items
    .filter((item) => item.type === "saving")
    .reduce((total, item) => total + Number(item.amount), 0);

  const balance = income - expenses - savings;

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.topBar}>
              <View>
                <Text style={styles.smallTitle}>POCKETTRACK</Text>
                <Text style={styles.heading}>History</Text>
              </View>

              <View style={styles.topIcon}>
                <Text style={styles.topIconText}>↻</Text>
              </View>
            </View>

            <View style={styles.summaryCard}>
              <Text style={styles.balanceLabel}>Transaction Balance</Text>

              <Text style={styles.balanceAmount}>
                ₱
                {balance.toLocaleString("en-PH", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>

              <View style={styles.summaryDivider} />

              <View style={styles.summaryRow}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Income</Text>
                  <Text
                    style={[styles.summaryAmount, { color: COLORS.income }]}
                  >
                    ₱
                    {income.toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </Text>
                </View>

                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Expense</Text>
                  <Text
                    style={[styles.summaryAmount, { color: COLORS.expense }]}
                  >
                    ₱
                    {expenses.toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </Text>
                </View>

                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Savings</Text>
                  <Text
                    style={[styles.summaryAmount, { color: COLORS.saving }]}
                  >
                    ₱
                    {savings.toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Transactions</Text>
              <Text style={styles.transactionCount}>
                {items.length} records
              </Text>
            </View>

            <View style={styles.filterRow}>
              {FILTERS.map((f) => {
                const active = filter === f;

                return (
                  <Pressable
                    key={f}
                    onPress={() => setFilter(f)}
                    style={[styles.filterBtn, active && styles.filterBtnActive]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        active && styles.filterTextActive,
                      ]}
                    >
                      {f === "all"
                        ? "All"
                        : f.charAt(0).toUpperCase() + f.slice(1)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            {loading
              ? "Loading transactions..."
              : error
                ? ""
                : "No transactions found."}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.transactionRow}>
            <View
              style={[
                styles.transactionIcon,
                { borderColor: COLORS[item.type] + "55" },
              ]}
            >
              <Text
                style={[
                  styles.transactionIconText,
                  { color: COLORS[item.type] },
                ]}
              >
                {getIcon(item.type)}
              </Text>
            </View>

            <View style={styles.transactionDetails}>
              <Text style={styles.category}>{item.category || item.type}</Text>

              <Text style={styles.meta}>
                {formatDate(item.transaction_date)}
                {item.note ? `  ·  ${item.note}` : ""}
              </Text>

              <Text style={styles.typeLabel}>{item.type.toUpperCase()}</Text>
            </View>

            <Text style={[styles.amount, { color: COLORS[item.type] }]}>
              {SIGNS[item.type]}₱
              {Number(item.amount).toLocaleString("en-PH", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Text>
          </View>
        )}
        ListFooterComponent={<View style={{ height: 30 }} />}
      />

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#151613",
  },
  listContent: {
    padding: 18,
    paddingBottom: 30,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  smallTitle: {
    color: "#A5A58D",
    fontSize: 10,
    letterSpacing: 3,
    fontWeight: "700",
  },
  heading: {
    color: "#F0EFD8",
    fontSize: 28,
    fontWeight: "700",
    marginTop: 4,
  },
  topIcon: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#292A25",
    justifyContent: "center",
    alignItems: "center",
  },
  topIconText: {
    color: "#E6E5C8",
    fontSize: 25,
  },
  summaryCard: {
    backgroundColor: "#252621",
    borderRadius: 30,
    padding: 23,
    marginBottom: 30,
  },
  balanceLabel: {
    color: "#C3C1AA",
    fontSize: 14,
    textAlign: "center",
  },
  balanceAmount: {
    color: "#F1EED7",
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 22,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: "#3A3B34",
    marginBottom: 18,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  summaryItem: {
    flex: 1,
  },
  summaryLabel: {
    color: "#B8B6A2",
    fontSize: 12,
    marginBottom: 6,
  },
  summaryAmount: {
    fontSize: 14,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    color: "#F0EFD8",
    fontSize: 20,
    fontWeight: "700",
  },
  transactionCount: {
    color: "#858579",
    fontSize: 12,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  filterBtn: {
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: "#252621",
    borderWidth: 1,
    borderColor: "#383930",
  },
  filterBtnActive: {
    backgroundColor: "#DAD9B6",
    borderColor: "#DAD9B6",
  },
  filterText: {
    color: "#B8B7A5",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  filterTextActive: {
    color: "#202119",
  },
  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#292A25",
    gap: 13,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 25,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1D1E1A",
  },
  transactionIconText: {
    fontSize: 23,
    fontWeight: "600",
  },
  transactionDetails: {
    flex: 1,
  },
  category: {
    color: "#E9E7D4",
    fontSize: 15,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  meta: {
    color: "#858579",
    fontSize: 11,
    marginTop: 5,
  },
  typeLabel: {
    color: "#77786D",
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 5,
  },
  amount: {
    fontSize: 14,
    fontWeight: "700",
  },
  empty: {
    textAlign: "center",
    color: "#858579",
    marginTop: 35,
    fontSize: 14,
  },
  error: {
    color: "#E58B80",
    textAlign: "center",
    padding: 12,
  },
});
