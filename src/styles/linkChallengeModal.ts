import { COLORS } from "@/styles/common";
import { StyleSheet } from "react-native";

export const linkChallengeModalStyles = StyleSheet.create({
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  goalList: {
    maxHeight: 260,
    marginBottom: 14,
  },
  goalItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    marginBottom: 8,
    gap: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  goalItemActive: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FFB703",
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0B0B0D",
    flex: 1,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
    paddingVertical: 16,
  },
});