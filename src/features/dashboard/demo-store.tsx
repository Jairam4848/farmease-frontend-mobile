import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export const crops = [
  {
    id: "maize",
    name: "Maize",
    category: "Grains",
    acres: 5,
    stage: "Grain filling",
    progress: 76,
    estimateTonnes: 12,
    field: "North field",
    note: "Record grain development and compare it with your last observation.",
    tone: "#F1DFAD",
  },
  {
    id: "cotton",
    name: "Cotton",
    category: "Fibre",
    acres: 5,
    stage: "Boll development",
    progress: 58,
    estimateTonnes: 3,
    field: "South field",
    note: "Add a field observation before planning your next picking round.",
    tone: "#E4E8D8",
  },
] as const;

export type FarmTask = {
  id: string;
  title: string;
  crop: string;
  time: string;
  date?: string;
  done: boolean;
};
export type Listing = {
  id: string;
  name: string;
  quantity: number;
  price: number;
  category: string;
  description?: string;
  imageUri?: string;
  minimumQuantity?: number;
  deliveryMethod?: "Pickup" | "Delivery";
  sellingArea?: string;
  bulk?: boolean;
  grade?: string;
  availableDate?: string;
};
export type Enquiry = { id: string; service: string; details: string };

const initialTasks: FarmTask[] = [
  {
    id: "moisture",
    title: "Check soil moisture",
    crop: "Maize · North field",
    time: "Morning",
    done: false,
  },
  {
    id: "growth",
    title: "Record crop growth",
    crop: "Cotton · South field",
    time: "Afternoon",
    done: false,
  },
  {
    id: "harvest",
    title: "Plan the next harvest",
    crop: "Farm activity",
    time: "This week",
    done: false,
  },
];
const initialListings: Listing[] = [
  {
    id: "sample-red-onion",
    name: "Red Onion",
    quantity: 4,
    price: 2000,
    category: "Vegetables",
  },
  {
    id: "sample-maize",
    name: "Maize",
    quantity: 12,
    price: 2240,
    category: "Grains",
  },
  {
    id: "sample-cotton",
    name: "Cotton",
    quantity: 3,
    price: 6850,
    category: "Fibre",
  },
];

type DemoState = {
  tasks: FarmTask[];
  toggleTask: (id: string) => void;
  addTask: (task: Omit<FarmTask, "id" | "done">) => void;
  listings: Listing[];
  addListing: (listing: Omit<Listing, "id">) => Promise<void>;
  savedListingIds: string[];
  toggleSavedListing: (id: string) => void;
  enquiries: Enquiry[];
  addEnquiry: (enquiry: Omit<Enquiry, "id">) => void;
};

const DemoContext = createContext<DemoState | null>(null);

function listingStorageKey(accountKey: string) {
  return "farmease.market-listings.v1." + encodeURIComponent(accountKey);
}

async function readPublishedListings(accountKey: string) {
  const value = await AsyncStorage.getItem(listingStorageKey(accountKey));
  if (!value) return [];
  const rows: unknown = JSON.parse(value);
  if (!Array.isArray(rows)) return [];
  return rows.filter(
    (item): item is Listing =>
      item != null &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.category === "string" &&
      Number.isFinite(item.quantity) &&
      item.quantity > 0 &&
      Number.isFinite(item.price) &&
      item.price > 0,
  );
}

export function DemoFarmProvider({
  children,
  accountKey,
}: {
  children: ReactNode;
  accountKey?: string;
}) {
  const [workspace, setWorkspace] = useState(accountKey);
  const [tasks, setTasks] = useState(initialTasks);
  const [listings, setListings] = useState(initialListings);
  const saveQueue = useRef(Promise.resolve());
  const activeAccount = useRef(accountKey);
  activeAccount.current = accountKey;
  const [savedListingIds, setSavedListingIds] = useState<string[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  if (workspace !== accountKey) {
    setWorkspace(accountKey);
    setTasks(initialTasks);
    setListings(initialListings);
    setSavedListingIds([]);
    setEnquiries([]);
  }
  useEffect(() => {
    if (!accountKey) return;
    let active = true;
    const hydrate = saveQueue.current.then(async () => {
      const saved = await readPublishedListings(accountKey);
      if (active && activeAccount.current === accountKey) {
        setListings([...saved, ...initialListings]);
      }
    });
    saveQueue.current = hydrate.catch(() => undefined);
    return () => {
      active = false;
    };
  }, [accountKey]);

  async function addListing(listing: Omit<Listing, "id">) {
    const newListing: Listing = {
      ...listing,
      id:
        "listing-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9),
    };
    if (!accountKey) {
      setListings((current) => [newListing, ...current]);
      return;
    }
    const save = saveQueue.current.then(async () => {
      const current = await readPublishedListings(accountKey);
      const next = [newListing, ...current];
      await AsyncStorage.setItem(
        listingStorageKey(accountKey),
        JSON.stringify(next),
      );
      if (activeAccount.current === accountKey)
        setListings([...next, ...initialListings]);
    });
    saveQueue.current = save.catch(() => undefined);
    await save;
  }

  return (
    <DemoContext
      value={{
        tasks,
        listings,
        savedListingIds,
        enquiries,
        toggleTask: (id) =>
          setTasks((current) =>
            current.map((task) =>
              task.id === id ? { ...task, done: !task.done } : task,
            ),
          ),
        addTask: (task) =>
          setTasks((current) => [
            {
              ...task,
              id: `task-${Date.now()}-${current.length}`,
              done: false,
            },
            ...current,
          ]),
        toggleSavedListing: (id) =>
          setSavedListingIds((current) =>
            current.includes(id)
              ? current.filter((savedId) => savedId !== id)
              : [...current, id],
          ),
        addListing,
        addEnquiry: (enquiry) =>
          setEnquiries((current) => [
            { ...enquiry, id: `enquiry-${Date.now()}-${current.length}` },
            ...current,
          ]),
      }}
    >
      {children}
    </DemoContext>
  );
}

export function useDemoFarm() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("Demo farm screens require DemoFarmProvider.");
  return context;
}
