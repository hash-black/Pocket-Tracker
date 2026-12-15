import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    Text,
    View,
} from "react-native";
import { API_URL, authenticatedHeaders } from "../laravel-api/api";

type User = {
  id: number;
  name: string;
  email: string;
};

export default function Profile() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadProfile() {
        try {
          setLoading(true);
          setError(null);

          const authHeaders = await authenticatedHeaders();

          const response = await fetch(`${API_URL}/auth/user`, {
            headers: authHeaders,
          });

          if (response.status === 401) {
            await AsyncStorage.multiRemove(["auth_token", "auth_user"]);
            window.location.href = "http://localhost:8000/login";
            return;
          }

          if (!response.ok) {
            throw new Error("Unable to load your profile.");
          }

          const userData: User = await response.json();

          if (active) {
            setUser(userData);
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

      loadProfile();

      return () => {
        active = false;
      };
    }, []),
  );

  async function logout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const authHeaders = await authenticatedHeaders();

      const response = await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: authHeaders,
      });

      if (!response.ok && response.status !== 401) {
        throw new Error("Unable to log out. Please try again.");
      }

      await AsyncStorage.multiRemove(["auth_token", "auth_user"]);

      window.location.href = "http://localhost:8000/login";
    } catch (e) {
      Alert.alert(
        "Logout Failed",
        e instanceof Error ? e.message : "Something went wrong.",
      );
    } finally {
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <View>
        <ActivityIndicator />
        <Text>Loading profile...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View>
        <Text>{error}</Text>
        <Pressable onPress={() => router.replace("/")}>
          <Text>Back to Dashboard</Text>
        </Pressable>
      </View>
    );
  }

  if (!user) {
    return (
      <View>
        <Text>No profile information available.</Text>
      </View>
    );
  }

  return (
    <ScrollView>
      {/* Profile Header */}
      <View>
        <Text>My Profile</Text>
        <Text>Manage your account information.</Text>
      </View>

      {/* User Information */}
      <View>
        <Text>Account Information</Text>

        <View>
          <Text>Full Name</Text>
          <Text>{user.name}</Text>
        </View>

        <View>
          <Text>Email Address</Text>
          <Text>{user.email}</Text>
        </View>

        <View>
          <Text>Account ID</Text>
          <Text>{user.id}</Text>
        </View>
      </View>

      {/* Account Security */}
      <View>
        <Text>Account Security</Text>
        <Text>Your account is protected by Laravel authentication.</Text>
      </View>

      {/* Navigation */}
      <View>
        <Pressable onPress={() => router.replace("/")}>
          <Text>Back to Dashboard</Text>
        </Pressable>

        <Pressable onPress={logout} disabled={loggingOut}>
          <Text>{loggingOut ? "Logging out..." : "Log Out"}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
