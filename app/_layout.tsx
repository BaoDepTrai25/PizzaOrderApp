import { Stack, useRouter, useSegments } from "expo-router";
import React, { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
import { MenuVersionContext } from "../context/MenuVersionContext";
import { useOrderSocket } from "../hooks/useOrderSocket";

function Guard({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();
  const router   = useRouter();
  const segments = useSegments();
  const [menuVersion, setMenuVersion] = useState(0);

  // Decode userId từ JWT payload (phần giữa)
  const userId = token
    ? (() => { try { return JSON.parse(atob(token.split(".")[1])).userId; } catch { return null; } })()
    : null;

  useOrderSocket(userId, () => setMenuVersion((v) => v + 1));

  useEffect(() => {
    if (loading) return;
    const onAuthScreen = segments[0] === "login";
    if (!token && !onAuthScreen) router.replace("/login");
    if (token  &&  onAuthScreen) router.replace("/");
  }, [token, loading, segments]);

  return (
    <MenuVersionContext.Provider value={menuVersion}>
      {children}
    </MenuVersionContext.Provider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <Guard>
          <Stack>
            <Stack.Screen name="index"          options={{ headerShown: false }} />
            <Stack.Screen name="login"          options={{ headerShown: false }} />
            <Stack.Screen name="cart"           options={{ headerShown: false }} />
            <Stack.Screen name="order"          options={{ headerShown: false }} />
            <Stack.Screen name="payment-result" options={{ headerShown: false }} />
            <Stack.Screen name="order-history"  options={{ headerShown: false }} />
          </Stack>
        </Guard>
      </CartProvider>
    </AuthProvider>
  );
}
