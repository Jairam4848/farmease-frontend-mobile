import { StyleSheet } from "react-native";

export const inputStyles = StyleSheet.create({
  field: { gap: 5 },
  label: { fontSize: 13, fontWeight: "600" },
  frame: { borderWidth: 1.5, borderRadius: 7 },
  text: {
    minHeight: 42,
    fontSize: 16,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  multiline: { minHeight: 88, textAlignVertical: "top" },
});
