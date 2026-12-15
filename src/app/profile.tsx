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
import { styles } from "./profile.styles";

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

          const responseData = await response.json();
          const userData: User = responseData.user;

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
      <View style={styles.center}>
        <ActivityIndicator color="#83B982" size="large" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>

        <Pressable
          style={styles.backButton}
          onPress={() => router.replace("/")}
        >
          <Text style={styles.backButtonText}>Back to Dashboard</Text>
        </Pressable>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>No profile information available.</Text>
      </View>
    );
  }

  const displayName = user.name || "User";
  const displayEmail = user.email || "No email available";
  const initial = displayName.trim().charAt(0).toUpperCase() || "U";

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.brand}>POCKETTRACK</Text>
        <Text style={styles.heading}>My Profile</Text>
        <Text style={styles.subtitle}>Manage your account information.</Text>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>

        <Text style={styles.profileName}>{displayName}</Text>
        <Text style={styles.profileEmail}>{displayEmail}</Text>
      </View>

      {/* Account Information */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Account Information</Text>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>FULL NAME</Text>
          <Text style={styles.infoValue}>{displayName}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>EMAIL ADDRESS</Text>
          <Text style={styles.infoValue}>{displayEmail}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>ACCOUNT ID</Text>
          <Text style={styles.infoValue}>{user.id}</Text>
        </View>
      </View>

      {/* Account Security */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Account Security</Text>

        <View style={styles.securityRow}>
          <View style={styles.securityIcon}>
            <Text style={styles.securityIconText}>✓</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.securityTitle}>Account Protected</Text>
            <Text style={styles.securityDescription}>
              Your account is protected by Laravel authentication.
            </Text>
          </View>
        </View>
      </View>

      {/* Buttons */}
      <Pressable style={styles.backButton} onPress={() => router.replace("/")}>
        <Text style={styles.backButtonText}>Back to Dashboard</Text>
      </Pressable>

      <Pressable
        style={styles.logoutButton}
        onPress={logout}
        disabled={loggingOut}
      >
        <Text style={styles.logoutButtonText}>
          {loggingOut ? "Logging out..." : "Log Out"}
        </Text>
      </Pressable>

      <Text style={styles.footer}>
        PocketTrack · Manage your finances with confidence.
      </Text>
    </ScrollView>
  );
}
