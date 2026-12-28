import { StyleSheet } from "react-native";
import { COLORS } from "./common";

export const styles = StyleSheet.create({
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

  // --- BLOQUE HERO BENTO NEGRO (Pasos con imagen de calor) ---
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
    backgroundColor: "rgba(10, 10, 13, 0.42)",
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  iconBadgeDark: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  heroTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.white,
    letterSpacing: -0.2,
  },
  syncBtnDark: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  stepsNumberRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 12,
  },
  stepsBigDark: {
    fontSize: 38,
    fontWeight: "800",
    letterSpacing: -1,
    color: COLORS.white,
    fontVariant: ["tabular-nums"],
  },
  stepsTargetDark: {
    fontSize: 16,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.62)",
  },
  barTrackDark: {
    height: 8,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    borderRadius: 999,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 999,
  },
  stepsRemainingDark: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.72)",
    marginTop: 10,
  },
  rewardBannerDark: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 8,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.24)",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  rewardTextDark: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.white,
    flex: 1,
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
    marginBottom: 12,
  },
  dropdownHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownBody: {
    marginTop: 10,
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
  countBadge: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.text,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },

  // Hábitos dentro de los dropdowns
  habitRow: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 12,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  habitTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },
  habitTitleDone: {
    color: COLORS.textMuted,
    textDecorationLine: "line-through",
  },
  miniDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  goalTag: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  emptyBlock: {
    gap: 8,
    paddingTop: 4,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontStyle: "italic",
  },
  linkBtn: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 4,
  },
  linkBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
  },

  // Resumen de metas 8x8
  goalsSummaryList: {
    gap: 12,
  },
  goalMiniRow: {
    gap: 6,
  },
  goalMiniTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  colorDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  goalMiniTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
  },
  goalMiniPct: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.text,
  },
  miniBarTrack: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 999,
    overflow: "hidden",
  },

  // --- BLOQUE BENTO NEGRO: TUS METAS ---
  goalsCardDark: {
    backgroundColor: COLORS.heatVioletDark,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  sectionTitleDark: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.2,
    color: COLORS.white,
  },
  linkBtnTextDark: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.heatYellow,
  },
  emptyTextDark: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.55)",
    fontStyle: "italic",
  },
  goalMiniTitleDark: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.white,
  },
  goalMiniPctDark: {
    fontSize: 12,
    fontWeight: "800",
    color: "rgba(255, 255, 255, 0.85)",
  },
  miniBarTrackDark: {
    height: 6,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderRadius: 999,
    overflow: "hidden",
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

  // fab: {
  //   position: "absolute",
  //   right: 20,
  //   bottom: 20,
  //   width: 56,
  //   height: 56,
  //   borderRadius: 28,
  //   backgroundColor: COLORS.black,
  //   justifyContent: "center",
  //   alignItems: "center",
  //   elevation: 6,
  //   shadowColor: "#000",
  //   shadowOffset: { width: 0, height: 3 },
  //   shadowOpacity: 0.22,
  //   shadowRadius: 5,
  // },

  // Modal de gasto rápido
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
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.bgSoft,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 10,
    color: COLORS.text,
    fontSize: 14,
  },
  modalLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },
  catRow: {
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
  catPillText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  catPillTextActive: {
    color: COLORS.white,
    fontWeight: "700",
  },
  saveBtn: {
    backgroundColor: COLORS.black,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  saveBtnText: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 14,
  },
});