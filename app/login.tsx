import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen() {
  const { login, register } = useAuth();
  const router = useRouter();

  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async () => {
    if (!email || !password)
      return Alert.alert("Lỗi", "Vui lòng nhập email và mật khẩu");

    setLoading(true);
    try {
      if (isRegister) {
        await register(email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      router.replace("/");
    } catch (err: any) {
      Alert.alert("Lỗi", err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.logo}>🍕</Text>
      <Text style={styles.title}>{isRegister ? "Tạo tài khoản" : "Đăng nhập"}</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#aaa"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Mật khẩu"
        placeholderTextColor="#aaa"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading}>
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.btnText}>{isRegister ? "Đăng ký" : "Đăng nhập"}</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsRegister(!isRegister)} style={styles.switchRow}>
        <Text style={styles.switchText}>
          {isRegister ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
          <Text style={styles.switchLink}>
            {isRegister ? "Đăng nhập" : "Đăng ký"}
          </Text>
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: "#f8f8f8",
    alignItems: "center", justifyContent: "center", padding: 28,
  },
  logo:  { fontSize: 64, marginBottom: 8 },
  title: { fontSize: 26, fontWeight: "800", color: "#111", marginBottom: 32 },
  input: {
    width: "100%", backgroundColor: "#fff",
    borderRadius: 14, padding: 16,
    fontSize: 16, color: "#111",
    marginBottom: 14,
    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
  },
  btn: {
    width: "100%", backgroundColor: "#ff7a00",
    paddingVertical: 16, borderRadius: 18,
    alignItems: "center", marginTop: 6,
  },
  btnText:    { color: "#fff", fontSize: 16, fontWeight: "700" },
  switchRow:  { marginTop: 20 },
  switchText: { fontSize: 14, color: "#666" },
  switchLink: { color: "#ff7a00", fontWeight: "700" },
});
