import { StyleSheet } from "react-native";

import { farmColors as c } from "@/features/dashboard/theme";

export const serviceSpacing = {
  horizontalPadding: 18,
  topPadding: 16,
  sectionGap: 23,
};

export const tileGap = 11;

export const serviceStyles = StyleSheet.create({
  section: { gap: 10 },
  notice: {
    borderRadius: 13,
    backgroundColor: c.sage,
    color: c.forest,
    paddingVertical: 10,
    paddingHorizontal: 13,
    fontSize: 14,
    lineHeight: 20,
  },
  panelCopy: { color: c.ink, fontSize: 15, lineHeight: 22 },
  emptyPanel: {
    padding: 16,
    gap: 8,
    backgroundColor: c.sage,
    borderRadius: 12,
  },
  enquiryRow: { paddingVertical: 13, gap: 5 },
  enquiryDivider: { borderTopWidth: 1, borderColor: c.line },
  enquiryName: { color: c.forest, fontSize: 17, fontWeight: "700" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: tileGap },
});
