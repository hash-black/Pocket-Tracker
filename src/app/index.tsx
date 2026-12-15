import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { API_URL, authenticatedHeaders } from "../laravel-api/api";

type MonthlyTotals = {
  income: number;
  expense: number;
  saving: number;
  balance: number;
};

type Summary = MonthlyTotals;

type MonthlySummary = {
  current_month_label: string;
  previous_month_label: string;
  current_month: MonthlyTotals;
  previous_month: MonthlyTotals;
};

type Category = {
  category: string;
  amount: number;
};

type CategoryBreakdown = {
  month: string;
  total_expense: number;
  categories: Category[];
};

type BudgetData = {
  month: string;
  year: number;
  budget: number;
  spent: number;
  remaining: number;
  percentage_used: number;
  status: "not_set" | "within_budget" | "exceeded";
};

const money = (amount: number) =>
  `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function Index() {
  const router = useRouter();

  const [summary, setSummary] = useState<Summary | null>(null);
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary | null>(
    null,
  );
  const [categoryBreakdown, setCategoryBreakdown] =
    useState<CategoryBreakdown | null>(null);
  const [budgetData, setBudgetData] = useState<BudgetData | null>(null);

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

          if (!token) {
            window.location.href = "http://localhost:8000/login";
            return;
          }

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

          const summaryResponse = await fetch(`${API_URL}/summary`, {
            headers: authHeaders,
          });

          if (!summaryResponse.ok) {
            throw new Error("Could not load your financial summary.");
          }

          const summaryData: Summary = await summaryResponse.json();

          const monthlyResponse = await fetch(`${API_URL}/monthly-summary`, {
            headers: authHeaders,
          });

          if (!monthlyResponse.ok) {
            throw new Error("Could not load your monthly overview.");
          }

          const monthlyData: MonthlySummary = await monthlyResponse.json();

          const categoryResponse = await fetch(
            `${API_URL}/category-breakdown`,
            { headers: authHeaders },
          );

          if (!categoryResponse.ok) {
            throw new Error("Could not load your expense categories.");
          }

          const categoryData: CategoryBreakdown = await categoryResponse.json();

          const budgetResponse = await fetch(`${API_URL}/budget`, {
            headers: authHeaders,
          });

          if (!budgetResponse.ok) {
            throw new Error("Could not load your monthly budget.");
          }

          const budgetResult: BudgetData = await budgetResponse.json();

          if (active) {
            setSummary(summaryData);
            setMonthlySummary(monthlyData);
            setCategoryBreakdown(categoryData);
            setBudgetData(budgetResult);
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
      <View style={styles.center}>
        <Text style={styles.loadingText}>
          Loading your PocketTrack dashboard...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (!summary || !monthlySummary || !categoryBreakdown || !budgetData) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>No financial summary available.</Text>
      </View>
    );
  }

  const current = monthlySummary.current_month;
  const previous = monthlySummary.previous_month;

  const highestCategory = Math.max(
    ...categoryBreakdown.categories.map((item) => item.amount),
    0,
  );

  const budgetProgress = Math.min(Math.max(budgetData.percentage_used, 0), 100);

  const budgetColor = budgetData.status === "exceeded" ? "#D98272" : "#83B982";

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>POCKETTRACK</Text>
          <Text style={styles.greeting}>Your finances</Text>
        </View>

        <View style={styles.headerIcon}>
          <Text style={styles.headerIconText}>₱</Text>
        </View>
      </View>

      {/* Overall Balance */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Available Balance</Text>

        <Text style={styles.balanceAmount}>{money(summary.balance)}</Text>

        <View style={styles.divider} />

        <View style={styles.overallRow}>
          <View style={styles.overallItem}>
            <Text style={styles.overallLabel}>Income</Text>
            <Text style={[styles.overallAmount, styles.income]}>
              {money(summary.income)}
            </Text>
          </View>

          <View style={styles.overallItem}>
            <Text style={styles.overallLabel}>Expenses</Text>
            <Text style={[styles.overallAmount, styles.expense]}>
              {money(summary.expense)}
            </Text>
          </View>

          <View style={styles.overallItem}>
            <Text style={styles.overallLabel}>Savings</Text>
            <Text style={[styles.overallAmount, styles.saving]}>
              {money(summary.saving)}
            </Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Pressable
          style={styles.actionButton}
          onPress={() => router.push("/add-expense")}
        >
          <Text style={styles.actionPlus}>＋</Text>
          <Text style={styles.actionText}>Add Transaction</Text>
        </Pressable>

        <Pressable
          style={styles.actionButtonSecondary}
          onPress={() => router.push("/history")}
        >
          <Text style={styles.actionHistory}>↗</Text>
          <Text style={styles.actionText}>History</Text>
        </Pressable>
      </View>

      {/* Monthly Overview */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.sectionTitle}>Monthly Overview</Text>
          <Text style={styles.monthTag}>
            {monthlySummary.current_month_label}
          </Text>
        </View>

        <View style={styles.monthRow}>
          <Text style={styles.rowLabel}>Income</Text>
          <Text style={styles.income}>+{money(current.income)}</Text>
        </View>

        <View style={styles.monthRow}>
          <Text style={styles.rowLabel}>Expenses</Text>
          <Text style={styles.expense}>-{money(current.expense)}</Text>
        </View>

        <View style={styles.monthRow}>
          <Text style={styles.rowLabel}>Savings</Text>
          <Text style={styles.saving}>{money(current.saving)}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.monthRow}>
          <Text style={styles.totalLabel}>Monthly Balance</Text>
          <Text style={styles.totalAmount}>{money(current.balance)}</Text>
        </View>

        {/* Previous Month */}
        <View style={styles.previousCard}>
          <Text style={styles.previousTitle}>
            Previous Month · {monthlySummary.previous_month_label}
          </Text>

          <View style={styles.monthRow}>
            <Text style={styles.rowLabel}>Income</Text>
            <Text style={styles.income}>{money(previous.income)}</Text>
          </View>

          <View style={styles.monthRow}>
            <Text style={styles.rowLabel}>Expenses</Text>
            <Text style={styles.expense}>{money(previous.expense)}</Text>
          </View>

          <View style={styles.monthRow}>
            <Text style={styles.rowLabel}>Savings</Text>
            <Text style={styles.saving}>{money(previous.saving)}</Text>
          </View>

          <View style={styles.monthRow}>
            <Text style={styles.totalLabel}>Balance</Text>
            <Text style={styles.totalAmount}>{money(previous.balance)}</Text>
          </View>
        </View>
      </View>

      {/* Budget Overview */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.sectionTitle}>Monthly Budget</Text>
          <Text style={styles.monthTag}>
            {budgetData.month} {budgetData.year}
          </Text>
        </View>

        <Text style={styles.budgetAmount}>{money(budgetData.budget)}</Text>
        <Text style={styles.mutedLabel}>Total monthly budget</Text>

        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${budgetProgress}%`,
                backgroundColor: budgetColor,
              },
            ]}
          />
        </View>

        <View style={styles.monthRow}>
          <Text style={styles.rowLabel}>
            {budgetData.percentage_used.toFixed(1)}% used
          </Text>
          <Text style={styles.expense}>{money(budgetData.spent)} spent</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.monthRow}>
          <Text style={styles.rowLabel}>Remaining budget</Text>
          <Text style={{ color: budgetColor, fontWeight: "700" }}>
            {money(budgetData.remaining)}
          </Text>
        </View>

        <Text style={[styles.budgetStatus, { color: budgetColor }]}>
          {budgetData.status === "not_set"
            ? "No budget set"
            : budgetData.status === "exceeded"
              ? "Budget exceeded"
              : "Within budget"}
        </Text>

        <Pressable
          style={styles.outlineButton}
          onPress={() => router.push("/budget")}
        >
          <Text style={styles.outlineButtonText}>Manage Budget</Text>
        </Pressable>
      </View>

      {/* Expense Categories */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.sectionTitle}>Expense Categories</Text>
          <Text style={styles.monthTag}>{categoryBreakdown.month}</Text>
        </View>

        <Text style={styles.budgetAmount}>
          {money(categoryBreakdown.total_expense)}
        </Text>
        <Text style={styles.mutedLabel}>Total expenses this month</Text>

        {categoryBreakdown.categories.length === 0 ? (
          <Text style={styles.emptyText}>
            No expenses recorded this month yet.
          </Text>
        ) : (
          categoryBreakdown.categories.map((item) => {
            const percentage =
              highestCategory > 0 ? (item.amount / highestCategory) * 100 : 0;

            return (
              <View key={item.category} style={styles.categoryItem}>
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryName}>{item.category}</Text>
                  <Text style={styles.categoryAmount}>
                    {money(item.amount)}
                  </Text>
                </View>

                <View style={styles.categoryBar}>
                  <View
                    style={[
                      styles.categoryBarFill,
                      { width: `${percentage}%` },
                    ]}
                  />
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Bottom History Button */}
      <Pressable
        style={styles.historyButton}
        onPress={() => router.push("/history")}
      >
        <Text style={styles.historyButtonText}>View All Transactions →</Text>
      </Pressable>

      <View style={{ height: 25 }} />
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
    paddingBottom: 40,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  center: {
    flex: 1,
    backgroundColor: "#151613",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    color: "#E9E7D4",
    fontSize: 15,
  },
  error: {
    color: "#D98272",
    textAlign: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  brand: {
    color: "#A5A58D",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 3,
  },
  greeting: {
    color: "#F0EFD8",
    fontSize: 27,
    fontWeight: "700",
    marginTop: 5,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 25,
    backgroundColor: "#292A25",
    justifyContent: "center",
    alignItems: "center",
  },
  headerIconText: {
    color: "#E6E5C8",
    fontSize: 22,
    fontWeight: "700",
  },
  balanceCard: {
    backgroundColor: "#252621",
    padding: 24,
    borderRadius: 30,
  },
  balanceLabel: {
    color: "#C3C1AA",
    textAlign: "center",
    fontSize: 14,
  },
  balanceAmount: {
    color: "#F1EED7",
    textAlign: "center",
    fontSize: 34,
    fontWeight: "700",
    marginTop: 7,
    marginBottom: 22,
  },
  divider: {
    height: 1,
    backgroundColor: "#3A3B34",
    marginVertical: 16,
  },
  overallRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  overallItem: {
    flex: 1,
  },
  overallLabel: {
    color: "#B8B6A2",
    fontSize: 12,
    marginBottom: 7,
  },
  overallAmount: {
    fontSize: 13,
    fontWeight: "700",
  },
  income: {
    color: "#83B982",
    fontWeight: "700",
  },
  expense: {
    color: "#D98272",
    fontWeight: "700",
  },
  saving: {
    color: "#79A9D6",
    fontWeight: "700",
  },
  quickActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#6f6f49",
    borderRadius: 15,
    padding: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
  },
  actionButtonSecondary: {
    flex: 1,
    backgroundColor: "#292A25",
    borderRadius: 15,
    padding: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
  },
  actionPlus: {
    color: "#202119",
    fontSize: 19,
    fontWeight: "700",
  },
  actionHistory: {
    color: "#E6E5C8",
    fontSize: 19,
  },
  actionText: {
    color: "#E9E7D4",
    fontSize: 12,
    fontWeight: "700",
  },
  card: {
    backgroundColor: "#252621",
    borderRadius: 24,
    padding: 20,
    marginTop: 22,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    color: "#F0EFD8",
    fontSize: 18,
    fontWeight: "700",
  },
  monthTag: {
    color: "#A5A58D",
    fontSize: 11,
  },
  monthRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 9,
    gap: 8,
  },
  rowLabel: {
    color: "#B8B6A2",
    fontSize: 13,
  },
  totalLabel: {
    color: "#E9E7D4",
    fontSize: 14,
    fontWeight: "700",
  },
  totalAmount: {
    color: "#F0EFD8",
    fontSize: 15,
    fontWeight: "700",
  },
  previousCard: {
    backgroundColor: "#1D1E1A",
    padding: 15,
    borderRadius: 15,
    marginTop: 20,
  },
  previousTitle: {
    color: "#C3C1AA",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
  },
  budgetAmount: {
    color: "#F1EED7",
    fontSize: 28,
    fontWeight: "700",
  },
  mutedLabel: {
    color: "#858579",
    fontSize: 12,
    marginTop: 4,
    marginBottom: 15,
  },
  progressBackground: {
    height: 10,
    backgroundColor: "#414239",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 10,
  },
  progressFill: {
    height: "100%",
    borderRadius: 10,
  },
  budgetStatus: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 12,
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: "#777866",
    borderRadius: 12,
    padding: 13,
    alignItems: "center",
    marginTop: 18,
  },
  outlineButtonText: {
    color: "#E6E5C8",
    fontSize: 13,
    fontWeight: "700",
  },
  emptyText: {
    color: "#858579",
    fontSize: 13,
    marginTop: 12,
  },
  categoryItem: {
    marginTop: 19,
  },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 9,
  },
  categoryName: {
    color: "#E9E7D4",
    fontSize: 13,
    fontWeight: "600",
  },
  categoryAmount: {
    color: "#D98272",
    fontSize: 13,
    fontWeight: "700",
  },
  categoryBar: {
    height: 8,
    backgroundColor: "#414239",
    borderRadius: 10,
    overflow: "hidden",
  },
  categoryBarFill: {
    height: "100%",
    backgroundColor: "#D98272",
    borderRadius: 10,
  },
  historyButton: {
    backgroundColor: "#292A25",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 22,
    borderWidth: 1,
    borderColor: "#414239",
  },
  historyButtonText: {
    color: "#E6E5C8",
    fontSize: 14,
    fontWeight: "700",
  },
});
