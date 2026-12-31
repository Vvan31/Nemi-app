import { COLORS, commonStyles } from "@/styles/common";
import { X } from "lucide-react-native";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { upsertMyProfile } from "../services/challenges";
import { supabase } from "../services/supabase";

interface Props {
  visible: boolean;
  onClose: () => void;
  onAuthenticated?: () => void;
}

const AVATAR_EMOJIS = ["🎯", "🔥", "⚡", "💪", "🚀", "🌟", "🏆", "✨"];

export function AuthModal({ visible, onClose, onAuthenticated }: Props) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [displayName, setDisplayName] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState("🎯");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resetForm = () => {
    setDisplayName("");
    setEmail("");
    setPassword("");
    setAvatarEmoji("🎯");
    setErrorMsg(null);
  };

  const showError = (title: string, msg: string) => {
    setErrorMsg(msg);
    if (Platform.OS !== "web") {
      Alert.alert(title, msg);
    }
  };

  const handleSubmit = async () => {
    setErrorMsg(null);
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      showError("Datos incompletos", "Ingresa tu correo y contraseña.");
      return;
    }
    if (mode === "signup" && !displayName.trim()) {
      showError(
        "Nombre requerido",
        "Escribe cómo quieres aparecer en tus metas compartidas.",
      );
      return;
    }
    if (password.length < 6) {
      showError(
        "Contraseña corta",
        "Usa al menos 6 caracteres para tu contraseña.",
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (error) throw error;

        if (data.session) {
          await upsertMyProfile(displayName.trim(), avatarEmoji);
          resetForm();
          onAuthenticated?.();
          onClose();
        } else {
          // Si tienes "Confirm email" activo en Supabase
          const msg =
            "Te enviamos un enlace para confirmar tu cuenta. Una vez confirmado, inicia sesión.";
          setErrorMsg(msg);
          if (Platform.OS !== "web") {
            Alert.alert("Revisa tu correo", msg);
          }
          setMode("login");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;

        // Asegura que exista perfil en public.profiles si venía de antes
        if (data.user) {
          const { data: existing } = await supabase
            .from("profiles")
            .select("id")
            .eq("id", data.user.id)
            .maybeSingle();

          if (!existing) {
            const fallbackName =
              displayName.trim() || cleanEmail.split("@")[0] || "Usuario";
            await upsertMyProfile(fallbackName, avatarEmoji);
          }
        }

        resetForm();
        onAuthenticated?.();
        onClose();
      }
    } catch (err: any) {
      const msg =
        err?.code === "email_not_confirmed" ||
        err?.message?.toLowerCase().includes("email not confirmed")
          ? "Tu correo aún no está confirmado. Revisa tu bandeja de entrada."
          : err?.message || "Intenta de nuevo.";

      showError(
        mode === "signup" ? "Error al crear cuenta" : "Error al iniciar sesión",
        msg,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={commonStyles.modalBackdrop}
      >
        <View style={commonStyles.modalCard}>
          {/* Header */}
          <View style={commonStyles.sectionHeader}>
            <Text style={commonStyles.sectionTitle}>
              {mode === "login" ? "Iniciar sesión" : "Crear cuenta en Nemi"}
            </Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <X size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={local.subtitle}>
            Conecta tu cuenta para compartir metas y retos con otras personas.
          </Text>

          {/* Tabs Login / Registro */}
          <View style={local.tabsRow}>
            <TouchableOpacity
              style={[local.tab, mode === "login" && local.tabActive]}
              onPress={() => {
                setMode("login");
                setErrorMsg(null);
              }}
              activeOpacity={0.85}
            >
              <Text
                style={[local.tabText, mode === "login" && local.tabTextActive]}
              >
                Iniciar sesión
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[local.tab, mode === "signup" && local.tabActive]}
              onPress={() => {
                setMode("signup");
                setErrorMsg(null);
              }}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  local.tabText,
                  mode === "signup" && local.tabTextActive,
                ]}
              >
                Crear cuenta
              </Text>
            </TouchableOpacity>
          </View>

          {/* Campos extra solo en Registro */}
          {mode === "signup" && (
            <>
              <TextInput
                style={commonStyles.input}
                placeholder="Tu nombre visible (ej. Viviana)"
                placeholderTextColor={COLORS.placeholder}
                value={displayName}
                onChangeText={setDisplayName}
                autoCapitalize="words"
              />

              <Text style={commonStyles.label}>Elige tu ícono</Text>
              <View style={local.emojiRow}>
                {AVATAR_EMOJIS.map((em) => {
                  const active = avatarEmoji === em;
                  return (
                    <TouchableOpacity
                      key={em}
                      onPress={() => setAvatarEmoji(em)}
                      style={[
                        local.emojiPill,
                        active && local.emojiPillActive,
                      ]}
                    >
                      <Text style={{ fontSize: 18 }}>{em}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* Correo */}
          <TextInput
            style={commonStyles.input}
            placeholder="Correo electrónico"
            placeholderTextColor={COLORS.placeholder}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Contraseña */}
          <TextInput
            style={commonStyles.input}
            placeholder="Contraseña (mín. 6 caracteres)"
            placeholderTextColor={COLORS.placeholder}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />

          {errorMsg ? <Text style={local.errorText}>{errorMsg}</Text> : null}

          <TouchableOpacity
            style={[commonStyles.primaryBtn, loading && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={commonStyles.primaryBtnText}>
                {mode === "login" ? "Entrar" : "Registrarme"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const local = StyleSheet.create({
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 14,
  },
  tabsRow: {
    flexDirection: "row",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    padding: 4,
    marginBottom: 14,
    gap: 6,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: "#0B0B0D",
  },
  tabText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
  emojiRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  emojiPill: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  emojiPillActive: {
    backgroundColor: "#FFB703",
    borderWidth: 2,
    borderColor: "#0B0B0D",
  },
  errorText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
  },
});