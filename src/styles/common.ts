import { StyleSheet } from "react-native";

export const COLORS = {
  // Fondos principales (blanco dominante estilo bento japonés)
  bg: "#FFFFFF",
  bgSoft: "#F6F6F8",
  surface: "#FFFFFF",
  surfaceMuted: "#F2F2F5",
  inputBg: "#F4F4F6",

  // Bloques oscuros de contraste (para variar en el bento)
  darkBg: "#0A0A0D",
  darkElevated: "#141418",
  darkCard: "rgba(255, 255, 255, 0.08)",
  darkBorder: "rgba(255, 255, 255, 0.14)",

  // Bordes
  border: "#E6E6EB",
  borderStrong: "#D1D1D9",

  // Textos sobre claro
  text: "#0A0A0D",
  textSecondary: "#4B4B55",
  textMuted: "#7A7A86",
  placeholder: "#9CA3AF",

  // Textos sobre bloques negros
  textOnDark: "#FFFFFF",
  textSecondaryOnDark: "rgba(255, 255, 255, 0.72)",
  textMutedOnDark: "rgba(255, 255, 255, 0.48)",

  // Acentos térmicos (para detalles, badges o fondos de bento negro)
  heatYellow: "#FFB703",
  heatOrange: "#FF5C00",
  heatRed: "#FF2E54",
  heatMagenta: "#E01E8C",
  heatViolet: "#6D28D9",
  heatVioletDark: "#312346",
  heatBlue: "#3B28CC",

  // Semánticos
  success: "#16A34A",
  danger: "#EF4444",
  white: "#FFFFFF",
  black: "#0A0A0D",
};

export const commonStyles = StyleSheet.create({
  // Contenedor raíz blanco
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 110,
  },

  // Header principal
  header: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.7,
    color: COLORS.text,
    marginBottom: 16,
    marginTop: 6,
  },


  // --- BOTÓN FLOTANTE (FAB) AMARILLO DEL TEMA ---
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.heatYellow,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  // --- BLOQUES BENTO ---
  // Bloque claro estándar
  sectionCard: {
    backgroundColor: COLORS.bgSoft,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginBottom: 12,
  },
  // Bloque negro de contraste (con o sin imagen de calor adentro)
  bentoDark: {
    backgroundColor: COLORS.darkBg,
    borderRadius: 24,
    padding: 18,
    marginBottom: 12,
    overflow: "hidden",
  },
  // Fila de 2 bloques bento lado a lado
  bentoRow: {
    flexDirection: "row",
    columnGap: 12,
    marginBottom: 12,
  },
  bentoHalf: {
    flex: 1,
    backgroundColor: COLORS.bgSoft,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  bentoHalfDark: {
    flex: 1,
    backgroundColor: COLORS.darkBg,
    borderRadius: 24,
    padding: 16,
    overflow: "hidden",
  },

  // Imagen de calor para usar dentro de bloques bentoDark
  heatOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.72,
  },

  // Encabezados de sección
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.2,
    color: COLORS.text,
  },
  sectionTitleOnDark: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.2,
    color: COLORS.textOnDark,
  },
  kicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    paddingVertical: 14,
  },

  // Utilitarios de layout
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },

  // Botones
  primaryBtn: {
    backgroundColor: COLORS.black,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 5,
    backgroundColor: COLORS.black,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  addBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "700",
  },

  // Inputs y labels
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: COLORS.text,
    fontSize: 14,
    marginBottom: 12,
  },

  screenTitle: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.8,
    color: COLORS.text,
  },
  // Modales (fondo claro limpio sobre backdrop oscuro)
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(10, 10, 13, 0.55)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
});