import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { API_URL, authenticatedHeaders } from "../laravel-api/api";

type TxType = "income" | "expense" | "saving";

const TYPE_COLORS: Record<TxType, string> = {
  income: "#83B982",
  expense: "#D98272",
  saving: "#79A9D6",
};

function todayLocal() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${d.getFullYear()}-${m}-${day}`;
}

export default function AddTransaction() {
  const router = useRouter();

  const [type, setType] = useState<TxType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayLocal());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    setError(null);

    const numericAmount = Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      setError("Please enter a valid amount greater than zero.");
      return;
    }

    if (!date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      setError("Please enter the date in YYYY-MM-DD format.");
      return;
    }

    if (saving) return;

    setSaving(true);

    try {
      const authHeaders = await authenticatedHeaders();

      const res = await fetch(`${API_URL}/transactions`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          type,
          amount: numericAmount.toFixed(2),
          category: category.trim() || null,
          note: note.trim() || null,
          transaction_date: date,
        }),
      });

      const data = await res.json();

      if (res.status === 401) {
        await AsyncStorage.multiRemove(["auth_token", "auth_user"]);
        window.location.href = "http://localhost:8000/login";
        return;
      }

      if (!res.ok) {
        const validationErrors = data.errors
          ? Object.values(data.errors).flat().join("\n")
          : data.message;

        setError(validationErrors || "Unable to save transaction.");
        return;
      }

      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reach the API.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.brand}>POCKETTRACK</Text>
        <Text style={styles.heading}>Add Transaction</Text>
        <Text style={styles.subtitle}>
          Record your income, expenses, and savings.
        </Text>
      </View>

      {/* Transaction Type */}
      <Text style={styles.sectionLabel}>TRANSACTION TYPE</Text>

      <View style={styles.typeRow}>
        {(["income", "expense", "saving"] as TxType[]).map((t) => {
          const active = type === t;

          return (
            <Pressable
              key={t}
              onPress={() => setType(t)}
              style={[
                styles.typeBtn,
                active && {
                  backgroundColor: TYPE_COLORS[t] + "20",
                  borderColor: TYPE_COLORS[t],
                },
              ]}
            >
              <Text
                style={[styles.typeText, active && { color: TYPE_COLORS[t] }]}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Amount */}
      <View style={styles.amountCard}>
        <Text style={styles.amountLabel}>AMOUNT</Text>

        <View style={styles.amountInputRow}>
          <Text style={styles.currency}>₱</Text>

          <TextInput
            style={styles.amountInput}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor="#77786D"
          />
        </View>
      </View>

      {/* Category */}
      <Text style={styles.label}>Category</Text>
      <TextInput
        style={styles.input}
        value={category}
        onChangeText={setCategory}
        placeholder="....."
        placeholderTextColor="#77786D"
      />

      {/* Note */}
      <Text style={styles.label}>Note (optional)</Text>
      <TextInput
        style={[styles.input, styles.noteInput]}
        value={note}
        onChangeText={setNote}
        placeholder="Add a description"
        placeholderTextColor="#77786D"
        multiline
      />

      {/* Date */}
      <Text style={styles.label}>Date</Text>
      <TextInput
        style={styles.input}
        value={date}
        onChangeText={setDate}
        placeholder="YYYY-MM-DD"
        placeholderTextColor="#77786D"
      />

      {/* Error */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.error}>{error}</Text>
        </View>
      )}

      {/* Save Button */}
      <Pressable
        style={[
          styles.saveBtn,
          { backgroundColor: TYPE_COLORS[type] },
          saving && styles.saveBtnDisabled,
        ]}
        onPress={save}
        disabled={saving}
      >
        <Text style={styles.saveText}>
          {saving ? "Saving..." : "Save Transaction"}
        </Text>
      </Pressable>

      <Text style={styles.footerText}>
        Your transaction will be securely saved to your account.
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
    padding: 22,
    paddingTop: 28,
    paddingBottom: 45,
    maxWidth: 520,
    width: "100%",
    alignSelf: "center",
  },
  header: {
    marginBottom: 28,
  },
  brand: {
    color: "#A5A58D",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 3,
  },
  heading: {
    color: "#F0EFD8",
    fontSize: 27,
    fontWeight: "700",
    marginTop: 7,
  },
  subtitle: {
    color: "#858579",
    fontSize: 13,
    marginTop: 7,
  },
  sectionLabel: {
    color: "#A5A58D",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  typeRow: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 25,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 13,
    backgroundColor: "#252621",
    borderWidth: 1,
    borderColor: "#414239",
    alignItems: "center",
  },
  typeText: {
    color: "#B8B6A2",
    fontSize: 12,
    fontWeight: "700",
  },
  amountCard: {
    backgroundColor: "#252621",
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#414239",
    marginBottom: 22,
  },
  amountLabel: {
    color: "#A5A58D",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  amountInputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  currency: {
    color: "#E6E5C8",
    fontSize: 29,
    fontWeight: "700",
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    color: "#F1EED7",
    fontSize: 30,
    fontWeight: "700",
    padding: 0,
  },
  label: {
    color: "#E9E7D4",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 9,
    marginTop: 5,
  },
  input: {
    backgroundColor: "#252621",
    borderWidth: 1,
    borderColor: "#414239",
    borderRadius: 13,
    paddingHorizontal: 15,
    paddingVertical: 14,
    color: "#F0EFD8",
    fontSize: 14,
    marginBottom: 19,
  },
  noteInput: {
    minHeight: 85,
    textAlignVertical: "top",
  },
  errorBox: {
    backgroundColor: "#482824",
    borderWidth: 1,
    borderColor: "#9B5148",
    borderRadius: 12,
    padding: 13,
    marginTop: 5,
  },
  error: {
    color: "#F1A096",
    fontSize: 13,
    lineHeight: 19,
  },
  saveBtn: {
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 22,
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveText: {
    color: "#171813",
    fontSize: 14,
    fontWeight: "800",
  },
  footerText: {
    color: "#77786D",
    fontSize: 11,
    textAlign: "center",
    marginTop: 17,
  },
});
