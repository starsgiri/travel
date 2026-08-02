import advHike from "@/assets/adv-hike.jpg";
import advRoad from "@/assets/adv-road.jpg";
import advBackpack from "@/assets/adv-backpack.jpg";
import advWater from "@/assets/adv-water.jpg";
import advWildlife from "@/assets/adv-wildlife.jpg";
import advOffbeat from "@/assets/adv-offbeat.jpg";
import advCamp from "@/assets/adv-camp.jpg";

export const IMAGES = {
  hike: advHike,
  road: advRoad,
  backpack: advBackpack,
  water: advWater,
  wildlife: advWildlife,
  offbeat: advOffbeat,
  camp: advCamp,
} as const;

export type AdventureType =
  | "hiking"
  | "road trip"
  | "backpacking"
  | "water"
  | "wildlife"
  | "offbeat";

export type Difficulty = "easy" | "moderate" | "hard" | "expedition";
export type Season = "spring" | "summer" | "autumn" | "winter";

export type Adventure = {
  id: string;
  title: string;
  location: string;
  type: AdventureType;
  difficulty: Difficulty;
  days: number;
  budget: number; // USD per person
  seasons: Season[];
  image: string;
  blurb: string;
  hiddenGem: boolean;
  votes: number;
  lat: number;
  lng: number;
};

export const ADVENTURE_TYPES: AdventureType[] = [
  "hiking",
  "road trip",
  "backpacking",
  "water",
  "wildlife",
  "offbeat",
];

export const DIFFICULTIES: Difficulty[] = ["easy", "moderate", "hard", "expedition"];
export const SEASONS: Season[] = ["spring", "summer", "autumn", "winter"];

export const ADVENTURES: Adventure[] = [
  {
    id: "kungsleden",
    title: "Kungsleden Arctic Traverse",
    location: "Lapland, Sweden",
    type: "hiking",
    difficulty: "hard",
    days: 8,
    budget: 940,
    seasons: ["summer", "autumn"],
    image: advHike,
    blurb:
      "Hut-to-hut across the Arctic Circle — birch valleys, glacial rivers and midnight sun above the treeline.",
    hiddenGem: false,
    votes: 412,
    lat: 68.35,
    lng: 18.78,
  },
  {
    id: "karakoram",
    title: "Karakoram Highway Run",
    location: "Gilgit-Baltistan, Pakistan",
    type: "road trip",
    difficulty: "moderate",
    days: 10,
    budget: 780,
    seasons: ["summer", "autumn"],
    image: advRoad,
    blurb:
      "The highest paved border crossing on earth. Apricot orchards, 7000m walls and truck-stop chai.",
    hiddenGem: true,
    votes: 688,
    lat: 36.31,
    lng: 74.65,
  },
  {
    id: "svaneti",
    title: "Svaneti Tower Trek",
    location: "Upper Svaneti, Georgia",
    type: "backpacking",
    difficulty: "moderate",
    days: 5,
    budget: 420,
    seasons: ["summer", "autumn"],
    image: advBackpack,
    blurb:
      "Medieval stone towers, guesthouse chacha and a four-day ridge walk from Mestia to Ushguli.",
    hiddenGem: true,
    votes: 534,
    lat: 43.04,
    lng: 42.73,
  },
  {
    id: "sea-caves",
    title: "Sea Cave Kayak Circuit",
    location: "Algarve, Portugal",
    type: "water",
    difficulty: "easy",
    days: 3,
    budget: 350,
    seasons: ["spring", "summer"],
    image: advWater,
    blurb:
      "Dawn paddles into collapsed grottos before the tour boats wake up. Sleep in cliff-top fishing villages.",
    hiddenGem: false,
    votes: 297,
    lat: 37.09,
    lng: -8.34,
  },
  {
    id: "luangwa",
    title: "South Luangwa Walking Safari",
    location: "Mfuwe, Zambia",
    type: "wildlife",
    difficulty: "moderate",
    days: 6,
    budget: 1450,
    seasons: ["winter", "spring"],
    image: advWildlife,
    blurb: "On foot with a scout instead of in a jeep — leopards, hippo pods and bush-camp fires.",
    hiddenGem: true,
    votes: 361,
    lat: -13.09,
    lng: 31.79,
  },
  {
    id: "abandoned-coast",
    title: "Abandoned Coast Villages",
    location: "Mani Peninsula, Greece",
    type: "offbeat",
    difficulty: "easy",
    days: 4,
    budget: 460,
    seasons: ["spring", "autumn"],
    image: advOffbeat,
    blurb:
      "Stone ghost hamlets on sea cliffs, no crowds, one taverna per bay and swims off the rocks.",
    hiddenGem: true,
    votes: 725,
    lat: 36.55,
    lng: 22.38,
  },
  {
    id: "torres",
    title: "O-Circuit Wild Camp",
    location: "Patagonia, Chile",
    type: "hiking",
    difficulty: "expedition",
    days: 9,
    budget: 1290,
    seasons: ["summer"],
    image: advCamp,
    blurb: "The full loop behind the towers — the quiet back side that day hikers never see.",
    hiddenGem: false,
    votes: 903,
    lat: -50.94,
    lng: -73.4,
  },
  {
    id: "iceland-f-roads",
    title: "Highland F-Road Loop",
    location: "Interior, Iceland",
    type: "road trip",
    difficulty: "hard",
    days: 7,
    budget: 1120,
    seasons: ["summer"],
    image: advRoad,
    blurb: "River fords, black-sand deserts and hot pools you have to earn with a 4x4 and nerve.",
    hiddenGem: false,
    votes: 640,
    lat: 64.65,
    lng: -19.02,
  },
  {
    id: "kyushu",
    title: "Kyushu Volcano Onsen Walk",
    location: "Kyushu, Japan",
    type: "backpacking",
    difficulty: "moderate",
    days: 6,
    budget: 890,
    seasons: ["spring", "autumn"],
    image: advHike,
    blurb: "Steaming calderas, cedar trails and a different rural onsen every night.",
    hiddenGem: true,
    votes: 418,
    lat: 32.88,
    lng: 131.1,
  },
  {
    id: "raja-ampat",
    title: "Raja Ampat Liveaboard",
    location: "West Papua, Indonesia",
    type: "water",
    difficulty: "moderate",
    days: 8,
    budget: 1980,
    seasons: ["winter", "spring"],
    image: advWater,
    blurb: "Reef drift dives at the centre of marine biodiversity, sleeping on a wooden phinisi.",
    hiddenGem: false,
    votes: 517,
    lat: -0.53,
    lng: 130.5,
  },
  {
    id: "pantanal",
    title: "Pantanal River Nights",
    location: "Mato Grosso, Brazil",
    type: "wildlife",
    difficulty: "easy",
    days: 5,
    budget: 970,
    seasons: ["autumn", "winter"],
    image: advWildlife,
    blurb: "Jaguar-spotting from a skiff, caiman-lined channels and hammock nights on the river.",
    hiddenGem: true,
    votes: 288,
    lat: -17.68,
    lng: -57.42,
  },
  {
    id: "faroe-ferry",
    title: "Faroe Mail-Boat Island Hop",
    location: "Faroe Islands",
    type: "offbeat",
    difficulty: "moderate",
    days: 6,
    budget: 1080,
    seasons: ["summer", "autumn"],
    image: advOffbeat,
    blurb: "Ride working ferries to islands with 12 residents, sea stacks and horizontal rain.",
    hiddenGem: true,
    votes: 611,
    lat: 62.0,
    lng: -6.79,
  },
];

/** Nearby points of interest suggested while building a route. */
export type Poi = {
  name: string;
  kind: "viewpoint" | "trail" | "eats" | "camp" | "water";
  lat: number;
  lng: number;
};

export const POIS: Record<string, Poi[]> = {
  kungsleden: [
    { name: "Abiskojåkka Canyon Rim", kind: "viewpoint", lat: 68.36, lng: 18.79 },
    { name: "Alesjaure Sauna Hut", kind: "camp", lat: 68.35, lng: 18.5 },
    { name: "Tjäktja Pass", kind: "trail", lat: 68.22, lng: 18.36 },
    { name: "Sälka Reindeer Stew Kitchen", kind: "eats", lat: 68.05, lng: 18.44 },
    { name: "Singi Lake Swim", kind: "water", lat: 67.93, lng: 18.61 },
  ],
  karakoram: [
    { name: "Attabad Lake Overlook", kind: "viewpoint", lat: 36.34, lng: 74.86 },
    { name: "Passu Cones Trail", kind: "trail", lat: 36.47, lng: 74.87 },
    { name: "Hunza Apricot Kitchen", kind: "eats", lat: 36.32, lng: 74.65 },
    { name: "Khunjerab Pass Marker", kind: "viewpoint", lat: 36.85, lng: 75.42 },
    { name: "Borith Lake Camp", kind: "camp", lat: 36.44, lng: 74.86 },
  ],
  default: [
    { name: "Sunrise Ridge Viewpoint", kind: "viewpoint", lat: 0.08, lng: 0.06 },
    { name: "Old Shepherd Trail", kind: "trail", lat: -0.07, lng: 0.09 },
    { name: "Village Grill House", kind: "eats", lat: 0.05, lng: -0.08 },
    { name: "Riverside Wild Camp", kind: "camp", lat: -0.1, lng: -0.05 },
    { name: "Hidden Swimming Hole", kind: "water", lat: 0.12, lng: -0.03 },
  ],
};

export const PACKING_TEMPLATES: Record<AdventureType, string[]> = {
  hiking: [
    "35L pack + rain cover",
    "Broken-in boots",
    "Merino base layers x2",
    "Hard shell jacket",
    "Trekking poles",
    "Headlamp + spare cells",
    "Blister kit",
    "Water filter",
    "Paper topo map",
  ],
  "road trip": [
    "Licence + vehicle papers",
    "Offline maps downloaded",
    "Tyre plug kit + compressor",
    "Cooler box",
    "Jerry can",
    "USB-C car charger",
    "Aux cable + playlists",
    "Cash for fuel stops",
  ],
  backpacking: [
    "45L pack",
    "Quick-dry towel",
    "Padlock for hostels",
    "Universal adapter",
    "Powerbank 20k",
    "Flip flops",
    "Laundry sheets",
    "Copy of passport",
  ],
  water: [
    "Rashguard + boardshorts",
    "Reef-safe sunscreen",
    "Dry bag 20L",
    "Mask + snorkel",
    "Water shoes",
    "Waterproof phone pouch",
    "Motion sickness tablets",
  ],
  wildlife: [
    "Neutral-toned clothing",
    "Binoculars 8x42",
    "Long lens + spare card",
    "DEET repellent",
    "Wide-brim hat",
    "Malaria tablets",
    "Head torch (red mode)",
  ],
  offbeat: [
    "Phrasebook",
    "Small denomination cash",
    "Ferry/bus timetables saved",
    "Compact rain shell",
    "Snacks for long transit",
    "Notebook + pen",
  ],
};

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function travelTime(km: number): string {
  const hours = km / 45;
  if (hours < 1) return `${Math.max(5, Math.round(hours * 60))} min`;
  return `${hours.toFixed(1)} h`;
}
