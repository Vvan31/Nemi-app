import { StyleSheet } from "react-native";

export const COLORS = {
  bg: "#0B0B0D",
  white: "#FFFFFF",
  surface: "#F6F6F8",
  ink: "#0B0B0D",
  muted: "#6B7280",
  subtle: "#9CA3AF",
  border: "#ECEEF2",
  accent: "#FFB703",
};

export const metasStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  bgImage: {
    opacity: 0.9,
  },
  bgOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.42)",
  },
  content: {
    padding: 16,
    paddingBottom: 44,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 8,
    marginBottom: 6,
  },
  header: {
    fontSize: 30,
    fontWeight: "800",
    color: COLORS.white,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.78)",
    marginTop: 2,
  },
  badge: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    color: COLORS.ink,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.4,
  },

  // --- White Bento Grid ---
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.1,
    color: "rgba(255,255,255,0.78)",
    textTransform: "uppercase",
    marginTop: 2,
    marginBottom: 2,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  goalCard: {
    width: "48.3%",
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.ink,
    textAlign: "center",
    marginTop: 12,
    lineHeight: 18,
  },
  goalFooterPill: {
    marginTop: 8,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
  },
  goalSubCount: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.muted,
  },

  // --- Empty State ---
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    marginTop: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.ink,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 20,
  },
  goConfigBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.ink,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
  },
  goConfigText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: 14,
  },

  // --- Modal Sheet ---
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingBottom: 28,
    maxHeight: "84%",
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 99,
    backgroundColor: "#E5E7EB",
    alignSelf: "center",
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.ink,
    letterSpacing: -0.3,
  },
  modalPct: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.muted,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  subList: {
    gap: 10,
    paddingBottom: 20,
  },
  emptySubText: {
    color: COLORS.subtle,
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 28,
  },
  subCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  subTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.ink,
  },
  subMeta: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.muted,
    marginTop: 3,
  },
  counterRow: {
    flexDirection: "row",
    gap: 8,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },
  stepBtnPlus: {
    borderWidth: 0,
  },
  barTrack: {
    height: 7,
    backgroundColor: "#E5E7EB",
    borderRadius: 99,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 99,
  },
});