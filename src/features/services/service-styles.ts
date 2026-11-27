import { StyleSheet } from "react-native";

import { farmColors as c } from "@/features/dashboard/theme";

export const serviceSpacing = {
  horizontalPadding: 14,
  topPadding: 12,
  sectionGap: 13,
};

export const tileGap = 7;

export const serviceStyles = StyleSheet.create({
  section: { gap: 5 },
  notice: {
    borderRadius: 13,
    backgroundColor: c.sage,
    color: c.forest,
    paddingVertical: 8,
    paddingHorizontal: 11,
    fontSize: 12,
    lineHeight: 18,
  },
  panelCopy: { color: c.ink, fontSize: 13, lineHeight: 20 },
  emptyPanel: {
    padding: 12,
    gap: 5,
    backgroundColor: c.sage,
    borderRadius: 12,
  },
  enquiryRow: { paddingVertical: 10, gap: 4 },
  enquiryDivider: { borderTopWidth: 1, borderColor: c.line },
  enquiryName: { color: c.forest, fontSize: 15, fontWeight: "700" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: tileGap },
});
