import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { API_URL, headers } from "../../laravel-api/api";

export default function AuthCallback() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code?: string }>();

  const [message, setMessage] = useState("Verifying your account...");
  const [error, setError] = useState(false);

  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;

    processed.current = true;

    async function authenticate() {
      try {
        if (!code || typeof code !== "string") {
          throw new Error("Authorization code is missing.");
        }

        const response = await fetch(`${API_URL}/auth/exchange`, {
          method: "POST",
          headers,
          body: JSON.stringify({ code }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Authentication failed.");
        }

        await AsyncStorage.setItem("auth_token", data.token);
        await AsyncStorage.setItem("auth_user", JSON.stringify(data.user));

        setMessage("Login successful! Opening PocketTrack...");

        router.replace("/");
      } catch (err) {
        setError(true);
        setMessage(
          err instanceof Error ? err.message : "Something went wrong.",
        );
      }
    }

    authenticate();
  }, [code, router]);

  return (
    <View style={styles.container}>
      {!error && <ActivityIndicator size="large" color="#2563EB" />}

      <Text style={styles.title}>
        {error ? "Authentication Failed" : "PocketTrack"}
      </Text>

      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#F8FAFC",
  },
  title: {
    fontSize: 25,
    fontWeight: "bold",
    marginTop: 20,
    color: "#111827",
  },
  message: {
    marginTop: 12,
    color: "#64748B",
    textAlign: "center",
  },
});
