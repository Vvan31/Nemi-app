import { StyleSheet } from "react-native";
import { COLORS } from "./common";

export const FinStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 110,
    gap: 12,
  },

  // Header editorial
  dateText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: COLORS.textMuted,
    marginTop: 6,
  },
  header: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.8,
    color: COLORS.text,
    marginTop: -6,
    marginBottom: 4,
  },

  // --- BLOQUE HERO BENTO NEGRO (Cuentas / Patrimonio con calor + líneas) ---
  heroDark: {
    backgroundColor: COLORS.darkBg,
    borderRadius: 26,
    padding: 20,
    overflow: "hidden",
  },
  heatBg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.72,
  },
  heatScrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(10, 10, 13, 0.48)",
  },
  heroTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.white,
    letterSpacing: -0.2,
  },
  yieldBadgeDark: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.24)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  yieldTextDark: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.heatYellow,
  },
  totalBigDark: {
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1,
    color: COLORS.white,
    fontVariant: ["tabular-nums"],
    marginTop: 6,
    marginBottom: 12,
  },
  accountRowDark: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.14)",
  },
  accountTitleDark: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.white,
  },
  accountMetaDark: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.65)",
    marginTop: 2,
  },
  accountYieldDark: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.heatYellow,
    marginTop: 2,
  },
  emptyTextDark: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.55)",
    fontStyle: "italic",
  },

  // --- BLOQUES BENTO CLAROS ---
  card: {
    backgroundColor: COLORS.bgSoft,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  rowCenter: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.2,
    color: COLORS.text,
  },

  // KPI Grid
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  kpiBox: {
    width: "48.5%",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 13,
  },
  kpiLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  kpiVal: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 4,
    fontVariant: ["tabular-nums"],
  },

  // Botones rápidos (Gasto / Ingreso / Ahorro)
  actionRow: {
    flexDirection: "row",
    columnGap: 8,
    marginTop: 14,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    columnGap: 5,
    paddingVertical: 11,
    borderRadius: 999,
  },
  actionBtnDark: {
    backgroundColor: COLORS.black,
  },
  actionBtnLight: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  actionBtnAccent: {
    backgroundColor: COLORS.heatYellow,
  },
  actionText: {
    fontSize: 13,
    fontWeight: "700",
  },

  // Movimientos
  txRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  txTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
  },
  txMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  txAmount: {
    fontSize: 15,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontStyle: "italic",
  },

  // Modal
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
  input: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 10,
    backgroundColor: COLORS.bgSoft,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },
  catWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 18,
  },
  catPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceMuted,
  },
  catPillActive: {
    backgroundColor: COLORS.black,
  },
  catText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: "600",
  },
  catTextActive: {
    color: COLORS.white,
    fontWeight: "700",
  },
  primaryBtn: {
    backgroundColor: COLORS.black,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryBtnText: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 14,
  },
});