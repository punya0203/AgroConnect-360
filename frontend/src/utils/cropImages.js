// Crop pictures.
// 1) the photo the farmer uploaded (image.url), if there is one and it loads
// 2) otherwise a bundled picture from /public/crops/<crop>.jpg
//    -> to use your own real photos, just replace those .jpg files (same names).
const KEYWORDS = [
  ["tomato", "tomato"], ["onion", "onion"], ["potato", "potato"], ["carrot", "carrot"],
  ["cauliflower", "cauliflower"], ["cabbage", "cabbage"], ["brinjal", "brinjal"], ["eggplant", "brinjal"],
  ["spinach", "spinach"], ["palak", "spinach"], ["okra", "okra"], ["bhindi", "okra"],
  ["chilli", "chilli"], ["chili", "chilli"], ["banana", "banana"], ["pomegranate", "pomegranate"],
  ["mango", "mango"], ["grape", "grapes"], ["basmati", "rice"], ["rice", "rice"], ["paddy", "rice"],
  ["ragi", "ragi"], ["finger millet", "ragi"], ["toor", "dal"], ["dal", "dal"], ["pigeon", "dal"],
  ["maize", "maize"], ["corn", "maize"], ["wheat", "wheat"], ["gehun", "wheat"], ["jowar", "jowar"], ["sorghum", "jowar"],
  ["turmeric", "turmeric"], ["haldi", "turmeric"], ["coriander", "coriander"], ["pepper", "pepper"],
  ["cardamom", "cardamom"], ["coffee", "coffee"], ["groundnut", "groundnut"], ["peanut", "groundnut"],
  ["sugarcane", "sugarcane"], ["bean", "beans"],
];
const CATEGORY = { vegetables: "vegetables", fruits: "fruits", grains: "grains", spices: "spices" };

export const cropFallback = (crop) => {
  const name = String(crop?.name || crop?.cropName || "").toLowerCase();
  const hit = KEYWORDS.find(([k]) => name.includes(k));
  const slug = hit ? hit[1] : CATEGORY[String(crop?.category || "").toLowerCase()] || "other";
  return `/crops/${slug}.jpg`;
};

// URL to show for a crop (always something)
export const cropImg = (crop) => crop?.image?.url || crop?.imageUrl || cropFallback(crop);

// <img onError={(e) => imgFallback(e, crop)} /> — swaps a broken photo for the bundled picture
export const imgFallback = (e, crop) => {
  const fb = cropFallback(crop);
  if (!e.currentTarget.src.endsWith(fb)) e.currentTarget.src = fb;
};

// ── Real photos, looked up automatically by crop name ───────────────────────
// Used only when the crop has no uploaded photo. Uses Wikipedia's free image
// API (no API key). Results are cached in localStorage so each crop name is
// looked up once. If nothing is found (or offline) the bundled picture is used.
const PHOTO_KEY = "ac_cropphoto_v1:";
const CATEGORY_HINT = { vegetables: "vegetable", fruits: "fruit", grains: "grain", spices: "spice" };
const inflight = new Map();

const photoQuery = (crop) => {
  const base = String(crop?.name || crop?.cropName || "")
    .replace(/\(.*?\)/g, " ")
    .replace(/\b(raw|fresh|organic|grade\s*a)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const hint = CATEGORY_HINT[String(crop?.category || "").toLowerCase()] || "";
  return { base, query: hint && !base.toLowerCase().includes(hint) ? `${base} ${hint}` : base };
};

// Cached photo URL for a crop ("" = looked up, none found, undefined = not looked up yet)
export const cachedCropPhoto = (crop) => {
  try {
    const v = localStorage.getItem(PHOTO_KEY + photoQuery(crop).base.toLowerCase());
    return v === null ? undefined : v === "-" ? "" : v;
  } catch { return undefined; }
};

export const fetchCropPhoto = (crop) => {
  const { base, query } = photoQuery(crop);
  if (!base) return Promise.resolve("");
  const key = base.toLowerCase();
  if (inflight.has(key)) return inflight.get(key);

  const url =
    "https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrlimit=4" +
    `&gsrsearch=${encodeURIComponent(query)}&prop=pageimages&piprop=thumbnail&pithumbsize=600` +
    "&format=json&origin=*";

  const p = fetch(url)
    .then((r) => r.json())
    .then((d) => {
      const pages = Object.values(d?.query?.pages || {}).sort((a, b) => a.index - b.index);
      const hit = pages.find((pg) => pg.thumbnail?.source && !/\.svg/i.test(pg.thumbnail.source));
      const found = hit ? hit.thumbnail.source : "";
      try { localStorage.setItem(PHOTO_KEY + key, found || "-"); } catch { /* ignore */ }
      return found;
    })
    .catch(() => "")            // network problem: don't cache, try again next time
    .finally(() => inflight.delete(key));

  inflight.set(key, p);
  return p;
};
