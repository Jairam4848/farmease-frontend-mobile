import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  DashboardModal,
  DashboardPage,
  dashboardPageMaxWidth,
} from "@/features/dashboard/components/DashboardUI";
import {
  FarmToolbar,
  WorkspaceHeading,
} from "@/features/dashboard/components/FarmWorkspaceUI";
import { useDemoFarm } from "@/features/dashboard/demo-store";

import {
  EnquiryOverview,
  ExpertSupportCard,
  ServiceContext,
  ServiceGrid,
  ServiceHero,
  TractorFeature,
} from "../components/ServiceOverview";
import {
  SavedEnquiries,
  ServiceDirectory,
  ServiceEnquiryForm,
} from "../components/ServicePanels";
import { services, type ServiceId } from "../service-content";
import { serviceSpacing, serviceStyles as s, tileGap } from "../service-styles";

type Panel = "directory" | "saved" | ServiceId;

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
        : activeService
          ? `${activeService.label} enquiry`
          : "Service enquiry";
  const details = activeService ? (drafts[activeService.id] ?? "") : "";
  const pageWidth = Math.max(
    0,
    Math.min(width - insets.left - insets.right, dashboardPageMaxWidth) -
      serviceSpacing.horizontalPadding * 2,
  );
  const fourColumnTileWidth = Math.floor((pageWidth - tileGap * 3) / 4);
  const columns = fourColumnTileWidth >= 10 + 57 * fontScale ? 4 : 2;
  const tileWidth = Math.floor((pageWidth - tileGap * (columns - 1)) / columns);
  const stackedHero = pageWidth < 280 || fontScale > 1.2;
  const stackedFeature = pageWidth < 270 || fontScale > 1.35;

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
        subtitle="Plan your farm work"
        pendingCount={tasks.filter((task) => !task.done).length}
      />
      <ServiceContext />
      <ServiceHero
        stacked={stackedHero}
        onExplore={() => openPanel("directory")}
      />

      <View style={s.section}>
        <WorkspaceHeading
          title="Our services"
          action="View all"
          onAction={() => openPanel("directory")}
        />
        <ServiceGrid tileWidth={tileWidth} onSelect={openPanel} />
      </View>

      <EnquiryOverview
        count={enquiries.length}
        onView={() => openPanel("saved")}
      />
      {showSavedNotice && (
        <Text accessibilityLiveRegion="polite" style={s.notice}>
          Enquiry saved in your demo farm.
        </Text>
      )}

      <View style={s.section}>
        <WorkspaceHeading title="Featured service" />
        <TractorFeature
          stacked={stackedFeature}
          onView={() => openPanel("Tractor")}
        />
      </View>

      <ExpertSupportCard onView={() => openPanel("Expert support")} />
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
