import { StyleSheet } from "react-native";

import { inputStyles } from "@/components/ui/input-styles";
import { farmColors as c } from "@/features/dashboard/theme";

export const marketContentSpacing = {
  horizontalPadding: 18,
  topPadding: 12,
  sectionGap: 13,
};

export const listingGap = 10;

export const marketColors = {
  ink: "#142D2A",
  cream: "#FFFCF3",
  marigold: "#F4C867",
  sage: "#E7EDD9",
};

export const marketStyles = StyleSheet.create({
  section: { gap: 9 },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  search: {
    ...inputStyles.frame,
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 10,
    backgroundColor: c.white,
    borderColor: c.line,
  },
  searchInput: {
    ...inputStyles.text,
    flex: 1,
    minWidth: 0,
    color: c.ink,
  },
  clearSearch: {
    minHeight: inputStyles.text.minHeight,
    minWidth: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  filterButton: {
    borderRadius: inputStyles.frame.borderRadius,
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderColor: c.line,
    backgroundColor: c.white,
  },
  filterButtonSelected: {
    backgroundColor: marketColors.marigold,
    borderColor: marketColors.ink,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: {
    minHeight: 44,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: c.sage,
    justifyContent: "center",
  },
  chipSelected: { backgroundColor: c.forest },
  chipLabel: { color: c.ink, fontSize: 14, fontWeight: "600" },
  chipLabelSelected: { color: c.white },
  listingGrid: { flexDirection: "row", flexWrap: "wrap", gap: listingGap },
  listingName: { flexShrink: 1, color: c.ink, fontSize: 16, fontWeight: "700" },
  meta: { fontSize: 14, lineHeight: 20, color: c.ink },
  notice: {
    padding: 11,
    borderRadius: 10,
    backgroundColor: c.sage,
    color: c.forest,
    fontSize: 14,
  },
  empty: {
    flexDirection: "row",
    gap: 8,
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  flexCopy: { flex: 1, gap: 3 },
  sampleRow: {
    minHeight: 53,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 7,
  },
  samplePhoto: {
    width: 49,
    height: 45,
    borderRadius: 8,
    backgroundColor: c.sage,
  },
  sampleCrop: { flex: 1 },
  sampleQuote: { alignItems: "flex-end", gap: 4, flexShrink: 1 },
  sampleAmount: {
    color: marketColors.ink,
    fontSize: 17,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  change: {
    color: c.forest,
    fontSize: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    backgroundColor: c.sage,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 7,
  },
  divider: { borderTopWidth: 1, borderColor: c.line },
  detailRow: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 5,
    paddingVertical: 6,
  },
  detailValue: { color: c.forest, fontSize: 15, fontWeight: "700" },
  detailPhoto: {
    width: "100%",
    height: 160,
    borderRadius: 16,
    backgroundColor: c.sage,
  },
  fieldLabel: { color: c.ink, fontSize: 14, fontWeight: "700" },
  error: { color: c.error, fontSize: 14, lineHeight: 20 },
});
