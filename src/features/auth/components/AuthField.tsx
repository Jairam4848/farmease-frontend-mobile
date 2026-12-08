import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppInput, type AppInputProps } from "@/components/ui/AppInput";

type AuthFieldProps = AppInputProps & { label: string; password?: boolean };

function FieldIcon({ kind }: { kind: "email" | "password" | "name" }) {
  return (
    <View
      style={styles.iconSlot}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      <View style={styles.icon}>
        {kind === "email" ? (
          <View style={styles.envelope}>
            <View style={styles.envelopeFold} />
          </View>
        ) : kind === "password" ? (
          <>
            <View style={styles.lockLoop} />
            <View style={styles.lockBody}>
              <View style={styles.keyhole} />
            </View>
          </>
        ) : (
          <>
            <View style={styles.personHead} />
            <View style={styles.personBody} />
          </>
        )}
      </View>
    </View>
  );
}

function VisibilityIcon({ visible }: { visible: boolean }) {
  return (
    <View
      style={styles.eyeIcon}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      <View style={styles.eyeOutline}>
        <View style={styles.eyePupil} />
      </View>
      {!visible && <View style={styles.eyeSlash} />}
    </View>
  );
}

export function AuthField({
  password = false,
  leading,
  ...props
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const [toggleFocused, setToggleFocused] = useState(false);

  return (
    <AppInput
      {...props}
      secureTextEntry={password ? !visible : props.secureTextEntry}
      adornmentFocused={toggleFocused}
      leading={
        leading ?? (
          <FieldIcon
            kind={
              password
                ? "password"
                : props.keyboardType === "email-address"
                  ? "email"
                  : "name"
            }
          />
        )
      }
      trailing={
        password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            hitSlop={{ top: 1, bottom: 1 }}
            disabled={props.editable === false}
            onPress={() => setVisible((current) => !current)}
            onFocus={() => setToggleFocused(true)}
            onBlur={() => setToggleFocused(false)}
            style={({ pressed }) => [
              styles.toggle,
              pressed && styles.togglePressed,
            ]}
          >
            <VisibilityIcon visible={visible} />
          </Pressable>
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  toggle: {
    minHeight: 42.5,
    minWidth: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    marginRight: 3,
    borderRadius: 6,
  },
  togglePressed: { backgroundColor: "#E8EDDD" },
  eyeIcon: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  eyeOutline: {
    width: 17,
    height: 17,
    borderWidth: 1.5,
    borderColor: "#526E45",
    borderTopLeftRadius: 13,
    borderBottomRightRadius: 13,
    transform: [{ rotate: "45deg" }],
    alignItems: "center",
    justifyContent: "center",
  },
  eyePupil: {
    width: 6,
    height: 6,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: "#526E45",
  },
  eyeSlash: {
    position: "absolute",
    width: 1.5,
    height: 26,
    borderRadius: 1,
    backgroundColor: "#526E45",
    transform: [{ rotate: "-45deg" }],
  },
  iconSlot: { width: 30, alignItems: "flex-end", justifyContent: "center" },
  icon: { width: 20, height: 20 },
  envelope: {
    position: "absolute",
    left: 1,
    top: 4,
    width: 18,
    height: 13,
    borderWidth: 1.3,
    borderColor: "#718765",
    borderRadius: 3,
    overflow: "hidden",
  },
  envelopeFold: {
    position: "absolute",
    width: 11,
    height: 11,
    top: -7,
    left: 2,
    borderRightWidth: 1.3,
    borderBottomWidth: 1.3,
    borderColor: "#718765",
    transform: [{ rotate: "45deg" }],
  },
  lockLoop: {
    position: "absolute",
    width: 10,
    height: 10,
    left: 5,
    top: 1,
    borderWidth: 1.3,
    borderColor: "#718765",
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  lockBody: {
    position: "absolute",
    width: 16,
    height: 12,
    left: 2,
    top: 8,
    borderWidth: 1.3,
    borderColor: "#718765",
    borderRadius: 3,
    backgroundColor: "#E8EDDD",
    alignItems: "center",
    justifyContent: "center",
  },
  keyhole: { width: 2, height: 4, borderRadius: 1, backgroundColor: "#718765" },
  personHead: {
    position: "absolute",
    width: 8,
    height: 8,
    left: 6,
    top: 1,
    borderWidth: 1.3,
    borderColor: "#718765",
    borderRadius: 4,
  },
  personBody: {
    position: "absolute",
    width: 16,
    height: 9,
    left: 2,
    top: 11,
    borderWidth: 1.3,
    borderColor: "#718765",
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
});
