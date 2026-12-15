import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { API_URL, authenticatedHeaders } from "../laravel-api/api";
import { styles } from "./history.styles";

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
