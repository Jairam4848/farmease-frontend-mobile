import { type ComponentProps } from "react";
import { StyleSheet, TextInput } from "react-native";

import { inputStyles } from "./input-styles";

type AppInputProps = ComponentProps<typeof TextInput>;

export function AppInput({
  style,
  placeholderTextColor = "#758075",
  ...props
}: AppInputProps) {
  return (
    <TextInput
      placeholderTextColor={placeholderTextColor}
      style={[
        inputStyles.frame,
        inputStyles.text,
        styles.input,
        props.multiline && inputStyles.multiline,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    borderColor: "#cad7c8",
    color: "#172317",
    minHeight: 44,
    borderRadius: 8,
  },
});
