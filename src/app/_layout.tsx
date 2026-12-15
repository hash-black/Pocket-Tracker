import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "PocketTrack" }} />

      <Stack.Screen name="auth/callback" options={{ headerShown: false }} />

      <Stack.Screen name="add-expense" options={{ title: "Add transaction" }} />

      <Stack.Screen name="profile" options={{ title: "My Profile" }} />

      <Stack.Screen name="budget" options={{ title: "Budget Management" }} />

      <Stack.Screen name="daily.budget" options={{ title: "Daily Budget" }} />

      <Stack.Screen name="weekly.budget" options={{ title: "Weekly Budget" }} />

      <Stack.Screen name="history" options={{ title: "History" }} />
    </Stack>
  );
}
