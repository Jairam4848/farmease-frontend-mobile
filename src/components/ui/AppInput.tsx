import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  useId,
  useState,
} from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { inputStyles } from "./input-styles";

export type AppInputProps = ComponentProps<typeof TextInput> & {
  label?: string;
  error?: string;
  hint?: string;
  inputRef?: Ref<TextInput>;
  leading?: ReactNode;
  trailing?: ReactNode;
  adornmentFocused?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  frameStyle?: StyleProp<ViewStyle>;
};

export function AppInput({
  label,
  error,
  hint,
  inputRef,
  leading,
  trailing,
  adornmentFocused = false,
  containerStyle,
  frameStyle,
  placeholderTextColor = "#86917F",
  style,
  onFocus,
  onBlur,
  ...props
}: AppInputProps) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const showFocus = focused || adornmentFocused;

  return (
    <View style={[inputStyles.field, containerStyle]}>
      {label && (
        <Text style={[inputStyles.label, s.label, !!error && s.error]}>
          {label}
        </Text>
      )}
      <View
        nativeID={`farmease-auth-field-${id}`}
        style={[
          inputStyles.frame,
          s.frame,
          frameStyle,
          showFocus && s.focused,
          !!error && s.invalid,
          showFocus && !!error && s.invalidFocused,
          props.editable === false && s.disabled,
        ]}
      >
        {leading}
        <TextInput
          {...props}
          ref={inputRef}
          nativeID={props.nativeID ?? `farmease-auth-input-${id}`}
          accessibilityLabel={props.accessibilityLabel ?? label}
          accessibilityHint={error ?? props.accessibilityHint ?? hint}
          placeholderTextColor={placeholderTextColor}
          selectionColor={props.selectionColor ?? "#173D2B"}
          underlineColorAndroid="transparent"
          style={[
            inputStyles.text,
            s.input,
            props.multiline && inputStyles.multiline,
            style,
          ]}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
        {trailing}
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={[s.feedback, s.error]}>
          {error}
        </Text>
      ) : hint ? (
        <Text style={s.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  label: { color: "#173D2B" },
  frame: {
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#B7C4AB",
    backgroundColor: "#FFFDF6",
  },
  focused: {
    borderColor: "#64834B",
    boxShadow: "0 0 0 3px rgba(100, 131, 75, 0.16)",
  },
  invalid: { borderColor: "#A23230", backgroundColor: "#FFF8F4" },
  invalidFocused: { boxShadow: "0 0 0 3px rgba(162, 50, 48, 0.12)" },
  disabled: { opacity: 0.6 },
  input: {
    flex: 1,
    minWidth: 0,
    color: "#173D2B",
    borderWidth: 0,
    backgroundColor: "transparent",
    borderRadius: 0,
    outlineWidth: 0,
  },
  feedback: { fontSize: 12, lineHeight: 17 },
  error: { color: "#A23230" },
  hint: { color: "#617260", fontSize: 11, lineHeight: 16 },
});
