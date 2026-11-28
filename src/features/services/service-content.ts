import { type FarmIconName } from "@/features/dashboard/components/FarmIcon";
import { farmColors as c } from "@/features/dashboard/theme";

export type ServiceId =
  | "Labour"
  | "Tractor"
  | "Machinery"
  | "Storage"
  | "Transport"
  | "Supplies"
  | "Crop care"
  | "Warehouse"
  | "Harvesting"
  | "Expert support";

type FarmService = {
  id: ServiceId;
  label: string;
  icon: FarmIconName;
  detail: string;
  tone: string;
  image?: number;
};

export const services: readonly FarmService[] = [
  {
    id: "Labour",
    label: "Farm labour",
    icon: "community",
    detail: "Plan field work and estimate how many hands you need.",
    tone: c.peach,
    image: require("../../../assets/images/services/labour.jpg"),
  },
  {
    id: "Tractor",
    label: "Tractor rental",
    icon: "tractor",
    detail: "Describe your field size, work and preferred dates.",
    tone: c.peach,
    image: require("../../../assets/images/services/tractor.jpg"),
  },
  {
    id: "Machinery",
    label: "Farm tools",
    icon: "services",
    detail: "List the implements or equipment your farm needs.",
    tone: c.paper,
    image: require("../../../assets/images/services/machinery.jpg"),
  },
  {
    id: "Storage",
    label: "Cold storage",
    icon: "snow",
    detail: "Plan temperature-controlled space for your produce.",
    tone: c.sage,
    image: require("../../../assets/images/services/cold-storage.jpg"),
  },
  {
    id: "Transport",
    label: "Transport",
    icon: "truck",
    detail: "Note your load size, collection point and destination.",
    tone: c.paper,
    image: require("../../../assets/images/services/transport.jpg"),
  },
  {
    id: "Supplies",
    label: "Seeds & inputs",
    icon: "sprout",
    detail: "Prepare a list of seeds and supplies for the season.",
    tone: c.sage,
    image: require("../../../assets/images/services/supplies.jpg"),
  },
  {
    id: "Crop care",
    label: "Crop care",
    icon: "shield",
    detail: "Describe the issue you noticed and the crops affected.",
    tone: c.peach,
    image: require("../../../assets/images/services/crop-care.jpg"),
  },
  {
    id: "Warehouse",
    label: "Dry storage",
    icon: "storage",
    detail: "Plan dry storage for bags, equipment or produce.",
    tone: c.sage,
    image: require("../../../assets/images/services/warehouse.jpg"),
  },
  {
    id: "Harvesting",
    label: "Harvesting",
    icon: "leaf",
    detail: "Outline the crops, acreage and timing of your harvest.",
    tone: c.sage,
  },
  {
    id: "Expert support",
    label: "Expert support",
    icon: "sprout",
    detail: "Prepare a question about your field or crop.",
    tone: c.peach,
  },
];

export const serviceGroups = [
  {
    title: "In the field",
    description: "Find people, tools and inputs for the growing season.",
    ids: [
      "Labour",
      "Tractor",
      "Machinery",
      "Supplies",
      "Crop care",
      "Expert support",
    ],
  },
  {
    title: "After the harvest",
    description: "Prepare for collection, transport and storage.",
    ids: ["Harvesting", "Transport", "Storage", "Warehouse"],
  },
] as const;

export const jobPlans = [
  {
    title: "Prepare a field for sowing",
    detail:
      "Start a tractor enquiry. Have your acreage, equipment needs and preferred work dates ready.",
    service: "Tractor",
    icon: "tractor",
    draft:
      "I need help preparing a field for sowing. Please confirm which equipment is available and whether a tractor operator is included.",
  },
  {
    title: "Schedule a harvest pickup",
    detail:
      "Start a transport enquiry. Add your pickup point, destination, load and collection window.",
    service: "Transport",
    icon: "truck",
    draft:
      "I need a vehicle to collect harvested produce. Please confirm vehicle capacity and whether loading support is available.",
  },
  {
    title: "Keep produce chilled",
    detail:
      "Start a cold storage enquiry. Include the crop, approximate quantity and storage dates.",
    service: "Storage",
    icon: "snow",
    draft:
      "I need cold storage for harvested produce. Please confirm available capacity, temperature options and intake hours.",
  },
] as const;

export type FarmJobPlan = (typeof jobPlans)[number];

export const tractorPhoto = require("../../../assets/images/farm/tractor-field.jpg");
