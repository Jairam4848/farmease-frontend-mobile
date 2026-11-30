import { Text, View } from "react-native";
import { router } from "expo-router";
import {
  wildlifeIncident,
  wildlifeIncidentRoute,
} from "@/features/home/alert-content";

import {
  DashboardPage,
  DemoNote,
  FarmButton,
  dashboardStyles as ui,
} from "../components/DashboardUI";
import { FarmIcon } from "../components/FarmIcon";
import { FarmToolbar } from "../components/FarmWorkspaceUI";
import { useDemoFarm } from "../demo-store";
import { farmColors as c } from "../theme";

export function NotificationsScreen() {
  const { tasks } = useDemoFarm();
  const pending = tasks.filter((task) => !task.done);
  return (
    <DashboardPage
      toolbar={<FarmToolbar title="FarmEase" pendingCount={pending.length} />}
      title="A gentle"
      accent="reminder."
      eyebrow="FARM REMINDERS / KEEP GROWING"
    >
      <Text style={ui.body}>
        A few small things to keep your season moving.
      </Text>
      <View style={ui.card}>
        <Text style={ui.title}>{wildlifeIncident.title}</Text>
        <Text style={ui.body}>Sample crop protection alert · After dark</Text>
        <FarmButton
          title="Open incident"
          onPress={() =>
            router.navigate(wildlifeIncidentRoute(wildlifeIncident.id))
          }
        />
      </View>
      {pending.length === 0 ? (
        <View style={ui.card}>
          <FarmIcon name="check" color={c.forest} size={30} />
          <Text style={ui.title}>All caught up.</Text>
          <Text style={ui.body}>Your demo fieldnotes are complete.</Text>
        </View>
      ) : (
        pending.map((task) => (
          <View key={task.id} style={ui.card}>
            <View style={ui.row}>
              <Text style={ui.title}>{task.title}</Text>
              <FarmIcon name="bell" color={c.clay} size={19} />
            </View>
            <Text style={ui.body}>
              {task.crop} · {task.time}
            </Text>
          </View>
        ))
      )}
      <FarmButton
        title="Open my fieldnotes"
        onPress={() => router.navigate("/(tabs)/farm")}
      />
      <DemoNote>
        Task reminders reflect your demo activities. The wildlife alert is a
        sample incident.
      </DemoNote>
    </DashboardPage>
  );
}
