import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import { API_URL, authenticatedHeaders } from "../laravel-api/api";
import { styles } from "./budget.styles";

type BudgetData = {
  week_start: string;
  week_end: string;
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

export default function WeeklyBudgetScreen() {
  const [data, setData] = useState<BudgetData | null>(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBudget = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const authHeaders = await authenticatedHeaders();
      const response = await fetch(`${API_URL}/budget/weekly`, {
        headers: authHeaders,
      });

      if (response.status === 401) {
        throw new Error("Your session expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error("Could not load your weekly budget.");
      }

      const result: BudgetData = await response.json();

      setData(result);
      setAmount(result.budget > 0 ? result.budget.toString() : "");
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
      Alert.alert("Invalid budget", "Enter an amount greater than zero.");
      return;
    }

    if (saving) return;

    try {
      setSaving(true);

      const authHeaders = await authenticatedHeaders();
      const response = await fetch(`${API_URL}/budget/weekly`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ amount: numericAmount }),
      });

      const result = await response.json();

      if (response.status === 401) {
        throw new Error("Your session expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(result.message || "Could not save your weekly budget.");
      }

      await loadBudget();
      Alert.alert("Success", "Your weekly budget has been saved.");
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
        <Text style={styles.loadingText}>Loading weekly budget...</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error || "No budget data available."}</Text>
        <Pressable style={styles.button} onPress={loadBudget}>
          <Text style={styles.buttonText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  const percentage = Math.min(Math.max(data.percentage_used, 0), 100);
  const statusColor =
    data.status === "exceeded"
      ? "#D98272"
      : data.status === "not_set"
        ? "#A5A58D"
        : "#83B982";

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.brand}>POCKETTRACK</Text>
        <Text style={styles.heading}>Weekly Budget</Text>
        <Text style={styles.subtitle}>Keep track of this week's spending.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>THIS WEEK'S BUDGET</Text>
        <Text style={styles.month}>
          {data.week_start} to {data.week_end}
        </Text>
        <Text style={styles.budgetAmount}>{money(data.budget)}</Text>
        <Text style={styles.mutedText}>Weekly spending limit</Text>

        <View style={styles.divider} />

        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Budget usage</Text>
          <Text style={styles.progressPercentage}>
            {data.percentage_used.toFixed(1)}%
          </Text>
        </View>

        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              { width: `${percentage}%`, backgroundColor: statusColor },
            ]}
          />
        </View>

        <View style={styles.spendingRow}>
          <View>
            <Text style={styles.mutedText}>Spent</Text>
            <Text style={[styles.amountText, { color: "#D98272" }]}>
              {money(data.spent)}
            </Text>
          </View>

          <View style={styles.spendingRight}>
            <Text style={styles.mutedText}>Remaining</Text>
            <Text style={[styles.amountText, { color: statusColor }]}>
              {money(data.remaining)}
            </Text>
          </View>
        </View>

        <View style={styles.statusBox}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {data.status === "not_set"
              ? "No budget set"
              : data.status === "exceeded"
                ? "Budget exceeded"
                : "Within budget"}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Set Weekly Budget</Text>
        <Text style={styles.mutedText}>
          Enter your spending limit for this week.
        </Text>

        <Text style={styles.inputLabel}>Budget Amount</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.currency}>₱</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder="Enter weekly budget"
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
            {saving ? "Saving..." : "Save Weekly Budget"}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>
        Your weekly budget is separate from your daily and monthly budgets.
      </Text>
    </ScrollView>
  );
}
