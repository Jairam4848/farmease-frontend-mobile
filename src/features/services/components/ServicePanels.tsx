import { Text, View } from "react-native";

import {
  FarmButton,
  FarmInput,
} from "@/features/dashboard/components/DashboardUI";
import {
  WorkspaceAction,
  workspaceStyles,
} from "@/features/dashboard/components/FarmWorkspaceUI";
import { type Enquiry } from "@/features/dashboard/demo-store";

import {
  jobPlans,
  services,
  type FarmJobPlan,
  type ServiceId,
} from "../service-content";
import { serviceStyles as s } from "../service-styles";

export function ServiceDirectory({
  onSelect,
}: {
  onSelect: (service: ServiceId) => void;
}) {
  return (
    <View style={workspaceStyles.list}>
      {services.map((service, index) => (
        <WorkspaceAction
          key={service.id}
          icon={service.icon}
          title={service.label}
          detail={service.detail}
          tone={service.tone}
          divider={index > 0}
          onPress={() => onSelect(service.id)}
        />
      ))}
    </View>
  );
}

export function JobPlanner({
  onSelect,
}: {
  onSelect: (plan: FarmJobPlan) => void;
}) {
  return (
    <>
      <Text style={s.panelCopy}>
        Pick a job to start an editable enquiry for your farm.
      </Text>
      <View style={workspaceStyles.list}>
        {jobPlans.map((plan, index) => (
          <WorkspaceAction
            key={plan.service}
            icon={plan.icon}
            title={plan.title}
            detail={plan.detail}
            divider={index > 0}
            onPress={() => onSelect(plan)}
          />
        ))}
      </View>
    </>
  );
}

export function ServiceEnquiryForm({
  description,
  details,
  error,
  onChange,
  onSave,
}: {
  description: string;
  details: string;
  error?: string;
  onChange: (value: string) => void;
  onSave: () => void;
}) {
  return (
    <>
      <Text style={s.panelCopy}>
        {description} Your enquiry stays in the demo.
      </Text>
      <FarmInput
        label="Your requirements"
        placeholder="Include the dates, work and quantities you need"
        value={details}
        onChangeText={onChange}
        multiline
        numberOfLines={3}
        error={error}
      />
      <FarmButton title="Save demo enquiry" onPress={onSave} />
    </>
  );
}

export function SavedEnquiries({
  enquiries,
  onExplore,
}: {
  enquiries: readonly Enquiry[];
  onExplore: () => void;
}) {
  if (!enquiries.length) {
    return (
      <>
        <View style={s.emptyPanel}>
          <Text style={s.enquiryName}>No saved enquiries</Text>
          <Text style={s.panelCopy}>
            Choose a service to save your requirements.
          </Text>
        </View>
        <FarmButton title="Explore services" onPress={onExplore} />
      </>
    );
  }

  return (
    <View style={workspaceStyles.list}>
      {enquiries.map((enquiry, index) => (
        <View
          key={enquiry.id}
          style={[s.enquiryRow, index > 0 && s.enquiryDivider]}
        >
          <Text style={s.enquiryName}>
            {services.find((service) => service.id === enquiry.service)
              ?.label ?? enquiry.service}
          </Text>
          <Text style={s.panelCopy}>{enquiry.details}</Text>
        </View>
      ))}
    </View>
  );
}
