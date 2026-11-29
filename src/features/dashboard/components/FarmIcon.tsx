import { Image } from "expo-image";

const paths = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  leaf: '<path d="M20 3C10 2 3 6 4 13c1 7 10 9 14 2 2-4 2-8 2-12ZM4 21 16 9M9 16v-5m0 5h5"/>',
  market: '<path d="M4 8h16l1 13H3L4 8ZM8 9V6a4 4 0 0 1 8 0v3"/>',
  bookmark: '<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4V4Z"/>',
  services:
    '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10ZM10 21h4"/>',
  arrow: '<path d="M5 19 19 5M5 5h14v14"/>',
  back: '<path d="m14 5-7 7 7 7"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  drop: '<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13ZM9 15a3 3 0 0 0 3 3"/>',
  truck:
    '<path d="M2 5h12v13H2V5Zm12 5h4l4 5v3h-8M14 15h8"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
  tractor:
    '<path d="M5 15V8h9V4H9m5 4 3 7h4v4M4 12h11"/><circle cx="7" cy="18" r="4"/><circle cx="19" cy="19" r="2"/>',
  storage: '<path d="m2 9 10-6 10 6v12H2V9Zm5 12V11h10v10M7 15h10m-10 3h10"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  sprout: '<path d="M12 21V10m0 4C6 14 3 10 3 5c5 0 9 2 9 8m0-2c0-5 3-8 9-8 0 6-3 9-9 9M6 21h12"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  forecast: '<path d="M13 4V2m5 4 2-2m0 7h2M9 8a4.5 4.5 0 1 1 8 4m-2 8H6a4 4 0 1 1 1-8 5 5 0 0 1 9 2 3 3 0 0 1-1 6Z"/>',
  rotation: '<path d="M20 11a8 8 0 0 0-14-5L3 9m0-5v5h5m-4 4a8 8 0 0 0 14 5l3-3m0 5v-5h-5"/>',
  snow: '<path d="M12 2v20m-3-18 3 3 3-3m-6 16 3-3 3 3M3.3 7l17.4 10M3.8 11l4-1.1-1.1-4m10.6 12.2-1.1-4 4-1.1M3.3 17 20.7 7M3.8 13l4 1.1-1.1 4m10.6-12.2-1.1 4 4 1.1"/>',
  trend: '<path d="M3 17v4m5-7v7m5-8v8m5-12v12m3-17-7 7-4-3-7 5m13-9h5v5"/>',
  cart: '<path d="M2 3h3l3 12h11l3-9H6m2 9-1 3h13"/><circle cx="9" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>',
  community: '<circle cx="12" cy="7" r="3"/><path d="M6 20v-2a6 6 0 0 1 12 0v2H6Zm-4-2v-2a4 4 0 0 1 4-4m16 6v-2a4 4 0 0 0-4-4M5.5 5a2.5 2.5 0 0 0 0 5m13-5a2.5 2.5 0 0 1 0 5"/>',
  briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-13 6 9 2 9-2m-9 0v3"/>',
  shield: '<path d="m12 2 8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V5l8-3Z"/><path d="m8 12 3 3 5-6"/>',
  megaphone: '<path d="M3 10v4l4 1 13 4V5L7 9l-4 1Zm4-1v6l2 5h3l-2-4m12-6v4"/>',
  forward: '<path d="M4 12h15m-5-5 5 5-5 5"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  filters: '<path d="M3 6h7m4 0h7M3 12h12m4 0h2M3 18h4m4 0h10"/><circle cx="12" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
  settings:
    '<path d="m10 3-.6 2.3-1.6.9L5.5 5.6l-2 3.5 1.7 1.7v2.4l-1.7 1.7 2 3.5 2.3-.6 1.6.9L10 21h4l.6-2.3 1.6-.9 2.3.6 2-3.5-1.7-1.7v-2.4l1.7-1.7-2-3.5-2.3.6-1.6-.9L14 3Z"/><circle cx="12" cy="12" r="3"/>',
  camera:
    '<path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.5"/>',
  wallet:
    '<path d="M3 7V6a2 2 0 0 1 2-2h13M4 7h15a2 2 0 0 1 2 2v2m0 5v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a1 1 0 0 1 1-1Z"/><path d="M17 11h5v5h-5a2.5 2.5 0 0 1 0-5Z"/>',
  landmark:
    '<path d="m3 8 9-5 9 5v2H3ZM6 10v7m6-7v7m6-7v7M3 17h18m-19 4h20"/>',
  headset:
    '<path d="M4 13v-2a8 8 0 1 1 16 0v2m0 3v2a3 3 0 0 1-3 3h-5"/><rect x="3" y="11" width="4" height="7" rx="2"/><rect x="17" y="11" width="4" height="7" rx="2"/>',
  gift:
    '<path d="M3 8h18v5H3Zm2 5v8h14v-8M12 8v13m0-13C8 8 5 7 5 5a2 2 0 0 1 2-2c3 0 5 5 5 5Zm0 0c4 0 7-1 7-3a2 2 0 0 0-2-2c-3 0-5 5-5 5Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  logout: '<path d="M11 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6m3-12 5 4-5 4M8 12h11"/>',
  coins:
    '<ellipse cx="10" cy="6" rx="6" ry="3"/><path d="M4 6v4c0 1.7 2.7 3 6 3m-6-3v4c0 1.7 2.7 3 6 3"/><circle cx="16" cy="16" r="5"/>',
  clipboard:
    '<path d="M8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2m-8 9 3 3 5-6"/><rect x="8" y="2" width="8" height="5" rx="1"/>',
} as const;

export type FarmIconName = keyof typeof paths;

export function FarmIcon({
  name,
  color = "#20382A",
  size = 22,
}: {
  name: FarmIconName;
  color?: string;
  size?: number;
}) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
  return (
    <Image
      source={{
        uri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
      }}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={false}
    />
  );
}
