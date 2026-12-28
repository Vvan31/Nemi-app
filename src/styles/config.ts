import { StyleSheet } from "react-native";
import { COLORS } from "./common";

export const configStyles = StyleSheet.create({
  accordionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  accordionTitle: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
    color: COLORS.text,
  },
  accordionBody: {
    marginTop: 14,
  },
  innerBlock: {
    marginBottom: 4,
  },
  hintText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 14,
  },
  goalBox: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 10,
  },
  goalHeader: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 10,
    paddingVertical: 4,
  },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 10,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  subList: {
    paddingLeft: 22,
    paddingTop: 8,
    gap: 8,
  },
  subItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    borderRadius: 14,
  },
  subTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
  },
  subMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  addSubBtn: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 6,
    paddingVertical: 8,
  },
  addSubText: {
    color: COLORS.text,
    fontWeight: "700",
    fontSize: 13,
  },
  colorRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  colorSwatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  colorSwatchActive: {
    borderWidth: 3,
    borderColor: COLORS.black,
  },
  freqRow: {
    flexDirection: "row",
    columnGap: 8,
    marginBottom: 12,
  },
  freqPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: "center",
  },
  freqPillActive: {
    backgroundColor: COLORS.black,
  },
  freqText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: "600",
  },
  freqTextActive: {
    color: COLORS.white,
    fontWeight: "700",
  },
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 6,
    marginBottom: 14,
  },
  dayPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: "center",
  },
  dayPillActive: {
    backgroundColor: COLORS.black,
  },
  dayText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  dayTextActive: {
    color: COLORS.white,
    fontWeight: "700",
  },
  infoNote: {
    fontSize: 12,
    color: COLORS.textSecondary,
    backgroundColor: COLORS.surfaceMuted,
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
  },
  previewBox: {
    backgroundColor: COLORS.darkBg,
    padding: 12,
    borderRadius: 14,
    marginBottom: 14,
    alignItems: "center",
  },
  previewText: {
    fontSize: 13,
    color: COLORS.textOnDark,
  },

  datePickerBtn: {
  flexDirection: "row",
  alignItems: "center",
  gap: 8,
  backgroundColor: "#F6F6F8",
  borderWidth: 1,
  borderColor: "#ECEEF2",
  borderRadius: 12,
  paddingHorizontal: 14,
  paddingVertical: 12,
  marginBottom: 12,
},
datePickerText: {
  fontSize: 15,
  fontWeight: "600",
  color: "#0B0B0D",
},
});