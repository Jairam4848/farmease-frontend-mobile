import { type Listing } from "@/features/dashboard/demo-store";
import { marketPrices } from "@/features/dashboard/home-content";
import { farmColors as c } from "@/features/dashboard/theme";

const tomatoPhoto = require("../../../assets/images/market/tomatoes.jpg");
const onionPhoto = require("../../../assets/images/market/red-onions.jpg");
const fruitPhoto = require("../../../assets/images/market/fruit.jpg");
const dairyPhoto = require("../../../assets/images/market/dairy.jpg");
const flowerPhoto = require("../../../assets/images/market/flowers.jpg");
const wheatPhoto = require("../../../assets/images/home/wheat.jpg");

export const marketSellerPhoto = require("../../../assets/images/market/seller-banner.jpg");
export const allProduce = "All produce";
export const marketCategories = [
  "Vegetables",
  "Fruits",
  "Grains",
  "Dairy",
  "Flowers",
  "Fibre",
  "Other",
] as const;

export const illustratedCategories = [
  { name: "Vegetables", photo: tomatoPhoto, tone: c.sage },
  { name: "Fruits", photo: fruitPhoto, tone: c.peach },
  { name: "Grains", photo: wheatPhoto, tone: c.paper },
  { name: "Dairy", photo: dairyPhoto, tone: c.sage },
  { name: "Flowers", photo: flowerPhoto, tone: c.peach },
] as const;

export const marketAmount = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const marketQuantity = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

const sampleTomatoPrices = [
  19.6, 20.24, 20.7, 21.43, 20.98, 21.79, 21.05, 21.68, 21.53, 22,
];
const firstPrice = sampleTomatoPrices[0];
const latestPrice = sampleTomatoPrices[sampleTomatoPrices.length - 1];
const change = ((latestPrice - firstPrice) / firstPrice) * 100;
const changeLabel = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
}).format(change);

export const tomatoTrend = {
  photo: tomatoPhoto,
  firstPrice,
  latestPrice,
  changeLabel: `${changeLabel}%`,
  sampleCount: sampleTomatoPrices.length,
  chart: buildChart(sampleTomatoPrices),
};

export function listingPhoto(listing: Listing) {
  const name = listing.name.trim().toLowerCase();
  if (name === "red onion" || name === "red onions" || name === "onion")
    return onionPhoto;
  if (name === "tomato" || name === "tomatoes") return tomatoPhoto;
  return marketPrices.find(
    (item) => item.crop.toLowerCase() === (name === "corn" ? "maize" : name),
  )?.image;
}

function buildChart(prices: readonly number[]) {
  const width = 180;
  const height = 60;
  const inset = 4;
  const baseline = height - inset;
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const range = high - low || 1;
  const points = prices.map((price, index) => {
    const x = inset + (index / (prices.length - 1)) * (width - inset * 2);
    const y = baseline - ((price - low) / range) * (height - inset * 2);
    return { x: x.toFixed(1), y: y.toFixed(1) };
  });
  const line = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const area = `${inset},${baseline} ${line} ${width - inset},${baseline}`;
  const dots = points
    .map(({ x, y }) => `<circle cx="${x}" cy="${y}" r="2.1" fill="${c.clay}"/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="${c.peach}"/><stop offset="1" stop-color="${c.peach}" stop-opacity="0"/></linearGradient></defs>
    <path d="M${inset} 15H${width - inset}M${inset} 35H${width - inset}M${inset} ${baseline}H${width - inset}" fill="none" stroke="${c.line}" stroke-dasharray="3 3"/>
    <polygon points="${area}" fill="url(#fill)"/>
    <polyline points="${line}" fill="none" stroke="${c.clay}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
  </svg>`;
  return { uri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` };
}
