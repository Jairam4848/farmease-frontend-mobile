export const wildlifeIncident = {
  id: "wild-pig-cotton",
  title: "Wild pig near the cotton field",
  crop: "Cotton",
  observation: "Night-time field boundary activity",
  detail:
    "In this sample incident, a field camera detected a wild pig near the cotton plot after dark. The alert identifies the crop and the area to check.",
} as const;

export const diseaseAlert = {
  id: "cotton-leaf-spots",
  title: "Leaf spots reported on cotton",
  crop: "Cotton",
  observation: "Crop scouting observation",
  detail:
    "This sample report records spots on cotton leaves. A photo and field notes can help an adviser distinguish disease from other causes of leaf damage.",
} as const;

export function wildlifeIncidentRoute(id: string) {
  return {
    pathname: "/(home)/crop-protection/[id]" as const,
    params: { id },
  };
}

export function getNotificationIncident(data?: Record<string, unknown>) {
  return data?.kind === "crop-protection-incident" &&
    data.incidentId === wildlifeIncident.id
    ? wildlifeIncident.id
    : null;
}
