import { signInWithOAuthProvider } from "@/services/authOauth";
import { authModalStyles as local } from "@/styles/authModal";
import { COLORS, commonStyles } from "@/styles/common";
import * as Linking from "expo-linking";
import { X } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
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

type AuthMode = "login" | "signup" | "magic" | "reset";

const AVATAR_EMOJIS = ["🎯", "🔥", "⚡", "💪", "🚀", "🌟", "🏆", "✨"];

export function AuthModal({ visible, onClose, onAuthenticated }: Props) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [displayName, setDisplayName] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState("🎯");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "apple" | null>(
    null,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const resetMessages = () => {
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const resetForm = () => {
    setDisplayName("");
    setEmail("");
    setPassword("");
    setAvatarEmoji("🎯");
    resetMessages();
  };

  const showError = (title: string, msg: string) => {
    setErrorMsg(msg);
    setInfoMsg(null);
    if (Platform.OS !== "web") {
      Alert.alert(title, msg);
    }
  };

  const getRedirectUrl = () =>
  Platform.OS === "web"
    ? `${window.location.origin}/compartidas`
    : Linking.createURL("compartidas");

  const ensureProfileExists = async (userId: string, fallbackEmail: string) => {
    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (!existing) {
      const fallbackName =
        displayName.trim() || fallbackEmail.split("@")[0] || "Usuario";
      await upsertMyProfile(fallbackName, avatarEmoji);
    }
  };

  const handleOAuth = async (provider: "google" | "apple") => {
    resetMessages();
    setOauthLoading(provider);
    try {
      await signInWithOAuthProvider(provider);
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        await ensureProfileExists(data.user.id, data.user.email || "usuario");
        resetForm();
        onAuthenticated?.();
        onClose();
      }
    } catch (err: any) {
      showError(
        "Error al iniciar sesión",
        err?.message || `No se pudo continuar con ${provider}.`,
      );
    } finally {
      setOauthLoading(null);
    }
  };

  const handleSubmit = async () => {
    resetMessages();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      showError("Datos incompletos", "Ingresa tu correo electrónico.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(
          cleanEmail,
          { redirectTo: getRedirectUrl() },
        );
        if (error) throw error;
        setInfoMsg(
          "Te enviamos un enlace para restablecer tu contraseña. Revisa tu correo.",
        );
        return;
      }

      if (mode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({
          email: cleanEmail,
          options: { emailRedirectTo: getRedirectUrl() },
        });
        if (error) throw error;
        setInfoMsg(
          "Te enviamos un Magic Link a tu correo. Tócalo para entrar sin contraseña.",
        );
        return;
      }

      if (!password) {
        showError("Datos incompletos", "Ingresa tu contraseña.");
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

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: getRedirectUrl() },
        });
        if (error) throw error;

        if (data.session) {
          await upsertMyProfile(displayName.trim(), avatarEmoji);
          resetForm();
          onAuthenticated?.();
          onClose();
        } else {
          setInfoMsg(
            "Te enviamos un enlace para confirmar tu cuenta. Una vez confirmado, inicia sesión.",
          );
          setMode("login");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;

        if (data.user) {
          await ensureProfileExists(data.user.id, cleanEmail);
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

      showError("Error de autenticación", msg);
    } finally {
      setLoading(false);
    }
  };

  const titleByMode: Record<AuthMode, string> = {
    login: "Iniciar sesión",
    signup: "Crear cuenta en Nemi",
    magic: "Entrar con Magic Link",
    reset: "Restablecer contraseña",
  };

  const ctaByMode: Record<AuthMode, string> = {
    login: "Entrar",
    signup: "Registrarme",
    magic: "Enviar Magic Link",
    reset: "Enviar enlace de recuperación",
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
            <Text style={commonStyles.sectionTitle}>{titleByMode[mode]}</Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <X size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={local.subtitle}>
            Conecta tu cuenta para compartir metas y retos con otras personas.
          </Text>

          {/* Tabs Login / Registro */}
          {(mode === "login" || mode === "signup") && (
            <View style={local.tabsRow}>
              <TouchableOpacity
                style={[local.tab, mode === "login" && local.tabActive]}
                onPress={() => {
                  setMode("login");
                  resetMessages();
                }}
              >
                <Text
                  style={[
                    local.tabText,
                    mode === "login" && local.tabTextActive,
                  ]}
                >
                  Iniciar sesión
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[local.tab, mode === "signup" && local.tabActive]}
                onPress={() => {
                  setMode("signup");
                  resetMessages();
                }}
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
          )}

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

          {/* Contraseña (solo en login y signup) */}
          {(mode === "login" || mode === "signup") && (
            <TextInput
              style={commonStyles.input}
              placeholder="Contraseña (mín. 6 caracteres)"
              placeholderTextColor={COLORS.placeholder}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          )}

          {/* Enlaces rápidos */}
          {mode === "login" && (
            <View style={local.linksRow}>
              <TouchableOpacity
                onPress={() => {
                  setMode("magic");
                  resetMessages();
                }}
              >
                <Text style={local.linkText}>Entrar sin contraseña</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setMode("reset");
                  resetMessages();
                }}
              >
                <Text style={local.linkText}>Olvidé mi contraseña</Text>
              </TouchableOpacity>
            </View>
          )}

          {(mode === "magic" || mode === "reset") && (
            <View style={local.linksRow}>
              <TouchableOpacity
                onPress={() => {
                  setMode("login");
                  resetMessages();
                }}
              >
                <Text style={local.linkText}>← Volver a iniciar sesión</Text>
              </TouchableOpacity>
            </View>
          )}

          {errorMsg ? <Text style={local.errorText}>{errorMsg}</Text> : null}
          {infoMsg ? <Text style={local.infoText}>{infoMsg}</Text> : null}

          <TouchableOpacity
            style={[commonStyles.primaryBtn, loading && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={loading || !!oauthLoading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={commonStyles.primaryBtnText}>
                {ctaByMode[mode]}
              </Text>
            )}
          </TouchableOpacity>

          {/* OAuth Google / Apple */}
          {(mode === "login" || mode === "signup") && (
            <>
              <View style={local.dividerRow}>
                <View style={local.dividerLine} />
                <Text style={local.dividerText}>o continúa con</Text>
                <View style={local.dividerLine} />
              </View>

              <View style={local.oauthRow}>
                <TouchableOpacity
                  style={local.oauthBtn}
                  onPress={() => handleOAuth("google")}
                  disabled={loading || !!oauthLoading}
                >
                  {oauthLoading === "google" ? (
                    <ActivityIndicator size="small" color="#0B0B0D" />
                  ) : (
                    <Text style={local.oauthText}>Google</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[local.oauthBtn, local.oauthBtnDark]}
                  onPress={() => handleOAuth("apple")}
                  disabled={loading || !!oauthLoading}
                >
                  {oauthLoading === "apple" ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={[local.oauthText, local.oauthTextLight]}>
                      Apple
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}