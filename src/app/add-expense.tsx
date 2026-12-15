import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { API_URL, authenticatedHeaders } from "../laravel-api/api";
import { styles } from "./add-expense.styles";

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
