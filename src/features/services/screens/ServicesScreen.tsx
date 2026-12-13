import { Image } from "expo-image";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  DashboardModal,
  DashboardPage,
} from "@/features/dashboard/components/DashboardUI";
import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { FarmToolbar } from "@/features/dashboard/components/FarmWorkspaceUI";
import { useDemoFarm } from "@/features/dashboard/demo-store";
import { farmSerif } from "@/features/dashboard/theme";

import {
  JobPlanner,
  SavedEnquiries,
  ServiceDirectory,
  ServiceEnquiryForm,
} from "../components/ServicePanels";
import {
  services,
  tractorPhoto,
  type FarmJobPlan,
  type ServiceId,
} from "../service-content";

const destinations: Partial<Record<ServiceId, string>> = {
  Labour: "labour",
  Tractor: "tractor",
  Machinery: "machinery",
  Storage: "cold-storage",
  Transport: "transport",
  Supplies: "inputs",
  Warehouse: "warehouses",
};

const titles: Partial<Record<ServiceId, string>> = {
  Labour: "Agricultural labor",
  Machinery: "Machinery rental",
  Supplies: "Seeds & fertilizers",
  Warehouse: "Warehouses",
};

const serviceRows = [
  {
    title: "Field work",
    tone: "#D9E9E5",
    ids: ["Labour", "Tractor", "Machinery", "Supplies"],
  },
  {
    title: "Move & store",
    tone: "#F5E8BD",
    ids: ["Transport", "Storage", "Warehouse"],
  },
] as const satisfies readonly {
  title: string;
  tone: string;
  ids: readonly ServiceId[];
}[];

const settings = { horizontalPadding: 13, topPadding: 8, sectionGap: 11 };

type Panel = "directory" | "saved" | "plan" | ServiceId;

function openBooking(section: string) {
  router.push({
    pathname: "/(tabs)/booking/[section]",
    params: { section },
  } as Href);
}

export function ServicesScreen() {
  const { service } = useLocalSearchParams<{ service?: string }>();
  const { tasks, enquiries, addEnquiry } = useDemoFarm();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [drafts, setDrafts] = useState<Partial<Record<ServiceId, string>>>({});
  const [invalidService, setInvalidService] = useState<ServiceId | null>(null);
  const [showSavedNotice, setShowSavedNotice] = useState(false);
  const deepLinkedService = services.find((item) => item.id === service);
  const linkedBooking = deepLinkedService && destinations[deepLinkedService.id];
  const lastLinkedBooking = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!linkedBooking) {
      lastLinkedBooking.current = undefined;
      return;
    }
    if (lastLinkedBooking.current === linkedBooking) return;
    lastLinkedBooking.current = linkedBooking;
    router.setParams({ service: undefined });
    openBooking(linkedBooking);
  }, [linkedBooking]);

  const activePanel = linkedBooking ? panel : (deepLinkedService?.id ?? panel);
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

  function openPanel(nextPanel: Panel) {
    setInvalidService(null);
    setPanel(nextPanel);
  }

  function openService(id: ServiceId) {
    const section = destinations[id];
    if (section) {
      setPanel(null);
      openBooking(section);
    } else {
      openPanel(id);
    }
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
    <DashboardPage compact animateEntrance={false} contentSpacing={settings}>
      <FarmToolbar
        title="FarmEase"
        dense
        pendingCount={tasks.filter((task) => !task.done).length}
      />

      <FarmReveal className="overflow-hidden rounded-[18px] border border-[#24494C] bg-[#183438]">
        <View className="relative h-[68px] overflow-hidden bg-[#34594A]">
          <Image
            source={tractorPhoto}
            contentFit="cover"
            contentPosition="right"
            style={StyleSheet.absoluteFill}
            accessible={false}
          />
        </View>
        <View className="gap-1.5 px-3 py-2.5">
          <Text
            accessibilityRole="header"
            className="text-[24px] leading-[28px] text-[#FFF9EB]"
            style={styles.heading}
          >
            Farm services
          </Text>
          <Text className="text-[12px] leading-[16px] text-[#D2E3DB]">
            Book crews, equipment and storage with sample providers.
          </Text>
          <View className="flex-row flex-wrap gap-x-2 gap-y-1">
            <FarmPressable
              className="min-h-[44px] flex-1 flex-row items-center justify-center gap-1.5 rounded-[10px] bg-[#E5EDAA] px-2"
              onPress={() => openBooking("bookings")}
              accessibilityRole="button"
            >
              <FarmIcon name="clipboard" size={15} color="#183438" />
              <Text className="shrink text-[13px] font-semibold text-[#183438]">
                My bookings
              </Text>
            </FarmPressable>
            <FarmPressable
              className="min-h-[44px] flex-row items-center justify-center gap-1 rounded-[10px] border border-[#527475] px-2"
              onPress={() => openPanel("directory")}
              accessibilityRole="button"
            >
              <Text className="shrink text-[13px] font-medium text-[#FFF9EB]">
                All services
              </Text>
              <FarmIcon name="chevron" size={14} color="#E5EDAA" />
            </FarmPressable>
          </View>
        </View>
      </FarmReveal>

      {serviceRows.map(({ title: groupTitle, ids, tone }, index) => (
        <FarmReveal
          key={groupTitle}
          delay={45 + index * 45}
          className="gap-1.5"
        >
          <Text
            accessibilityRole="header"
            className="text-[16px] font-semibold leading-5 text-[#183438]"
          >
            {groupTitle}
          </Text>
          <View className="overflow-hidden rounded-[14px] border border-[#D9DFD3] bg-[#FFFDF4]">
            {ids.map((id, index) => {
              const item = services.find((candidate) => candidate.id === id);
              if (!item) return null;
              return (
                <FarmPressable
                  key={id}
                  accessibilityRole="button"
                  onPress={() => openService(id)}
                  className="min-h-[46px] flex-row items-center gap-2 px-2.5 py-1.5"
                  style={index ? styles.divider : undefined}
                >
                  <View
                    className="h-[31px] w-[34px] shrink-0 items-center justify-center rounded-[8px]"
                    style={{ backgroundColor: tone }}
                  >
                    <FarmIcon name={item.icon} size={17} color="#24494C" />
                  </View>
                  <Text className="min-w-0 flex-1 text-[13px] font-medium leading-[17px] text-[#183438]">
                    {titles[id] ?? item.label}
                  </Text>
                  <FarmIcon name="chevron" size={14} color="#436061" />
                </FarmPressable>
              );
            })}
          </View>
        </FarmReveal>
      ))}

      <FarmReveal delay={130} className="gap-1.5">
        <Text
          accessibilityRole="header"
          className="text-[16px] font-semibold leading-5 text-[#183438]"
        >
          Help & planning
        </Text>
        <View className="flex-row flex-wrap gap-1.5">
          {[
            { label: "Plan a job", icon: "briefcase", panel: "plan" },
            {
              label: "Expert support",
              icon: "sprout",
              panel: "Expert support",
            },
            {
              label: `Saved enquiries (${enquiries.length})`,
              icon: "bookmark",
              panel: "saved",
            },
          ].map((action) => (
            <FarmPressable
              key={action.panel}
              accessibilityRole="button"
              onPress={() => openPanel(action.panel as Panel)}
              className="min-h-[44px] flex-row items-center gap-1.5 rounded-[10px] border border-[#D5DFD5] bg-[#EFF2E7] px-2"
            >
              <FarmIcon
                name={action.icon as FarmIconName}
                size={15}
                color="#24494C"
              />
              <Text className="shrink text-[12px] font-medium text-[#24494C]">
                {action.label}
              </Text>
            </FarmPressable>
          ))}
        </View>
        {showSavedNotice && (
          <Text
            accessibilityLiveRegion="polite"
            className="text-[12px] text-[#3C5B55]"
          >
            Enquiry saved to your demo log.
          </Text>
        )}
      </FarmReveal>

      <DashboardModal
        title={title}
        visible={activePanel !== null}
        onClose={closePanel}
        compact
      >
        {activePanel === "directory" && (
          <ServiceDirectory onSelect={openService} />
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

const styles = StyleSheet.create({
  heading: { fontFamily: farmSerif },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#D9DFD3",
  },
});
