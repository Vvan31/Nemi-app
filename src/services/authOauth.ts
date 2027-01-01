import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";
import { supabase } from "./supabase";

WebBrowser.maybeCompleteAuthSession();

export async function signInWithOAuthProvider(provider: "google" | "apple") {
 const redirectTo =
  Platform.OS === "web"
    ? `${window.location.origin}/compartidas`
    : Linking.createURL("compartidas");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      skipBrowserRedirect: Platform.OS !== "web",
    },
  });

  if (error) throw error;
  if (Platform.OS === "web" || !data?.url) return;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== "success" || !result.url) {
    throw new Error("Inicio de sesión cancelado.");
  }

  // Extraer access_token y refresh_token del fragmento # o query ?
  const parsedUrl = result.url.replace("#", "?");
  const params = new URL(parsedUrl).searchParams;
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");

  if (!accessToken || !refreshToken) {
    throw new Error("No se recibieron los tokens de autenticación.");
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  if (sessionError) throw sessionError;
}