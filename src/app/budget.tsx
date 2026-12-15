import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { API_URL, authenticatedHeaders } from "../laravel-api/api";

type BudgetData = {
  month: string;
  year: number;
  budget: number;
  spent: number;
  remaining: number;
  percentage_used: number;
  status: "not_set" | "within_budget" | "exceeded";
};

const money = (value: number) =>
  `₱${value.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function BudgetScreen() {
  const [budgetData, setBudgetData] = useState<BudgetData | null>(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBudget = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const authHeaders = await authenticatedHeaders();

      const response = await fetch(`${API_URL}/budget`, {
        headers: authHeaders,
      });

      if (response.status === 401) {
        throw new Error("Your session expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error("Could not load your budget.");
      }

      const data: BudgetData = await response.json();

      setBudgetData(data);
      setAmount(data.budget > 0 ? data.budget.toString() : "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBudget();
    }, [loadBudget]),
  );

  async function saveBudget() {
    const numericAmount = Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      Alert.alert(
        "Invalid budget",
        "Please enter an amount greater than zero.",
      );
      return;
    }

    if (saving) return;

    try {
      setSaving(true);

      const authHeaders = await authenticatedHeaders();

      const response = await fetch(`${API_URL}/budget`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ amount: numericAmount }),
      });

      const data = await response.json();

      if (response.status === 401) {
        throw new Error("Your session expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not save your budget.");
      }

      await loadBudget();

      Alert.alert("Success", "Your monthly budget has been saved.");
    } catch (e) {
      Alert.alert(
        "Error",
        e instanceof Error ? e.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#83B982" />
        <Text style={styles.loadingText}>Loading your budget...</Text>
      </View>
    );
  }

  if (error || !budgetData) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error || "No budget data available."}</Text>

        <Pressable style={styles.button} onPress={loadBudget}>
          <Text style={styles.buttonText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  const percentage = Math.min(Math.max(budgetData.percentage_used, 0), 100);

  const statusColor =
    budgetData.status === "exceeded"
      ? "#D98272"
      : budgetData.status === "not_set"
        ? "#A5A58D"
        : "#83B982";

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.brand}>POCKETTRACK</Text>
        <Text style={styles.heading}>Budget Management</Text>
        <Text style={styles.subtitle}>
          Plan your spending and stay on track.
        </Text>
      </View>

      {/* Budget Summary */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>MONTHLY BUDGET</Text>

        <Text style={styles.month}>
          {budgetData.month} {budgetData.year}
        </Text>

        <Text style={styles.budgetAmount}>{money(budgetData.budget)}</Text>

        <Text style={styles.mutedText}>Total spending limit</Text>

        <View style={styles.divider} />

        {/* Progress */}
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Budget usage</Text>
          <Text style={styles.progressPercentage}>
            {budgetData.percentage_used.toFixed(1)}%
          </Text>
        </View>

        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${percentage}%`,
                backgroundColor: statusColor,
              },
            ]}
          />
        </View>

        <View style={styles.spendingRow}>
          <View>
            <Text style={styles.mutedText}>Spent</Text>
            <Text style={[styles.amountText, { color: "#D98272" }]}>
              {money(budgetData.spent)}
            </Text>
          </View>

          <View style={styles.spendingRight}>
            <Text style={styles.mutedText}>Remaining</Text>
            <Text style={[styles.amountText, { color: statusColor }]}>
              {money(budgetData.remaining)}
            </Text>
          </View>
        </View>

        <View style={styles.statusBox}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />

          <Text style={[styles.statusText, { color: statusColor }]}>
            {budgetData.status === "not_set"
              ? "No budget set"
              : budgetData.status === "exceeded"
                ? "Budget exceeded"
                : "Within budget"}
          </Text>
        </View>
      </View>

      {/* Set Budget */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Set Monthly Budget</Text>

        <Text style={styles.mutedText}>
          Enter your spending limit for this month.
        </Text>

        <Text style={styles.inputLabel}>Budget Amount</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.currency}>₱</Text>

          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder="Enter budget amount"
            placeholderTextColor="#77786D"
            keyboardType="decimal-pad"
          />
        </View>

        <Pressable
          style={[styles.button, saving && styles.disabledButton]}
          onPress={saveBudget}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving ? "Saving..." : "Save Monthly Budget"}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>
        Manage your monthly spending responsibly with PocketTrack.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#151613",
  },
  container: {
    padding: 20,
    paddingTop: 28,
    paddingBottom: 45,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  center: {
    flex: 1,
    backgroundColor: "#151613",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 12,
  },
  loadingText: {
    color: "#E9E7D4",
  },
  error: {
    color: "#D98272",
    textAlign: "center",
  },
  header: {
    marginBottom: 25,
  },
  brand: {
    color: "#A5A58D",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 3,
  },
  heading: {
    color: "#F0EFD8",
    fontSize: 26,
    fontWeight: "700",
    marginTop: 7,
  },
  subtitle: {
    color: "#858579",
    fontSize: 13,
    marginTop: 7,
  },
  card: {
    backgroundColor: "#252621",
    borderRadius: 24,
    padding: 22,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#33342D",
  },
  cardLabel: {
    color: "#A5A58D",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  month: {
    color: "#858579",
    fontSize: 13,
    marginTop: 8,
  },
  budgetAmount: {
    color: "#F1EED7",
    fontSize: 34,
    fontWeight: "700",
    marginTop: 13,
  },
  mutedText: {
    color: "#858579",
    fontSize: 12,
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: "#3A3B34",
    marginVertical: 22,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  progressTitle: {
    color: "#E9E7D4",
    fontSize: 13,
    fontWeight: "600",
  },
  progressPercentage: {
    color: "#E9E7D4",
    fontSize: 13,
    fontWeight: "700",
  },
  progressBackground: {
    height: 11,
    backgroundColor: "#414239",
    borderRadius: 20,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 20,
  },
  spendingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
  },
  spendingRight: {
    alignItems: "flex-end",
  },
  amountText: {
    fontSize: 17,
    fontWeight: "700",
    marginTop: 5,
  },
  statusBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1D1E1A",
    padding: 13,
    borderRadius: 12,
    marginTop: 22,
    gap: 9,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  sectionTitle: {
    color: "#F0EFD8",
    fontSize: 19,
    fontWeight: "700",
  },
  inputLabel: {
    color: "#E9E7D4",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 23,
    marginBottom: 10,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1D1E1A",
    borderWidth: 1,
    borderColor: "#414239",
    borderRadius: 13,
    paddingHorizontal: 15,
  },
  currency: {
    color: "#E6E5C8",
    fontSize: 21,
    fontWeight: "700",
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    color: "#F0EFD8",
    fontSize: 16,
  },
  button: {
    backgroundColor: "#DAD9B6",
    padding: 16,
    alignItems: "center",
    borderRadius: 13,
    marginTop: 20,
  },
  buttonText: {
    color: "#202119",
    fontSize: 13,
    fontWeight: "800",
  },
  disabledButton: {
    opacity: 0.5,
  },
  footer: {
    color: "#77786D",
    fontSize: 11,
    textAlign: "center",
    marginTop: 5,
  },
});
