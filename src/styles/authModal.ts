import { COLORS } from "@/styles/common";
import { StyleSheet } from "react-native";

export const authModalStyles = StyleSheet.create({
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
  linksRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  linkText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textSecondary,
    textDecorationLine: "underline",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 14,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E7EB",
  },
  dividerText: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  oauthRow: {
    flexDirection: "row",
    gap: 10,
  },
  oauthBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  oauthBtnDark: {
    backgroundColor: "#0B0B0D",
    borderColor: "#0B0B0D",
  },
  oauthText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0B0B0D",
  },
  oauthTextLight: {
    color: "#FFFFFF",
  },
  errorText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
  },
  infoText: {
    color: "#16A34A",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
  },
});