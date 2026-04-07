import { Stack } from "expo-router";
import { CartProvider } from "../context/CartContext";

export default function RootLayout() {
  return (
    <CartProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ title: "Home", headerShown: false }}
        />
        <Stack.Screen
          name="cart"
          options={{ title: "Cart", headerShown: false }}
        />
        <Stack.Screen
          name="order"
          options={{ title: "Order", headerShown: false }}
        />
      </Stack>
    </CartProvider>
  );
}
