
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  USER: "@miles/user",
  TOKEN: "@miles/token",
  ONBOARDED: "@miles/onboarded",
  LOCATION: "@miles/location",
  RECENT_LOCATIONS: "@miles/recent_locations",
};


export async function saveUser(userObject) {
  try {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(userObject));
  } catch (e) {
    console.error("[auth] saveUser failed:", e);
  }
}

const INDIA_COUNTRY_CODE = "91";

export const normalizeIndianPhone = (phone) => {
  if (!phone) {
    throw new Error("Phone number is required.");
  }

  const digits = String(phone).replace(/\D/g, "");

  let nationalNumber;

  if (digits.length === 10) {
    nationalNumber = digits;
  } else if (digits.length === 12 && digits.startsWith(INDIA_COUNTRY_CODE)) {
    nationalNumber = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    nationalNumber = digits.slice(1);
  } else {
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }

  if (!/^[6-9]\d{9}$/.test(nationalNumber)) {
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }

  return `${INDIA_COUNTRY_CODE}${nationalNumber}`;
};

export async function getUser() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error("[auth] getUser failed:", e);
    return null;
  }
}


export async function saveToken(token) {
  try {
    await AsyncStorage.setItem(KEYS.TOKEN, token);
  } catch (e) {
    console.error("[auth] saveToken failed:", e);
  }
}

export async function getToken() {
  try {
    return await AsyncStorage.getItem(KEYS.TOKEN);
  } catch (e) {
    console.error("[auth] getToken failed:", e);
    return null;
  }
}


export async function isAuthenticated() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USER);
    return raw !== null;
  } catch (e) {
    return false;
  }
}

export async function clearAuth() {
  try {
    await AsyncStorage.multiRemove([KEYS.USER, KEYS.TOKEN]);
  } catch (e) {
    console.error("[auth] clearAuth failed:", e);
  }
}


let onboardedCache = null;

export async function setOnboarded() {
  onboardedCache = true;
  try {
    await AsyncStorage.setItem(KEYS.ONBOARDED, "true");
  } catch (e) {
    console.error("[auth] setOnboarded failed:", e);
  }
}

export function peekOnboarded() {
  return onboardedCache;
}

export async function isOnboarded() {
  if (onboardedCache !== null) return onboardedCache;
  try {
    const v = await AsyncStorage.getItem(KEYS.ONBOARDED);
    onboardedCache = v === "true";
    return onboardedCache;
  } catch (e) {
    return false;
  }
}


export async function saveLocation(location) {
  try {
    await AsyncStorage.setItem(KEYS.LOCATION, JSON.stringify(location));
  } catch (e) {
    console.error("[auth] saveLocation failed:", e);
  }
}

export async function getLocation() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LOCATION);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error("[auth] getLocation failed:", e);
    return null;
  }
}

export async function clearLocation() {
  try {
    await AsyncStorage.removeItem(KEYS.LOCATION);
  } catch (e) {
    console.error("[auth] clearLocation failed:", e);
  }
}

export async function saveRecentLocationsLocally(locations) {
  try {
    await AsyncStorage.setItem(KEYS.RECENT_LOCATIONS, JSON.stringify(locations));
  } catch (e) {
    console.error("[auth] saveRecentLocationsLocally failed:", e);
  }
}

export async function getRecentLocationsLocally() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.RECENT_LOCATIONS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("[auth] getRecentLocationsLocally failed:", e);
    return [];
  }
}
