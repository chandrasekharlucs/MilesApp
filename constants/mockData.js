// src/data/mockData.js
// ─────────────────────────────────────────────────────────────────────────────
// MILES – CENTRALISED MOCK DATA
// ─────────────────────────────────────────────────────────────────────────────
// ── Saved Places (Route picker) ─────────────────────────────────────────────
// ── Home dashboard mock ─────────────────────────────────────────────────────

export const VEHICLE_CLIMATE = {
  cabinTempC: 24,
  outsideTempC: 28,
  condition: "Clear night",
  icon: "wb-night",
};

export const VEHICLE_CONSUMPTION = {
  distanceKm: 90,
  durationLabel: "1h 34m",
};

export const VEHICLE_ENERGY_USAGE = {
  value: 80,
  unit: "kWh",
  // 7 bars, one per day of the week. 0-1 normalized heights.
  weekly: [0.35, 0.5, 0.62, 0.48, 0.85, 0.72, 0.55],
  dayLabels: ["S", "M", "T", "W", "T", "F", "S"],
};

export const VEHICLE_BATTERY_SEGMENTS = 5; // Total segments in battery indicator
export const SAVED_PLACES = [
  {
    id: "p1",
    name: "Mysuru Palace",
    sub: "Mysuru, Karnataka 570001",
    distance: "145 km",
    icon: "castle",
  },
  {
    id: "p2",
    name: "Coorg Hills",
    sub: "Madikeri, Karnataka 571201",
    distance: "268 km",
    icon: "forest",
  },
  {
    id: "p3",
    name: "Chennai Central",
    sub: "Park Town, Chennai 600003",
    distance: "346 km",
    icon: "location-city",
  },
  {
    id: "p4",
    name: "Ooty Lake",
    sub: "Udhagamandalam, TN 643001",
    distance: "271 km",
    icon: "water",
  },
];

// ── Trip routes ─────────────────────────────────────────────────────────────
export const TRIP_ROUTES = {
  "bengaluru-mysuru": {
    origin: { name: "Indiranagar, Bengaluru", at: [0.08, 0.82] },
    destination: { name: "Mysuru, Karnataka", at: [0.94, 0.18] },
    path: [
      [0.08, 0.82],
      [0.22, 0.62],
      [0.38, 0.68],
      [0.52, 0.48],
      [0.68, 0.52],
      [0.82, 0.32],
      [0.94, 0.18],
    ],
    stops: [
      {
        id: "r1",
        name: "Tata Power EZ Charge – Ramanagara",
        sub: "45 km • CCS2 • 50 kW",
        pricePerKwh: 22,
        at: [0.52, 0.48],
        connector: "CCS2",
      },
    ],
    totalDistance: 145,
    estimatedTime: "3h 15m",
    startSoc: 82,
    endSoc: 22,
    segments: [
      {
        id: "g1",
        title: "Segment 1 · Highway",
        route: "Bengaluru → Ramanagara",
        distance: 65,
        consumption: "145",
        endSoc: "45%",
      },
      {
        id: "g2",
        title: "Segment 2 · Highway",
        route: "Ramanagara → Mysuru",
        distance: 80,
        consumption: "152",
        endSoc: "22%",
      },
    ],
  },
};

// ── ROUTE_DATA (legacy shape used by RouteScreen) ───────────────────────────
// Kept so existing imports don't break. If you don't have it already, add it.

// ── Current User ────────────────────────────────────────────────────────────
export const CURRENT_USER = {
  id: "u1",
  name: "Arjun Nair",
  firstName: "Arjun",
  phone: "+91 98765 43210",
  email: "arjun.nair@example.com",
  avatarUri: null,
  memberSince: "2024",
};

// ── Vehicle Types (filter chips + connector mapping) ────────────────────────
export const VEHICLE_TYPES = [
  {
    id: "car",
    label: "Car",
    icon: "directions-car",
    connectors: ["CCS2", "Type 2", "CHAdeMO"],
  },
  {
    id: "bike",
    label: "Bike",
    icon: "two-wheeler",
    connectors: ["CCS2", "Type 2"],
  },
  {
    id: "cycle",
    label: "Cycle",
    icon: "pedal-bike",
    connectors: ["Type 2"],
  },
  {
    id: "truck",
    label: "Truck",
    icon: "local-shipping",
    connectors: ["CCS2"],
  },
];

// ── Connector types ─────────────────────────────────────────────────────────
export const CONNECTOR_TYPES = ["CCS2", "Type 2", "CHAdeMO"];

// ── Sort options ────────────────────────────────────────────────────────────
export const SORT_OPTIONS = [
  { id: "nearest", label: "Nearest" },
  { id: "cheapest", label: "Cheapest" },
  { id: "fastest", label: "Fastest" },
  { id: "rated", label: "Top rated" },
];

// src/constants/mockData.js
export const POWER_BUCKETS = [
  { id: "any", label: "Any", min: 0 },
  { id: "30", label: "≥ 30 kW", min: 30 },
  { id: "60", label: "≥ 60 kW", min: 60 },
  { id: "150", label: "≥ 150 kW", min: 150 },
];

// ── User's Garage ───────────────────────────────────────────────────────────
export const VEHICLES = [
  {
    id: "v1",
    type: "Car",
    icon: "directions-car",
    name: "Tata Nexon EV",
    make: "Tata",
    model: "Nexon EV Max",
    year: 2023,
    soc: 78,
    range: 320,
    isPrimary: true,
    health: 96,
    odometer: "18,420 km",
    tirePsi: 34,
    softwareVersion: "v3.2.1",
    connector: "CCS2",
  },
  {
    id: "v2",
    type: "Bike",
    icon: "two-wheeler",
    name: "Ather 450X",
    make: "Ather",
    model: "450X Gen 3",
    year: 2024,
    soc: 62,
    range: 105,
    isPrimary: false,
    health: 99,
    odometer: "4,218 km",
    tirePsi: 30,
    softwareVersion: "v11.4.2",
    connector: "Type 2",
  },
  {
    id: "v3",
    type: "Cycle",
    icon: "pedal-bike",
    name: "VanMoof S5",
    make: "VanMoof",
    model: "S5",
    year: 2023,
    soc: 45,
    range: 60,
    isPrimary: false,
    health: 92,
    odometer: "2,140 km",
    tirePsi: 45,
    softwareVersion: "v2.1.0",
    connector: "Type 2",
  },
];

// ── Charging Networks ───────────────────────────────────────────────────────
export const NETWORKS = [
  { id: "tata", name: "Tata Power" },
  { id: "chargezone", name: "ChargeZone" },
  { id: "statiq", name: "Statiq" },
  { id: "jiobp", name: "Jio-bp" },
  { id: "athergrid", name: "Ather Grid" },
];

// ── Charging Stations ───────────────────────────────────────────────────────
// `compatibleVehicles` drives the vehicle-type filter chips on Home + Reserve.
export const STATIONS = [
  {
    id: "s1",
    name: "Tata Power EZ Charge – Indiranagar",
    network: "Tata Power",
    area: "Indiranagar, Bengaluru",
    distance: "1.2 km",
    distanceKm: 1.2,
    power: "60 kW",
    powerKw: 60,
    connectorTypes: ["CCS2", "Type 2"],
    compatibleVehicles: ["car", "bike", "truck"],
    pricePerKwh: 22,
    availableCount: 4,
    totalCount: 6,
    availableLabel: "4/6",
    isAvailable: true,
    rating: 4.7,
    amenities: ["Parking", "Café", "Wi-Fi"],
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuACy6urbz3ENrenJZ8B9iq0LWdbBR0eEEUUsPYjbJqyRUEr0vS1vXfLra-ia5Jv4nwkNZU76XzCKTNaaib0-o8CeWbl00VXFz0DJZ0uzsC2VMsw0ZWtSTodUmjWh164qEkriZZRiQLMg46seJZ8gtJ8QdPGM7Iyg6ida2VbMEy5LU4bNynYMkYfgoetz9yeGXEUMU9O28lm0FwzY0vntR8UhJTAQI6u5yJ6j1H7LqNu9ecPIzgPxWILcYwd6XIREDA7yKD3Dpsk8h8",
  },
  {
    id: "s2",
    name: "ChargeZone Hub – Koramangala",
    network: "ChargeZone",
    area: "Koramangala, Bengaluru",
    distance: "2.4 km",
    distanceKm: 2.4,
    power: "150 kW",
    powerKw: 150,
    connectorTypes: ["CCS2"],
    compatibleVehicles: ["car", "truck"],
    pricePerKwh: 25,
    availableCount: 2,
    totalCount: 4,
    availableLabel: "2/4",
    isAvailable: true,
    rating: 4.5,
    amenities: ["Parking", "Restroom"],
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCQjudgXhCbXrNylGNYc9b3GBnfgb8tCAZjhT7emarMlnOYpCoCck-MXG3RMEUqihEBmH-bedaP0zEyviQasGn0cDa6DVHYvphKAw3LoZsvuIwcf28eDdQAGh1NNc2AnI4DyHITmJcsIjdWXmp7cCHGi85eZ6nvgTtbm8kTkbI1aYlBi81T5ht7mV5xNQVm-5dWY8Qjq1g4b5gAzZ6izY6qvJn0krkpDOooLFxeaXfxX-QNCTAOnGCv_KsfFBTzj3N3R8gpIJIOpVw",
  },
  {
    id: "s3",
    name: "Statiq Charging – Whitefield",
    network: "Statiq",
    area: "Whitefield, Bengaluru",
    distance: "5.1 km",
    distanceKm: 5.1,
    power: "30 kW",
    powerKw: 30,
    connectorTypes: ["CCS2", "CHAdeMO"],
    compatibleVehicles: ["car", "bike"],
    pricePerKwh: 18,
    availableCount: 0,
    totalCount: 2,
    availableLabel: "Full",
    isAvailable: false,
    rating: 4.2,
    amenities: ["Parking"],
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCQjudgXhCbXrNylGNYc9b3GBnfgb8tCAZjhT7emarMlnOYpCoCck-MXG3RMEUqihEBmH-bedaP0zEyviQasGn0cDa6DVHYvphKAw3LoZsvuIwcf28eDdQAGh1NNc2AnI4DyHITmJcsIjdWXmp7cCHGi85eZ6nvgTtbm8kTkbI1aYlBi81T5ht7mV5xNQVm-5dWY8Qjq1g4b5gAzZ6izY6qvJn0krkpDOooLFxeaXfxX-QNCTAOnGCv_KsfFBTzj3N3R8gpIJIOpVw",
  },
  {
    id: "s4",
    name: "Jio-bp Pulse – Electronic City",
    network: "Jio-bp",
    area: "Electronic City, Bengaluru",
    distance: "8.3 km",
    distanceKm: 8.3,
    power: "120 kW",
    powerKw: 120,
    connectorTypes: ["CCS2"],
    compatibleVehicles: ["car", "truck"],
    pricePerKwh: 20,
    availableCount: 1,
    totalCount: 2,
    availableLabel: "1/2",
    isAvailable: true,
    rating: 4.6,
    amenities: ["Parking", "Café", "Restroom"],
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuACy6urbz3ENrenJZ8B9iq0LWdbBR0eEEUUsPYjbJqyRUEr0vS1vXfLra-ia5Jv4nwkNZU76XzCKTNaaib0-o8CeWbl00VXFz0DJZ0uzsC2VMsw0ZWtSTodUmjWh164qEkriZZRiQLMg46seJZ8gtJ8QdPGM7Iyg6ida2VbMEy5LU4bNynYMkYfgoetz9yeGXEUMU9O28lm0FwzY0vntR8UhJTAQI6u5yJ6j1H7LqNu9ecPIzgPxWILcYwd6XIREDA7yKD3Dpsk8h8",
  },
  {
    id: "s5",
    name: "Ather Grid – Jayanagar",
    network: "Ather Grid",
    area: "Jayanagar, Bengaluru",
    distance: "3.5 km",
    distanceKm: 3.5,
    power: "7.4 kW",
    powerKw: 7.4,
    connectorTypes: ["Type 2"],
    compatibleVehicles: ["bike", "cycle"],
    pricePerKwh: 15,
    availableCount: 3,
    totalCount: 3,
    availableLabel: "3/3",
    isAvailable: true,
    rating: 4.8,
    amenities: ["Parking", "Wi-Fi"],
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuACy6urbz3ENrenJZ8B9iq0LWdbBR0eEEUUsPYjbJqyRUEr0vS1vXfLra-ia5Jv4nwkNZU76XzCKTNaaib0-o8CeWbl00VXFz0DJZ0uzsC2VMsw0ZWtSTodUmjWh164qEkriZZRiQLMg46seJZ8gtJ8QdPGM7Iyg6ida2VbMEy5LU4bNynYMkYfgoetz9yeGXEUMU9O28lm0FwzY0vntR8UhJTAQI6u5yJ6j1H7LqNu9ecPIzgPxWILcYwd6XIREDA7yKD3Dpsk8h8",
  },
];

// ── Time Slots ──────────────────────────────────────────────────────────────
export const TIME_SLOTS = [
  { id: 0, time: "10:00", label: "Now", status: "free" },
  { id: 1, time: "10:30", label: "Soon", status: "free" },
  { id: 2, time: "11:00", label: "Selected", status: "selected" },
  { id: 3, time: "11:30", label: "Soon", status: "free" },
  { id: 4, time: "12:00", label: "Full", status: "full" },
  { id: 5, time: "12:30", label: "Later", status: "free" },
];

// ── Charging History ────────────────────────────────────────────────────────
// `timestamp` drives filtering. `date` is the display string.
// The data spans: last year, this year (older), and the last 3 months — so
// every filter option shows a different count.
export const CHARGING_SESSIONS = [
  // ── October 2026 — this month ────────────────────────────────────────────
  {
    id: "h1",
    stationName: "Tata Power EZ Charge – Indiranagar",
    date: "24 Oct • 4:32 PM",
    timestamp: "2026-10-24T16:32:00",
    energy: 42.5,
    cost: 935,
  },
  {
    id: "h2",
    stationName: "ChargeZone Hub – Koramangala",
    date: "21 Oct • 11:15 AM",
    timestamp: "2026-10-21T11:15:00",
    energy: 28.1,
    cost: 702,
  },
  {
    id: "h3",
    stationName: "Statiq Charging – Whitefield",
    date: "18 Oct • 9:44 PM",
    timestamp: "2026-10-18T21:44:00",
    energy: 65.8,
    cost: 1184,
  },
  {
    id: "h4",
    stationName: "Jio-bp Pulse – Electronic City",
    date: "15 Oct • 1:20 PM",
    timestamp: "2026-10-15T13:20:00",
    energy: 15.2,
    cost: 304,
  },
  {
    id: "h5",
    stationName: "Ather Grid – Jayanagar",
    date: "12 Oct • 6:10 AM",
    timestamp: "2026-10-12T06:10:00",
    energy: 8.9,
    cost: 134,
  },

  // ── September 2026 — last month ──────────────────────────────────────────
  {
    id: "h6",
    stationName: "ChargeZone – HSR Layout",
    date: "28 Sep • 8:12 PM",
    timestamp: "2026-09-28T20:12:00",
    energy: 32.4,
    cost: 810,
  },
  {
    id: "h7",
    stationName: "Tata Power – Bellandur",
    date: "04 Sep • 3:40 PM",
    timestamp: "2026-09-04T15:40:00",
    energy: 44.0,
    cost: 1056,
  },

  // ── August 2026 — 2 months back ──────────────────────────────────────────
  {
    id: "h8",
    stationName: "Statiq Charging – Marathahalli",
    date: "22 Aug • 9:30 AM",
    timestamp: "2026-08-22T09:30:00",
    energy: 26.7,
    cost: 668,
  },

  // ── Earlier this year ────────────────────────────────────────────────────
  {
    id: "h9",
    stationName: "Jio-bp Pulse – Whitefield",
    date: "14 Jun • 10:22 AM",
    timestamp: "2026-06-14T10:22:00",
    energy: 22.1,
    cost: 398,
  },
  {
    id: "h10",
    stationName: "Tata Power – Koramangala",
    date: "03 Feb • 6:45 PM",
    timestamp: "2026-02-03T18:45:00",
    energy: 41.2,
    cost: 906,
  },

  // ── Last year ────────────────────────────────────────────────────────────
  {
    id: "h11",
    stationName: "Ather Grid – Indiranagar",
    date: "19 Nov 2025 • 7:15 AM",
    timestamp: "2025-11-19T07:15:00",
    energy: 12.6,
    cost: 189,
  },
];

// ── Wallet & Payments ───────────────────────────────────────────────────────
export const WALLET = { balance: 1425.5, currency: "₹" };

export const SAVED_CARDS = [
  {
    id: "c1",
    brand: "HDFC Bank",
    type: "Visa",
    last4: "8829",
    expiry: "12/26",
    icon: "credit-card",
    isPrimary: true,
  },
  {
    id: "c2",
    brand: "ICICI Bank",
    type: "Mastercard",
    last4: "4412",
    expiry: "09/25",
    icon: "payments",
    isPrimary: false,
  },
];

export const QUICK_TOPUP_AMOUNTS = [200, 500, 1000, 2000];

// ── Route ───────────────────────────────────────────────────────────────────
export const ROUTE_DATA = {
  origin: "Bengaluru, KA",
  destination: "Mysuru, KA",
  totalDistance: 145,
  estimatedTime: "3h 15m",
  startSoc: 82,
  endSoc: 22,
  stops: [
    {
      id: "r1",
      name: "Tata Power EZ Charge – Ramanagara",
      distance: 65,
      power: "50 kW",
      connector: "CCS2",
      wait: "None",
      pricePerKwh: 22,
    },
  ],
  segments: [
    {
      id: "g1",
      title: "Segment 1 · Highway",
      route: "Bengaluru to Ramanagara",
      consumption: "145",
      endSoc: "45%",
    },
    {
      id: "g2",
      title: "Segment 2 · Highway",
      route: "Ramanagara to Mysuru",
      consumption: "152",
      endSoc: "22%",
    },
  ],
};

// ── Diagnostics ─────────────────────────────────────────────────────────────
export const DIAGNOSTICS = [
  { id: "d1", icon: "speed", label: "Odometer", value: "18,420 km" },
  { id: "d2", icon: "tire-repair", label: "Tire Pressure", value: "34 PSI" },
  { id: "d3", icon: "system-update", label: "Software", value: "v3.2.1" },
];

// ── Billing History ─────────────────────────────────────────────────────────
// Money movements: top-ups, charging deductions, refunds, referral bonuses.
// Negative amount = money out. Positive amount = money in.
// Spans last year, this year, and the last 3 months — so filters differ.
export const BILLING_TRANSACTIONS = [
  // ── This month ───────────────────────────────────────────────────────────
  {
    id: "t1",
    type: "charging",
    description: "Tata Power EZ Charge – Indiranagar",
    sub: "Charging session · 42.5 kWh",
    date: "24 Oct • 4:32 PM",
    timestamp: "2026-10-24T16:32:00",
    amount: -935,
    status: "Completed",
  },
  {
    id: "t2",
    type: "topup",
    description: "Wallet top-up",
    sub: "Visa •••• 8829",
    date: "22 Oct • 10:15 AM",
    timestamp: "2026-10-22T10:15:00",
    amount: 1000,
    status: "Completed",
  },
  {
    id: "t3",
    type: "charging",
    description: "ChargeZone Hub – Koramangala",
    sub: "Charging session · 28.1 kWh",
    date: "21 Oct • 11:15 AM",
    timestamp: "2026-10-21T11:15:00",
    amount: -702,
    status: "Completed",
  },
  {
    id: "t4",
    type: "charging",
    description: "Statiq Charging – Whitefield",
    sub: "Charging session · 65.8 kWh",
    date: "18 Oct • 9:44 PM",
    timestamp: "2026-10-18T21:44:00",
    amount: -1184,
    status: "Completed",
  },
  {
    id: "t5",
    type: "bonus",
    description: "Referral bonus",
    sub: "Priya joined Miles",
    date: "17 Oct • 2:00 PM",
    timestamp: "2026-10-17T14:00:00",
    amount: 100,
    status: "Credited",
  },
  {
    id: "t6",
    type: "charging",
    description: "Jio-bp Pulse – Electronic City",
    sub: "Charging session · 15.2 kWh",
    date: "15 Oct • 1:20 PM",
    timestamp: "2026-10-15T13:20:00",
    amount: -304,
    status: "Completed",
  },
  {
    id: "t7",
    type: "charging",
    description: "Ather Grid – Jayanagar",
    sub: "Charging session · 8.9 kWh",
    date: "12 Oct • 6:10 AM",
    timestamp: "2026-10-12T06:10:00",
    amount: -134,
    status: "Completed",
  },

  // ── Last month ───────────────────────────────────────────────────────────
  {
    id: "t8",
    type: "topup",
    description: "Wallet top-up",
    sub: "HDFC •••• 4412",
    date: "28 Sep • 3:20 PM",
    timestamp: "2026-09-28T15:20:00",
    amount: 500,
    status: "Completed",
  },
  {
    id: "t9",
    type: "charging",
    description: "ChargeZone – HSR Layout",
    sub: "Charging session · 32.4 kWh",
    date: "28 Sep • 8:12 PM",
    timestamp: "2026-09-28T20:12:00",
    amount: -810,
    status: "Completed",
  },
  {
    id: "t10",
    type: "refund",
    description: "Session cancelled",
    sub: "Auto-refund to wallet",
    date: "15 Sep • 11:30 AM",
    timestamp: "2026-09-15T11:30:00",
    amount: 425,
    status: "Refunded",
  },
  {
    id: "t11",
    type: "charging",
    description: "Tata Power – Bellandur",
    sub: "Charging session · 44.0 kWh",
    date: "04 Sep • 3:40 PM",
    timestamp: "2026-09-04T15:40:00",
    amount: -1056,
    status: "Completed",
  },

  // ── 2–3 months ago ───────────────────────────────────────────────────────
  {
    id: "t12",
    type: "charging",
    description: "Statiq Charging – Marathahalli",
    sub: "Charging session · 26.7 kWh",
    date: "22 Aug • 9:30 AM",
    timestamp: "2026-08-22T09:30:00",
    amount: -668,
    status: "Completed",
  },
  {
    id: "t13",
    type: "topup",
    description: "Wallet top-up",
    sub: "UPI • Google Pay",
    date: "10 Aug • 7:00 PM",
    timestamp: "2026-08-10T19:00:00",
    amount: 1500,
    status: "Completed",
  },

  // ── Earlier this year ────────────────────────────────────────────────────
  {
    id: "t14",
    type: "charging",
    description: "Jio-bp Pulse – Whitefield",
    sub: "Charging session · 22.1 kWh",
    date: "14 Jun • 10:22 AM",
    timestamp: "2026-06-14T10:22:00",
    amount: -398,
    status: "Completed",
  },
  {
    id: "t15",
    type: "charging",
    description: "Tata Power – Koramangala",
    sub: "Charging session · 41.2 kWh",
    date: "03 Feb • 6:45 PM",
    timestamp: "2026-02-03T18:45:00",
    amount: -906,
    status: "Completed",
  },

  // ── Last year ────────────────────────────────────────────────────────────
  {
    id: "t16",
    type: "topup",
    description: "Wallet top-up",
    sub: "Visa •••• 8829",
    date: "15 Nov 2025 • 9:00 AM",
    timestamp: "2025-11-15T09:00:00",
    amount: 2000,
    status: "Completed",
  },
  {
    id: "t17",
    type: "charging",
    description: "Ather Grid – Indiranagar",
    sub: "Charging session · 12.6 kWh",
    date: "19 Nov 2025 • 7:15 AM",
    timestamp: "2025-11-19T07:15:00",
    amount: -189,
    status: "Completed",
  },
];

// ── Location search ─────────────────────────────────────────────────────────
// This list stands in for a real Places Autocomplete API. When you wire
// Google Places later, replace this with an async call that returns the same
// shape: { id, name, address, region }.
export const LOCATION_SUGGESTIONS = [
  {
    id: "l1",
    name: "Indiranagar",
    address: "Bengaluru, Karnataka 560038",
    region: "Bengaluru",
  },
  {
    id: "l2",
    name: "Koramangala",
    address: "Bengaluru, Karnataka 560034",
    region: "Bengaluru",
  },
  {
    id: "l3",
    name: "Whitefield",
    address: "Bengaluru, Karnataka 560066",
    region: "Bengaluru",
  },
  {
    id: "l4",
    name: "HSR Layout",
    address: "Bengaluru, Karnataka 560102",
    region: "Bengaluru",
  },
  {
    id: "l5",
    name: "Electronic City",
    address: "Bengaluru, Karnataka 560100",
    region: "Bengaluru",
  },
  {
    id: "l6",
    name: "MG Road",
    address: "Bengaluru, Karnataka 560001",
    region: "Bengaluru",
  },
  {
    id: "l7",
    name: "Jayanagar",
    address: "Bengaluru, Karnataka 560041",
    region: "Bengaluru",
  },
  {
    id: "l8",
    name: "Malleshwaram",
    address: "Bengaluru, Karnataka 560003",
    region: "Bengaluru",
  },
  {
    id: "l9",
    name: "HSR BDA Complex",
    address: "HSR Layout, Bengaluru 560102",
    region: "Bengaluru",
  },
  {
    id: "l10",
    name: "Phoenix Mall of Asia",
    address: "Yelahanka, Bengaluru 560064",
    region: "Bengaluru",
  },
  {
    id: "l11",
    name: "Mysuru Palace",
    address: "Mysuru, Karnataka 570001",
    region: "Mysuru",
  },
  {
    id: "l12",
    name: "Coorg Hills",
    address: "Madikeri, Karnataka 571201",
    region: "Coorg",
  },
  {
    id: "l13",
    name: "Chennai Central",
    address: "Park Town, Chennai 600003",
    region: "Chennai",
  },
  {
    id: "l14",
    name: "Ooty Lake",
    address: "Udhagamandalam, TN 643001",
    region: "Ooty",
  },
  {
    id: "l15",
    name: "Hyderabad HITEC City",
    address: "Madhapur, Hyderabad 500081",
    region: "Hyderabad",
  },
  {
    id: "l16",
    name: "Pune Koregaon Park",
    address: "Koregaon Park, Pune 411001",
    region: "Pune",
  },
  {
    id: "l17",
    name: "Mumbai Bandra West",
    address: "Bandra West, Mumbai 400050",
    region: "Mumbai",
  },
  {
    id: "l18",
    name: "Delhi Cyber Hub",
    address: "DLF Cyber City, Gurugram 122002",
    region: "Delhi NCR",
  },
];

// Favourites shown above recents in the search modal
export const SAVED_PLACES_LOCATION = [
  {
    id: "sp1",
    icon: "home",
    label: "Home",
    name: "Home",
    address: "12, Indiranagar, Bengaluru, Karnataka 560038",
    coords: { lat: 12.9719, lng: 77.6412 }, // ← add
  },
  {
    id: "sp2",
    icon: "work",
    label: "Work",
    name: "Office",
    address: "Koramangala 5th Block, Bengaluru, Karnataka 560095",
    coords: { lat: 12.9352, lng: 77.6245 }, // ← add
  },
];

// Default recent history — in production, this comes from user activity
export const RECENT_LOCATION_HISTORY = [
  {
    id: "sp1",
    icon: "home",
    label: "Home",
    name: "Home",
    address: "12, Indiranagar, Bengaluru, Karnataka 560038",
    coords: { lat: 12.9719, lng: 77.6412 },
  },
  {
    id: "sp2",
    icon: "work",
    label: "Work",
    name: "Office",
    address: "Koramangala 5th Block, Bengaluru, Karnataka 560095",
    coords: { lat: 12.9352, lng: 77.6245 },
  },
];
