import { useEffect, useRef } from "react";
import { Alert } from "react-native";
import { io, Socket } from "socket.io-client";
import { SERVER_URL } from "../constants/server";

export function useOrderSocket(
  userId: string | null,
  onMenuUpdated?: () => void,
) {
  const socketRef = useRef<Socket | null>(null);
  const onMenuUpdatedRef = useRef(onMenuUpdated);
  onMenuUpdatedRef.current = onMenuUpdated;

  useEffect(() => {
    const socket = io(SERVER_URL, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      if (userId) socket.emit("join-user", userId);
    });

    socket.on("order-updated", (order: { orderId: string; status: string }) => {
      if (order.status === "paid") {
        Alert.alert("Thanh toán thành công", `Đơn #${order.orderId.slice(-6)} đã được xác nhận!`);
      }
    });

    socket.on("menu-updated", () => {
      onMenuUpdatedRef.current?.();
    });

    return () => {
      socket.disconnect();
    };
  }, [userId]);
}
