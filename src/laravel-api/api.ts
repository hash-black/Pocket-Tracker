import AsyncStorage from "@react-native-async-storage/async-storage";

export const API_URL = "http://localhost:8000/api";

export const headers = {
  Accept: "application/json",
  "Content-Type": "application/json",
};

export async function authenticatedHeaders() {
  const token = await AsyncStorage.getItem("auth_token");

  if (!token) {
    throw new Error("You are not logged in. Please log in first.");
  }

  return {
    ...headers,
    Authorization: `Bearer ${token}`,
  };
}
