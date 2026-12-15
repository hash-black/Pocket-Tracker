import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { API_URL, authenticatedHeaders } from "../laravel-api/api";
import { styles } from "./index.styles";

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

type Transaction = {
  id: number;
  type: "income" | "expense" | "saving";
  amount: string | number;
  category: string | null;
  note: string | null;
  transaction_date: string;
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
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>(
    [],
  );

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

          const [
            summaryResponse,
            monthlyResponse,
            categoryResponse,
            budgetResponse,
            transactionsResponse,
          ] = await Promise.all([
            fetch(`${API_URL}/summary`, { headers: authHeaders }),
            fetch(`${API_URL}/monthly-summary`, { headers: authHeaders }),
            fetch(`${API_URL}/category-breakdown`, { headers: authHeaders }),
            fetch(`${API_URL}/budget`, { headers: authHeaders }),
            fetch(`${API_URL}/transactions`, { headers: authHeaders }),
          ]);

          if (!summaryResponse.ok) {
            throw new Error("Could not load your financial summary.");
          }
          if (!monthlyResponse.ok) {
            throw new Error("Could not load your monthly overview.");
          }
          if (!categoryResponse.ok) {
            throw new Error("Could not load your expense categories.");
          }
          if (!budgetResponse.ok) {
            throw new Error("Could not load your monthly budget.");
          }
          if (!transactionsResponse.ok) {
            throw new Error("Could not load recent transactions.");
          }

          const summaryData: Summary = await summaryResponse.json();
          const monthlyData: MonthlySummary = await monthlyResponse.json();
          const categoryData: CategoryBreakdown = await categoryResponse.json();
          const budgetResult: BudgetData = await budgetResponse.json();
          const transactionData: Transaction[] =
            await transactionsResponse.json();

          if (active) {
            setSummary(summaryData);
            setMonthlySummary(monthlyData);
            setCategoryBreakdown(categoryData);
            setBudgetData(budgetResult);
            setRecentTransactions(transactionData.slice(0, 5));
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
        <ActivityIndicator color="#83B982" size="large" />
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
        <Pressable
          style={styles.retryButton}
          onPress={() => router.replace("/")}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </Pressable>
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
          <Text style={styles.greeting}>Your finances, simplified.</Text>
        </View>

        <Pressable
          style={styles.profileButton}
          onPress={() => router.push("/profile")}
          accessibilityRole="button"
          accessibilityLabel="Open profile"
        >
          <Text style={styles.profileIcon}>👤</Text>
        </Pressable>
      </View>

      {/* Available Balance */}
      <View style={styles.balanceCard}>
        <View style={styles.balanceTopRow}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceCurrency}>PHP (₱)</Text>
        </View>

        <Text style={styles.balanceAmount}>{money(summary.balance)}</Text>

        <View style={styles.balanceDivider} />

        <View style={styles.balanceStats}>
          <View style={styles.balanceStat}>
            <Text style={styles.statLabel}>Income</Text>
            <Text style={styles.income}>{money(summary.income)}</Text>
          </View>

          <View style={styles.balanceStat}>
            <Text style={styles.statLabel}>Expenses</Text>
            <Text style={styles.expense}>{money(summary.expense)}</Text>
          </View>

          <View style={styles.balanceStat}>
            <Text style={styles.statLabel}>Savings</Text>
            <Text style={styles.saving}>{money(summary.saving)}</Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <View style={styles.quickActions}>
          <Pressable
            style={styles.primaryAction}
            onPress={() => router.push("/add-expense")}
          >
            <Text style={styles.primaryActionIcon}>＋</Text>
            <Text style={styles.primaryActionText}>Add Transaction</Text>
          </Pressable>

          <Pressable
            style={styles.secondaryAction}
            onPress={() => router.push("/history")}
          >
            <Text style={styles.secondaryActionIcon}>↗</Text>
            <Text style={styles.secondaryActionText}>History</Text>
          </Pressable>
        </View>
      </View>

      {/* Monthly Overview */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.sectionTitle}>Monthly Overview</Text>
            <Text style={styles.mutedLabel}>
              Your current month at a glance
            </Text>
          </View>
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

        <View style={styles.cardDivider} />

        <View style={styles.monthRow}>
          <Text style={styles.totalLabel}>Monthly Balance</Text>
          <Text style={styles.totalAmount}>{money(current.balance)}</Text>
        </View>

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
          <View>
            <Text style={styles.sectionTitle}>Monthly Budget</Text>
            <Text style={styles.mutedLabel}>
              {budgetData.month} {budgetData.year}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: budgetColor + "20" },
            ]}
          >
            <Text style={[styles.statusText, { color: budgetColor }]}>
              {budgetData.status === "not_set"
                ? "Not set"
                : budgetData.status === "exceeded"
                  ? "Exceeded"
                  : "On track"}
            </Text>
          </View>
        </View>

        {budgetData.status === "not_set" ? (
          <View style={styles.budgetEmpty}>
            <Text style={styles.budgetEmptyText}>
              Set a monthly budget to start tracking your spending.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.budgetAmount}>{money(budgetData.budget)}</Text>
            <Text style={styles.mutedLabel}>Your monthly spending limit</Text>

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
              <Text style={styles.expense}>
                {money(budgetData.spent)} spent
              </Text>
            </View>

            <View style={styles.budgetRemaining}>
              <Text style={styles.rowLabel}>Remaining budget</Text>
              <Text style={[styles.remainingAmount, { color: budgetColor }]}>
                {money(budgetData.remaining)}
              </Text>
            </View>
          </>
        )}

        <Pressable
          style={styles.outlineButton}
          onPress={() => router.push("/budget")}
        >
          <Text style={styles.outlineButtonText}>
            {budgetData.status === "not_set"
              ? "Set Monthly Budget"
              : "Manage Budget"}
          </Text>
        </Pressable>
      </View>

      {/* Expense Categories */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.sectionTitle}>Expense Categories</Text>
            <Text style={styles.mutedLabel}>Where your money goes</Text>
          </View>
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

      {/* Recent Transactions */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <Text style={styles.mutedLabel}>Your latest activity</Text>
          </View>

          <Pressable onPress={() => router.push("/history")}>
            <Text style={styles.seeAll}>See all →</Text>
          </Pressable>
        </View>

        {recentTransactions.length === 0 ? (
          <Text style={styles.emptyText}>
            No transactions yet. Add your first transaction!
          </Text>
        ) : (
          recentTransactions.map((item) => {
            const color =
              item.type === "income"
                ? "#83B982"
                : item.type === "expense"
                  ? "#D98272"
                  : "#79A9D6";

            const sign =
              item.type === "income"
                ? "+"
                : item.type === "expense"
                  ? "-"
                  : "→";

            return (
              <View key={item.id} style={styles.recentRow}>
                <View style={styles.recentDetails}>
                  <Text style={styles.categoryName}>
                    {item.category || item.type}
                  </Text>
                  <Text style={styles.recentMeta}>
                    {item.transaction_date?.slice(0, 10)}
                    {item.note ? ` · ${item.note}` : ""}
                  </Text>
                </View>

                <Text style={[styles.recentAmount, { color }]}>
                  {sign}
                  {money(Number(item.amount))}
                </Text>
              </View>
            );
          })
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          POCKETTRACK · Your money, your control.
        </Text>
      </View>
    </ScrollView>
  );
}
