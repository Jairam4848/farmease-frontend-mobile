import { useState } from "react";
import { Text, View } from "react-native";

import { DashboardModal } from "@/features/dashboard/components/DashboardUI";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import {
  FarmAction,
  FarmBlock,
  FarmPage,
  FarmRow,
  farmFlowStyles,
} from "../components/FarmFlowUI";
import {
  FarmRecordEditor,
  type RecordFormConfig,
} from "../components/FarmRecordEditor";
import { FarmChoiceList, FarmRecordList } from "../components/FarmRecordViews";

const panels = {
  history: "Crop history",
  soil: "Soil health",
  nutrients: "Nutrient analysis",
  recommendations: "Crop recommendations",
  plan: "Plan the next crop",
} as const;
type Panel = keyof typeof panels;

const rotationPlan: RecordFormConfig = {
  kind: "rotation",
  titleLabel: "Next crop",
  placeholder: "e.g. Green gram",
  dateLabel: "Planned planting date (YYYY-MM-DD)",
  notesLabel: "Season or reason (optional)",
  action: "Save rotation plan",
};

const soilObservation: RecordFormConfig = {
  kind: "soil",
  titleLabel: "Observation title",
  placeholder: "e.g. Post-harvest field walk",
  notesLabel: "Observed soil condition",
  requireNotes: true,
};

const nutrientObservation: RecordFormConfig = {
  kind: "nutrient",
  titleLabel: "Nutrient or report label",
  placeholder: "e.g. Soil test reference",
  notesLabel: "Values, units and source",
  requireNotes: true,
};

const recommendations = [
  {
    name: "Green gram",
    detail:
      "Compare a pulse crop against the field’s previous crop and the available planting window.",
  },
  {
    name: "Pearl millet",
    detail:
      "Compare a cereal option against expected water availability, local seed and the season.",
  },
  {
    name: "Fallow",
    detail:
      "Consider resting the field if timing, water or available inputs make planting impractical.",
  },
];

export default function RotationScreen() {
  const { account, saveFarmRecord, busy } = useOnboardingFlow();
  const [parcelId, setParcelId] = useState("");
  const [panel, setPanel] = useState<Panel | null>(null);
  const [adding, setAdding] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [notice, setNotice] = useState("");

  const parcels = account?.parcels ?? [];
  const parcel = parcels.find((item) => item.id === parcelId) ?? parcels[0];
  const crops = (account?.farmCrops ?? []).filter(
    (crop) => crop.parcelId === parcel?.id,
  );
  const records = (account?.farmRecords ?? []).filter(
    (record) => record.parcelId === parcel?.id,
  );
  const nutrientReports = records.filter(
    (record) => record.kind === "nutrient",
  );

  function open(next: Panel) {
    setAdding(false);
    setSuggestion("");
    setPanel(next);
  }

  function close() {
    if (busy) return;
    setAdding(false);
    setPanel(null);
  }

  function planCrop(name = "") {
    setSuggestion(name);
    setPanel("plan");
  }

  function recordEditor(config: RecordFormConfig, message: string) {
    return (
      <FarmRecordEditor
        config={config}
        save={saveFarmRecord}
        busy={busy}
        parcelId={parcel?.id}
        suggestedTitle={suggestion}
        onSaved={() => {
          setNotice(message);
          if (panel === "plan") close();
          else setAdding(false);
        }}
      />
    );
  }

  return (
    <FarmPage
      title="Crop rotation"
      detail="Review what grew in each parcel before planning the next crop."
    >
      {parcel ? (
        <>
          <FarmBlock title="Current parcel">
            {parcels.length > 1 && (
              <FarmChoiceList
                label="Parcel"
                choices={parcels.map((item) => ({
                  id: item.id,
                  label: item.name,
                }))}
                selected={parcel.id}
                onSelect={setParcelId}
              />
            )}
            <FarmRow
              title={parcel.name}
              detail={`${parcel.crop} · ${parcel.acres} acres · ${parcel.location}`}
            />
          </FarmBlock>
          <FarmBlock title="Rotation records">
            <FarmRow
              title="Crop history"
              detail="Registered crops, land records and saved rotation plans"
              onPress={() => open("history")}
            />
            <FarmRow
              title="Soil health"
              detail="Review or add field observations"
              onPress={() => open("soil")}
            />
            <FarmRow
              title="Nutrient analysis"
              detail="Review notes from your soil tests or reports"
              onPress={() => open("nutrients")}
            />
            <FarmRow
              title="Crop recommendations"
              detail="Illustrative options to compare before planting"
              onPress={() => open("recommendations")}
            />
          </FarmBlock>
          <FarmAction label="Plan the next crop" onPress={() => planCrop()} />
        </>
      ) : (
        <FarmBlock>
          <Text style={farmFlowStyles.body}>
            Register a parcel in My Farm to keep rotation records.
          </Text>
        </FarmBlock>
      )}
      {!!notice && (
        <Text style={farmFlowStyles.body} accessibilityLiveRegion="polite">
          {notice}
        </Text>
      )}

      <DashboardModal
        compact
        title={panel ? panels[panel] : ""}
        visible={panel !== null}
        onClose={close}
      >
        {panel === "history" && parcel && (
          <>
            <FarmBlock title="Registered crop">
              <FarmRow title={parcel.crop} detail={parcel.name} />
              {crops.map((crop) => (
                <FarmRow
                  key={crop.id}
                  title={crop.name}
                  detail={[
                    crop.variety,
                    crop.sowDate && `Sown ${crop.sowDate}`,
                    crop.harvestDate && `Harvest ${crop.harvestDate}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                />
              ))}
            </FarmBlock>
            <FarmBlock title="Land history">
              <FarmRecordList
                records={records.filter(
                  (record) => record.kind === "land-history",
                )}
                empty="No land history recorded yet."
              />
            </FarmBlock>
            <FarmBlock title="Saved plans">
              <FarmRecordList
                records={records.filter((record) => record.kind === "rotation")}
                empty="No rotation plans saved yet."
              />
            </FarmBlock>
          </>
        )}

        {panel === "soil" && (
          <View style={farmFlowStyles.section}>
            <Text style={farmFlowStyles.body}>
              Compare observations from the same parcel over time, including
              visible soil cover, texture or drainage.
            </Text>
            {!!parcel?.soilType && (
              <FarmRow title="Registered soil type" detail={parcel.soilType} />
            )}
            <FarmBlock title="Recorded observations">
              <FarmRecordList
                records={records.filter((record) => record.kind === "soil")}
                empty="No soil observations saved for this parcel."
              />
            </FarmBlock>
            {adding ? (
              recordEditor(soilObservation, "Soil observation saved.")
            ) : (
              <FarmAction
                label="Add soil observation"
                onPress={() => setAdding(true)}
              />
            )}
          </View>
        )}

        {panel === "nutrients" && (
          <View style={farmFlowStyles.section}>
            <Text style={farmFlowStyles.body}>
              Use your own soil reports. For a fair comparison, look for
              measurements of the same nutrient taken with the same method and
              units.
            </Text>
            <FarmBlock title="Recorded nutrient results">
              <FarmRecordList
                records={nutrientReports}
                empty="No nutrient results saved for this parcel."
              />
            </FarmBlock>
            {adding ? (
              recordEditor(nutrientObservation, "Nutrient notes saved.")
            ) : (
              <FarmAction
                label="Add nutrient notes"
                onPress={() => setAdding(true)}
              />
            )}
          </View>
        )}

        {panel === "recommendations" && (
          <FarmBlock>
            <Text style={farmFlowStyles.body}>
              These are planning examples. Check the season, local water
              availability and advice for this parcel before choosing.
            </Text>
            {recommendations.map((item) => (
              <FarmRow
                key={item.name}
                title={item.name}
                detail={item.detail}
                onPress={() => planCrop(item.name)}
              />
            ))}
          </FarmBlock>
        )}

        {panel === "plan" && parcel && (
          <>
            <Text style={farmFlowStyles.small}>
              {parcel.name} · Current crop {parcel.crop}
            </Text>
            {recordEditor(rotationPlan, "Rotation plan saved.")}
          </>
        )}
      </DashboardModal>
    </FarmPage>
  );
}
