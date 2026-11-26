import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import {
  DashboardModal,
  DashboardPage,
  DemoNote,
} from "../components/DashboardUI";
import { FarmIcon } from "../components/FarmIcon";
import {
  FarmToolbar,
  WorkspaceAction,
  WorkspaceHeading,
  workspaceStyles,
} from "../components/FarmWorkspaceUI";
import { TaskList } from "../components/TaskList";
import { crops, useDemoFarm } from "../demo-store";
import { serviceRoute } from "../home-content";
import { farmColors as c } from "../theme";

type Crop = (typeof crops)[number];
type Panel = "rotation" | "irrigation" | "insights" | Crop["id"];

const farmPhoto = require("../../../../assets/images/farm/tractor-field.jpg");
const irrigationPhoto = require("../../../../assets/images/farm/field-irrigation.jpg");
const cropPhotos = {
  maize: require("../../../../assets/images/home/maize.jpg"),
  cotton: require("../../../../assets/images/home/cotton.jpg"),
};

const totalAcres = crops.reduce((sum, crop) => sum + crop.acres, 0);
const estimatedYield = crops.reduce(
  (sum, crop) => sum + crop.estimateTonnes,
  0,
);
const averageProgress = Math.round(
  crops.reduce((sum, crop) => sum + crop.progress, 0) / crops.length,
);

const summaryStats = [
  { label: "Acres", value: String(totalAcres) },
  { label: "Crops", value: String(crops.length) },
  { label: "Estimated yield", value: `${estimatedYield} t` },
];

const panelTitles: Record<Panel, string> = {
  rotation: "Crop rotation",
  irrigation: "Irrigation management",
  insights: "Farm insights",
  maize: "Maize",
  cotton: "Cotton",
};

function CropProgress({
  crop,
  divider,
  compact,
  onPress,
}: {
  crop: Crop;
  divider: boolean;
  compact: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${crop.name}, ${crop.stage}, ${crop.progress}% of demo cycle`}
      accessibilityHint="Opens field details"
      onPress={onPress}
      style={({ pressed }) => [
        s.cropRow,
        divider && s.divider,
        pressed && workspaceStyles.pressed,
      ]}
    >
      <Image
        source={cropPhotos[crop.id]}
        contentFit="cover"
        accessible={false}
        style={[s.cropImage, compact && s.compactCropImage]}
      />
      <View style={s.cropCopy}>
        <Text style={s.cropName}>{crop.name}</Text>
        <Text style={s.cropMeta}>
          {crop.field} · {crop.acres} acres
        </Text>
        <Text style={s.cropMeta}>{crop.stage}</Text>
        <View style={s.progress}>
          <View style={s.progressTrack}>
            <View
              style={[
                s.progressFill,
                {
                  width: `${crop.progress}%`,
                  backgroundColor: crop.id === "maize" ? c.forest : c.clay,
                },
              ]}
            />
          </View>
          <Text style={s.progressLabel}>{crop.progress}%</Text>
        </View>
      </View>
      <FarmIcon name="chevron" size={16} color={c.forest} />
    </Pressable>
  );
}

export function FarmScreen() {
  const [panel, setPanel] = useState<Panel | null>(null);
  const { tasks, listings, enquiries } = useDemoFarm();
  const { width, fontScale } = useWindowDimensions();
  const completed = tasks.filter((task) => task.done).length;
  const selectedCrop = crops.find((crop) => crop.id === panel);
  const showPhoto = width >= 345 && fontScale <= 1.2;
  const stackMetrics = fontScale > 1.45 || (width < 360 && fontScale > 1.2);
  const compactCrop = width < 345 || fontScale > 1.3;
  const insights = [
    { title: "Average cycle progress", value: `${averageProgress}%` },
    { title: "Tasks completed", value: `${completed}/${tasks.length}` },
    { title: "Market listings", value: String(listings.length) },
    { title: "Service enquiries", value: String(enquiries.length) },
  ];

  return (
    <DashboardPage compact animateEntrance={false}>
      <FarmToolbar title="My Farm" pendingCount={tasks.length - completed} />

      <View style={s.summary}>
        <View style={s.summaryHeader}>
          <View style={s.summaryCopy}>
            <View style={s.location}>
              <FarmIcon name="pin" color={c.lime} size={16} />
              <Text style={s.locationLabel}>Warangal, Telangana</Text>
            </View>
            <Text style={s.demoLabel}>Demo farm</Text>
          </View>
          {showPhoto && (
            <Image
              source={farmPhoto}
              contentFit="cover"
              contentPosition="right"
              accessible={false}
              style={s.summaryPhoto}
            />
          )}
        </View>
        <View style={[s.metrics, stackMetrics && s.metricsStack]}>
          {summaryStats.map((item, index) => (
            <View
              key={item.label}
              style={[
                stackMetrics ? s.metricInline : s.metric,
                index > 0 &&
                  (stackMetrics ? s.metricTopBorder : s.metricLeftBorder),
              ]}
            >
              <Text style={s.metricValue}>{item.value}</Text>
              <Text
                style={[s.metricLabel, stackMetrics && s.metricLabelInline]}
              >
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={s.section}>
        <View style={s.taskHeader}>
          <Text accessibilityRole="header" style={s.taskTitle}>
            Farm tasks
          </Text>
          <Text style={s.taskCount}>
            {completed} of {tasks.length} done
          </Text>
        </View>
        <TaskList />
      </View>

      <View style={s.section}>
        <WorkspaceHeading title="Crop progress" />
        <View style={workspaceStyles.list}>
          {crops.map((crop, index) => (
            <CropProgress
              key={crop.id}
              crop={crop}
              divider={index > 0}
              compact={compactCrop}
              onPress={() => setPanel(crop.id)}
            />
          ))}
        </View>
      </View>

      <View style={s.section}>
        <WorkspaceHeading title="Farm tools" />
        <View style={workspaceStyles.list}>
          <WorkspaceAction
            icon="rotation"
            title="Crop rotation"
            detail="Review the crop in each field"
            onPress={() => setPanel("rotation")}
          />
          <WorkspaceAction
            icon="drop"
            title="Irrigation management"
            detail="Check soil moisture"
            divider
            onPress={() => setPanel("irrigation")}
          />
          <WorkspaceAction
            icon="shield"
            title="Crop protection"
            detail="Get expert support"
            tone={c.peach}
            divider
            onPress={() => router.navigate(serviceRoute("Expert support"))}
          />
        </View>
      </View>

      <View style={s.section}>
        <WorkspaceHeading
          title="Farm insights"
          action="View details"
          onAction={() => setPanel("insights")}
        />
        <View style={s.insightPreview}>
          {insights.slice(0, 2).map((item) => (
            <View key={item.title} style={s.insightStat}>
              <Text style={s.insightNumber}>{item.value}</Text>
              <Text style={s.insightLabel}>{item.title}</Text>
            </View>
          ))}
        </View>
      </View>

      <DemoNote />

      <DashboardModal
        title={panel ? panelTitles[panel] : ""}
        visible={panel !== null}
        onClose={() => setPanel(null)}
      >
        {selectedCrop && (
          <>
            <Image
              source={cropPhotos[selectedCrop.id]}
              contentFit="cover"
              accessible={false}
              style={s.detailImage}
            />
            <View style={s.detailCard}>
              <Text style={s.cropName}>
                {selectedCrop.field} · {selectedCrop.acres} acres
              </Text>
              <Text style={s.detailText}>
                {selectedCrop.stage} · {selectedCrop.progress}% of demo cycle
              </Text>
              <Text style={s.detailText}>
                Illustrative harvest estimate: {selectedCrop.estimateTonnes}{" "}
                tonnes
              </Text>
            </View>
            <Text style={s.detailText}>{selectedCrop.note}</Text>
            <DemoNote>Example crop record for planning practice.</DemoNote>
          </>
        )}
        {panel === "rotation" && (
          <>
            <Text style={s.detailText}>
              Review what grew in each field this season before planning the
              next crop.
            </Text>
            <View style={workspaceStyles.list}>
              {crops.map((crop, index) => (
                <WorkspaceAction
                  key={crop.id}
                  icon="sprout"
                  title={crop.name}
                  detail={crop.field}
                  divider={index > 0}
                  onPress={() => setPanel(crop.id)}
                />
              ))}
            </View>
          </>
        )}
        {panel === "irrigation" && (
          <>
            <Image
              source={irrigationPhoto}
              contentFit="cover"
              accessible={false}
              style={s.detailImage}
            />
            <Text style={s.detailText}>
              Mark your scheduled soil moisture check when you finish it.
            </Text>
            <TaskList taskId="moisture" />
          </>
        )}
        {panel === "insights" && (
          <>
            <Text style={s.detailText}>
              These figures come from the records in your demo farm.
            </Text>
            <View style={workspaceStyles.list}>
              {insights.map((item, index) => (
                <View
                  key={item.title}
                  style={[s.insightDetail, index > 0 && s.divider]}
                >
                  <Text style={s.insightLabel}>{item.title}</Text>
                  <Text style={s.detailValue}>{item.value}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </DashboardModal>
    </DashboardPage>
  );
}

const s = StyleSheet.create({
  summary: {
    borderRadius: 22,
    backgroundColor: c.forest,
    padding: 13,
    gap: 10,
  },
  summaryHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  summaryCopy: { flex: 1, gap: 5 },
  location: { flexDirection: "row", alignItems: "center", gap: 6 },
  locationLabel: {
    color: c.white,
    fontSize: 16,
    fontWeight: "700",
    flexShrink: 1,
  },
  demoLabel: { color: c.lime, fontSize: 12, fontWeight: "600" },
  summaryPhoto: {
    width: 88,
    height: 49,
    borderRadius: 10,
    backgroundColor: c.ink,
  },
  metrics: {
    flexDirection: "row",
    backgroundColor: c.ink,
    borderRadius: 13,
    paddingVertical: 9,
  },
  metricsStack: {
    flexDirection: "column",
    paddingHorizontal: 10,
    paddingVertical: 1,
  },
  metric: { flex: 1, paddingHorizontal: 9, gap: 2 },
  metricInline: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    gap: 8,
  },
  metricLeftBorder: { borderLeftWidth: 1, borderLeftColor: c.forest },
  metricTopBorder: { borderTopWidth: 1, borderTopColor: c.forest },
  metricValue: {
    color: c.white,
    fontSize: 20,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  metricLabel: { color: c.paper, fontSize: 11, fontWeight: "600" },
  metricLabelInline: { flex: 1 },
  section: { gap: 5 },
  taskHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 36,
  },
  taskTitle: {
    flex: 1,
    color: c.ink,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  taskCount: {
    maxWidth: "46%",
    color: c.forest,
    fontSize: 12,
    fontWeight: "700",
    backgroundColor: c.lime,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
  },
  cropRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 90,
    gap: 10,
    paddingVertical: 10,
  },
  divider: { borderTopWidth: 1, borderColor: c.line },
  cropImage: {
    width: 64,
    height: 62,
    borderRadius: 11,
    backgroundColor: c.sage,
  },
  compactCropImage: { width: 48, height: 49 },
  cropCopy: { flex: 1, gap: 2 },
  cropName: { color: c.ink, fontSize: 15, fontWeight: "800" },
  cropMeta: { color: c.forest, fontSize: 12, fontWeight: "500" },
  progress: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 1,
  },
  progressTrack: {
    height: 5,
    backgroundColor: c.sage,
    flex: 1,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 4 },
  progressLabel: {
    color: c.forest,
    fontSize: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  insightPreview: { flexDirection: "row", gap: 8 },
  insightStat: {
    flex: 1,
    backgroundColor: c.sage,
    borderRadius: 15,
    padding: 12,
    gap: 3,
  },
  insightNumber: {
    color: c.forest,
    fontSize: 22,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  insightLabel: {
    color: c.ink,
    fontSize: 13,
    fontWeight: "600",
    flexShrink: 1,
  },
  detailImage: {
    width: "100%",
    aspectRatio: 2.5,
    borderRadius: 15,
    backgroundColor: c.sage,
  },
  detailCard: {
    padding: 12,
    gap: 8,
    borderRadius: 14,
    backgroundColor: c.white,
  },
  detailText: { color: c.ink, fontSize: 14, lineHeight: 21 },
  insightDetail: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
    gap: 8,
    paddingVertical: 8,
  },
  detailValue: { color: c.forest, fontSize: 15, fontWeight: "800" },
});
