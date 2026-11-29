import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";

import {
  DashboardModal,
  DashboardPage,
  DemoNote,
  FarmButton,
} from "../components/DashboardUI";
import { FarmIcon } from "../components/FarmIcon";
import { FarmPressable, FarmReveal } from "../components/FarmMotion";
import { FarmTaskForm } from "../components/FarmTaskForm";
import {
  FarmToolbar,
  WorkspaceAction,
  WorkspaceHeading,
  workspaceStyles,
} from "../components/FarmWorkspaceUI";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import { RegisteredParcels } from "../components/RegisteredParcels";
import { TaskList, type TaskStatus } from "../components/TaskList";
import { crops, type FarmTask, useDemoFarm } from "../demo-store";
import { serviceRoute } from "../home-content";
import { farmColors as c, farmSerif } from "../theme";

type Crop = (typeof crops)[number];
type Panel = "rotation" | "irrigation" | "insights" | "task" | Crop["id"];

const farmPhoto = require("../../../../assets/images/farm/tractor-field.jpg");
const irrigationPhoto = require("../../../../assets/images/farm/field-irrigation.jpg");
const pageSpacing = { horizontalPadding: 18, topPadding: 12, sectionGap: 24 };
const taskStatuses: TaskStatus[] = ["All", "To do", "Done"];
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
  task: "Add a farm task",
  maize: "Maize",
  cotton: "Cotton",
};

function CropProgress({
  crop,
  compact,
  onPress,
}: {
  crop: Crop;
  compact: boolean;
  onPress: () => void;
}) {
  return (
    <FarmPressable
      accessibilityRole="button"
      accessibilityLabel={`${crop.name}, ${crop.stage}, ${crop.progress}% of demo cycle`}
      accessibilityHint="Opens field details"
      onPress={onPress}
      style={[s.cropRow, { backgroundColor: crop.tone }]}
    >
      <Image
        source={cropPhotos[crop.id]}
        contentFit="cover"
        accessible={false}
        style={[s.cropImage, compact && s.compactCropImage]}
      />
      <View style={s.cropCopy}>
        <Text style={s.cropMeta}>
          {crop.field} · {crop.acres} acres
        </Text>
        <Text style={s.cropName}>{crop.name}</Text>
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
    </FarmPressable>
  );
}

export function FarmScreen() {
  const { account } = useOnboardingFlow();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [taskField, setTaskField] = useState<string>();
  const [taskStatus, setTaskStatus] = useState<TaskStatus>("All");
  const [taskNotice, setTaskNotice] = useState("");
  const { tasks, addTask, listings, enquiries } = useDemoFarm();
  const { width, fontScale } = useWindowDimensions();
  const completed = tasks.filter((task) => task.done).length;
  const selectedCrop = crops.find((crop) => crop.id === panel);
  const stackMetrics =
    fontScale > 1.42 || width < 320 || (width < 360 && fontScale > 1.18);
  const compactCrop = width < 370 || fontScale > 1.25;
  const showPhoto = width > 345 && fontScale <= 1.3;
  const insights = [
    { title: "Average cycle progress", value: `${averageProgress}%` },
    { title: "Tasks completed", value: `${completed}/${tasks.length}` },
    { title: "Market listings", value: String(listings.length) },
    { title: "Service enquiries", value: String(enquiries.length) },
  ];

  function openTask(crop?: Crop) {
    setTaskField(crop ? `${crop.name} · ${crop.field}` : undefined);
    setPanel("task");
  }

  function saveTask(task: Pick<FarmTask, "title" | "crop" | "time">) {
    addTask(task);
    setTaskStatus("All");
    setTaskNotice(`Task added: ${task.title}`);
    setPanel(null);
  }

  return (
    <DashboardPage compact animateEntrance={false} contentSpacing={pageSpacing}>
      <FarmToolbar title="My Farm" pendingCount={tasks.length - completed} />
      <RegisteredParcels parcels={account?.parcels ?? []} />

      <FarmReveal style={s.summary}>
        <View style={s.summaryHeader}>
          <View style={s.summaryCopy}>
            <Text accessibilityRole="header" style={s.ledgerTitle}>
              Field ledger
            </Text>
            <View style={s.location}>
              <FarmIcon name="pin" color={c.forest} size={15} />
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
      </FarmReveal>

      <FarmReveal style={s.section} delay={65}>
        <WorkspaceHeading title="Growing now" />
        <View style={s.cropRows}>
          {crops.map((crop) => (
            <CropProgress
              key={crop.id}
              crop={crop}
              compact={compactCrop}
              onPress={() => setPanel(crop.id)}
            />
          ))}
        </View>
      </FarmReveal>

      <FarmReveal style={s.section} delay={120} animateLayout>
        <WorkspaceHeading
          title="Farm tasks"
          action="Add task"
          onAction={() => openTask()}
        />
        <View style={s.taskControls}>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Filter farm tasks"
            style={s.taskFilters}
          >
            {taskStatuses.map((status) => (
              <FarmPressable
                key={status}
                accessibilityRole="radio"
                accessibilityState={{ checked: taskStatus === status }}
                onPress={() => setTaskStatus(status)}
                style={[s.taskFilter, taskStatus === status && s.activeFilter]}
              >
                <Text
                  style={[
                    s.filterLabel,
                    taskStatus === status && s.activeFilterLabel,
                  ]}
                >
                  {status}
                </Text>
              </FarmPressable>
            ))}
          </View>
          <Text style={s.taskCount}>
            {completed} of {tasks.length} done
          </Text>
        </View>
        {taskNotice !== "" && (
          <FarmReveal key={taskNotice}>
            <Text style={s.taskNotice} accessibilityLiveRegion="polite">
              {taskNotice}
            </Text>
          </FarmReveal>
        )}
        <TaskList status={taskStatus} />
      </FarmReveal>

      <FarmReveal style={s.section}>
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
      </FarmReveal>

      <FarmReveal style={s.section}>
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
      </FarmReveal>

      <DemoNote />

      <DashboardModal
        title={panel ? panelTitles[panel] : ""}
        visible={panel !== null}
        onClose={() => setPanel(null)}
      >
        {panel === "task" && (
          <FarmTaskForm initialField={taskField} onSave={saveTask} />
        )}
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
            <FarmButton
              title="Add a follow-up task"
              onPress={() => openTask(selectedCrop)}
            />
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
    borderRadius: 23,
    backgroundColor: "#F1E7D3",
    borderWidth: 1,
    borderColor: "#DECFB6",
    overflow: "hidden",
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  summaryCopy: { flex: 1, gap: 5 },
  ledgerTitle: {
    color: c.forest,
    fontFamily: farmSerif,
    fontSize: 36,
    letterSpacing: -1.2,
  },
  location: { flexDirection: "row", alignItems: "center", gap: 5 },
  locationLabel: {
    flexShrink: 1,
    color: c.forest,
    fontSize: 13,
    fontWeight: "600",
  },
  demoLabel: { color: "#68563D", fontSize: 12, fontWeight: "600" },
  summaryPhoto: {
    width: "31%",
    height: 110,
    borderRadius: 12,
    backgroundColor: c.sage,
  },
  metrics: {
    flexDirection: "row",
    backgroundColor: c.forest,
    paddingVertical: 13,
    paddingHorizontal: 5,
  },
  metricsStack: {
    flexDirection: "column",
    paddingHorizontal: 16,
    paddingVertical: 5,
  },
  metric: { flex: 1, paddingHorizontal: 10, alignItems: "center", gap: 2 },
  metricInline: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    gap: 10,
  },
  metricLeftBorder: { borderLeftWidth: 1, borderLeftColor: "#61806B" },
  metricTopBorder: { borderTopWidth: 1, borderTopColor: "#61806B" },
  metricValue: {
    color: c.white,
    fontFamily: farmSerif,
    fontSize: 27,
    fontVariant: ["tabular-nums"],
  },
  metricLabel: {
    color: "#EDF0D8",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  metricLabelInline: { flex: 1, textAlign: "left" },
  section: { gap: 9 },
  taskControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  taskFilters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 3,
    padding: 3,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  taskFilter: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  activeFilter: { backgroundColor: c.forest },
  filterLabel: { color: c.forest, fontSize: 13, fontWeight: "700" },
  activeFilterLabel: { color: c.white },
  taskCount: {
    color: c.forest,
    fontSize: 13,
    fontWeight: "700",
    paddingVertical: 5,
  },
  taskNotice: {
    color: c.forest,
    backgroundColor: c.sage,
    padding: 11,
    borderRadius: 11,
    fontSize: 14,
  },
  cropRows: { gap: 8 },
  cropRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 114,
    gap: 12,
    padding: 11,
    borderRadius: 17,
  },
  divider: { borderTopWidth: 1, borderColor: c.line },
  cropImage: {
    width: 79,
    height: 84,
    borderRadius: 11,
    backgroundColor: c.sage,
  },
  compactCropImage: { width: 52, height: 60 },
  cropCopy: { flex: 1, gap: 3 },
  cropName: {
    color: c.ink,
    fontFamily: farmSerif,
    fontSize: 23,
    letterSpacing: -0.35,
  },
  cropMeta: { color: c.forest, fontSize: 13, fontWeight: "500" },
  progress: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  progressTrack: {
    height: 6,
    backgroundColor: c.white,
    flex: 1,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 4 },
  progressLabel: {
    color: c.forest,
    fontSize: 13,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  insightPreview: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  insightStat: {
    flex: 1,
    backgroundColor: c.sage,
    borderRadius: 15,
    padding: 14,
    gap: 4,
  },
  insightNumber: {
    color: c.forest,
    fontFamily: farmSerif,
    fontSize: 28,
    fontVariant: ["tabular-nums"],
  },
  insightLabel: {
    color: c.ink,
    fontSize: 14,
    fontWeight: "600",
    flexShrink: 1,
  },
  detailImage: {
    width: "100%",
    aspectRatio: 2.6,
    borderRadius: 15,
    backgroundColor: c.sage,
  },
  detailCard: {
    padding: 13,
    gap: 5,
    borderRadius: 14,
    backgroundColor: c.white,
  },
  detailText: { color: c.ink, fontSize: 15, lineHeight: 22 },
  insightDetail: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 54,
    gap: 8,
    paddingVertical: 8,
  },
  detailValue: { color: c.forest, fontSize: 16, fontWeight: "700" },
});
