import { StyleSheet } from "react-native";

export const inputStyles = StyleSheet.create({
  field: { gap: 5 },
  label: { fontSize: 13, fontWeight: "600" },
  frame: { borderWidth: 2, borderRadius: 7 },
  text: {
    minHeight: 40.5,
    fontSize: 16,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  multiline: { minHeight: 86.5, textAlignVertical: "top" },
});
