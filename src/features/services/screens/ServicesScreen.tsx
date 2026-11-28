import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  DashboardModal,
  DashboardPage,
  dashboardPageMaxWidth,
} from "@/features/dashboard/components/DashboardUI";
import { FarmReveal } from "@/features/dashboard/components/FarmMotion";
import {
  FarmToolbar,
  WorkspaceHeading,
} from "@/features/dashboard/components/FarmWorkspaceUI";
import { useDemoFarm } from "@/features/dashboard/demo-store";

import {
  EnquiryOverview,
  ServiceGrid,
  ServiceHero,
} from "../components/ServiceOverview";
import {
  JobPlanner,
  SavedEnquiries,
  ServiceDirectory,
  ServiceEnquiryForm,
} from "../components/ServicePanels";
import {
  serviceGroups,
  services,
  type FarmJobPlan,
  type ServiceId,
} from "../service-content";
import { serviceSpacing, serviceStyles as s, tileGap } from "../service-styles";

type Panel = "directory" | "saved" | "plan" | ServiceId;

export function ServicesScreen() {
  const { service } = useLocalSearchParams<{ service?: string }>();
  const { tasks, enquiries, addEnquiry } = useDemoFarm();
  const { width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [drafts, setDrafts] = useState<Partial<Record<ServiceId, string>>>({});
  const [invalidService, setInvalidService] = useState<ServiceId | null>(null);
  const [showSavedNotice, setShowSavedNotice] = useState(false);

  const deepLinkedService = services.find((item) => item.id === service);
  const activePanel = deepLinkedService?.id ?? panel;
  const activeService = services.find((item) => item.id === activePanel);
  const title =
    activePanel === "directory"
      ? "All services"
      : activePanel === "saved"
        ? "Saved enquiries"
        : activePanel === "plan"
          ? "Plan a farm job"
          : activeService
            ? `${activeService.label} enquiry`
            : "Service enquiry";
  const details = activeService ? (drafts[activeService.id] ?? "") : "";
  const pageWidth = Math.max(
    0,
    Math.min(width - insets.left - insets.right, dashboardPageMaxWidth) -
      serviceSpacing.horizontalPadding * 2,
  );
  const columns =
    pageWidth >= 465 && fontScale <= 1.15
      ? 3
      : pageWidth >= 265 && fontScale <= 1.4
        ? 2
        : 1;
  const tileWidth = Math.floor((pageWidth - tileGap * (columns - 1)) / columns);

  function openPanel(nextPanel: Panel) {
    setInvalidService(null);
    setPanel(nextPanel);
  }

  function closePanel() {
    setPanel(null);
    setInvalidService(null);
    if (service !== undefined) router.setParams({ service: undefined });
  }

  function updateDetails(value: string) {
    if (!activeService) return;
    setDrafts((current) => ({ ...current, [activeService.id]: value }));
    setInvalidService(null);
  }

  function startPlan(plan: FarmJobPlan) {
    setDrafts((current) =>
      current[plan.service]?.trim()
        ? current
        : { ...current, [plan.service]: plan.draft },
    );
    openPanel(plan.service);
  }

  function saveEnquiry() {
    if (!activeService) return;

    const cleanedDetails = details.trim();
    if (cleanedDetails.length < 5) {
      setInvalidService(activeService.id);
      return;
    }

    addEnquiry({ service: activeService.id, details: cleanedDetails });
    setDrafts((current) => ({ ...current, [activeService.id]: "" }));
    setShowSavedNotice(true);
    closePanel();
  }

  return (
    <DashboardPage
      compact
      animateEntrance={false}
      contentSpacing={serviceSpacing}
    >
      <FarmToolbar
        title="Services"
        subtitle="Equipment & farm support"
        pendingCount={tasks.filter((task) => !task.done).length}
      />
      <FarmReveal>
        <ServiceHero
          onPlan={() => openPanel("plan")}
          onExplore={() => openPanel("directory")}
        />
      </FarmReveal>

      <FarmReveal delay={60} style={s.section} animateLayout>
        <EnquiryOverview
          count={enquiries.length}
          onView={() => openPanel("saved")}
        />
        {showSavedNotice && (
          <FarmReveal>
            <Text accessibilityLiveRegion="polite" style={s.notice}>
              Enquiry saved to your demo log.
            </Text>
          </FarmReveal>
        )}
      </FarmReveal>

      {serviceGroups.map((group, index) => (
        <FarmReveal
          key={group.title}
          delay={120 + index * 65}
          style={s.section}
        >
          <WorkspaceHeading title={group.title} />
          <Text style={s.panelCopy}>{group.description}</Text>
          <ServiceGrid
            ids={group.ids}
            tileWidth={tileWidth}
            onSelect={openPanel}
          />
        </FarmReveal>
      ))}

      <DashboardModal
        title={title}
        visible={activePanel !== null}
        onClose={closePanel}
      >
        {activePanel === "directory" && (
          <ServiceDirectory onSelect={openPanel} />
        )}
        {activePanel === "saved" && (
          <SavedEnquiries
            enquiries={enquiries}
            onExplore={() => openPanel("directory")}
          />
        )}
        {activePanel === "plan" && <JobPlanner onSelect={startPlan} />}
        {activeService && (
          <ServiceEnquiryForm
            description={activeService.detail}
            details={details}
            error={
              invalidService === activeService.id
                ? "Add a little detail about what you need."
                : undefined
            }
            onChange={updateDetails}
            onSave={saveEnquiry}
          />
        )}
      </DashboardModal>
    </DashboardPage>
  );
}
