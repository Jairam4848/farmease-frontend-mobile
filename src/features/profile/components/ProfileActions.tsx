import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";

import {
  type ProfileAction,
  profileMenu,
  profileTones,
  shortcuts,
} from "../profile-content";

export function ProfileShortcuts({
  twoColumns,
  onSelect,
}: {
  twoColumns: boolean;
  onSelect: (action: ProfileAction) => void;
}) {
  return (
    <FarmReveal delay={115} style={s.section}>
      <View style={s.shortcutGrid}>
        {shortcuts.map((action) => {
          const tone = profileTones[action.tone];
          return (
            <FarmPressable
              key={action.label}
              accessibilityRole="button"
              onPress={() => onSelect(action)}
              style={[s.shortcut, twoColumns && s.shortcutWide]}
            >
              <View
                style={[s.shortcutIcon, { backgroundColor: tone.background }]}
              >
                <FarmIcon
                  name={action.icon}
                  size={22}
                  color={tone.foreground}
                />
              </View>
              <Text style={s.shortcutLabel}>{action.label}</Text>
            </FarmPressable>
          );
        })}
      </View>
    </FarmReveal>
  );
}

export function ProfileMenu({
  onSelect,
}: {
  onSelect: (action: ProfileAction) => void;
}) {
  return (
    <FarmReveal style={s.menu} delay={140}>
      {profileMenu.map((action, index) => {
        const tone = profileTones[action.tone];
        return (
          <FarmPressable
            key={action.label}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            accessibilityHint={action.detail}
            onPress={() => onSelect(action)}
            style={[s.menuRow, index > 0 && s.menuDivider]}
          >
            <View style={[s.menuIcon, { backgroundColor: tone.background }]}>
              <FarmIcon name={action.icon} size={19} color={tone.foreground} />
            </View>
            <View style={s.menuCopy}>
              <Text style={s.menuLabel}>{action.label}</Text>
              {action.detail && (
                <Text style={s.menuDetail}>{action.detail}</Text>
              )}
            </View>
            <FarmIcon name="chevron" size={17} color={c.muted} />
          </FarmPressable>
        );
      })}
    </FarmReveal>
  );
}

export function ProfileLogout({ onPress }: { onPress: () => void }) {
  return (
    <FarmPressable
      accessibilityRole="button"
      onPress={onPress}
      style={s.logout}
    >
      <FarmIcon name="logout" size={19} color={c.clay} />
      <Text style={s.logoutLabel}>Log Out</Text>
    </FarmPressable>
  );
}

const s = StyleSheet.create({
  section: { gap: 8 },
  sectionTitle: {
    color: c.forest,
    fontFamily: farmSerif,
    fontSize: 23,
    letterSpacing: -0.35,
  },
  shortcutGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  shortcut: {
    flexBasis: "22%",
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 6,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: "#EBDFCD",
    borderRadius: 10,
  },
  shortcutWide: { flexBasis: "46%" },
  shortcutIcon: {
    width: 37,
    height: 37,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  shortcutLabel: {
    alignSelf: "stretch",
    color: c.ink,
    fontSize: 12,
    lineHeight: 15,
    textAlign: "center",
    fontWeight: "700",
  },
  menu: {
    paddingHorizontal: 10,
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: "#EBDFCD",
    borderRadius: 11,
  },
  menuRow: {
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  menuDivider: { borderTopWidth: 1, borderTopColor: "#EBDFCD" },
  menuIcon: {
    width: 35,
    height: 35,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  menuCopy: { flex: 1, gap: 2 },
  menuLabel: { color: c.ink, fontSize: 14, lineHeight: 19, fontWeight: "700" },
  menuDetail: { color: c.muted, fontSize: 12, lineHeight: 17 },
  logout: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
    backgroundColor: "#FAEDE2",
    borderWidth: 1,
    borderColor: "#ECD0BD",
    borderRadius: 8,
    padding: 10,
  },
  logoutLabel: { color: c.clay, fontSize: 15, fontWeight: "600" },
});
