// Resolves curated collection `terms` against the built search index and writes
// src/data/collections.js with concrete iconIds. Run after icons:build-search:
//   node scripts/build-collections.mjs
// Membership is deterministic: same vocab/fuzzy/synonym rules as
// src/lib/icon-registry.js filterIcons().
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SEARCH = "src/icon-data/search";
const LIMIT = 64;

const directory = JSON.parse(readFileSync(join(SEARCH, "directory.json"), "utf8"));
const vocab = JSON.parse(readFileSync(join(SEARCH, "vocab.json"), "utf8"));
const vocabSet = new Set(vocab);

const postingsShards = {};
for (const file of readdirSync(SEARCH)) {
  if (file.startsWith("postings-")) postingsShards[file] = JSON.parse(readFileSync(join(SEARCH, file), "utf8"));
}
function shardOfTerm(term) {
  let h = 0;
  for (let i = 0; i < term.length; i++) h = (h * 31 + term.charCodeAt(i)) >>> 0;
  return `postings-${String(h % 16).padStart(2, "0")}.json`;
}
const postingCache = new Map();
function loadPostings(term) {
  if (!postingCache.has(term)) postingCache.set(term, postingsShards[shardOfTerm(term)]?.[term] || null);
  return postingCache.get(term);
}

function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

function vocabMatches(term) {
  if (vocabSet.has(term)) return [term];
  const out = [];
  for (const candidate of vocab) {
    if (Math.abs(candidate.length - term.length) > 1) continue;
    if (candidate.startsWith(term) || term.startsWith(candidate) || editDistance(term, candidate, 1) <= 1) out.push(candidate);
  }
  return out;
}

// Keep in sync with SYNONYMS in src/lib/icon-registry.js.
const SYNONYMS = {
  house: ["home"], home: ["house"],
  pic: ["image", "photo"], picture: ["image", "photo"], photo: ["image"], image: ["photo"],
  logo: ["brand"], brands: ["logo"],
  truck: ["delivery", "shipping"], delivery: ["truck", "shipping"], shipping: ["delivery", "truck"],
  cart: ["shopping", "bag"], shopping: ["cart", "bag"], bag: ["shopping", "cart"],
  cellphone: ["mobile", "phone"], mobile: ["phone", "smartphone"], phone: ["mobile", "call"],
  laptop: ["computer", "desktop"], computer: ["laptop", "desktop", "pc"],
  kids: ["child", "baby"], child: ["kids", "baby"], baby: ["child"],
  people: ["user", "users", "group"], group: ["users", "people"], team: ["users", "group"],
  money: ["dollar", "cash", "wallet"], cash: ["money", "dollar"], wallet: ["money"],
  mail: ["email", "message"], email: ["mail", "message"], message: ["mail", "chat"],
  chat: ["message", "comment"], comment: ["chat", "message"],
  gear: ["settings", "cog"], cog: ["settings", "gear"], preferences: ["settings"],
  doc: ["document", "file"], document: ["doc", "file"], file: ["document", "doc"],
  folder: ["directory"], directory: ["folder"],
  astro: ["star"], star: ["astro", "favorite"],
  heart: ["favorite", "like"], like: ["heart", "thumbsup"],
  download: ["save", "export"], upload: ["import", "share"], save: ["download"],
  copy: ["duplicate", "clipboard"], clipboard: ["copy"],
  trash: ["delete", "bin"], delete: ["trash"], bin: ["trash"],
  edit: ["pencil", "write"], pencil: ["edit"], write: ["edit", "pencil"],
  view: ["eye", "show"], eye: ["view", "show"], show: ["view"],
  hide: ["eyeoff"],
  add: ["plus"], plus: ["add", "new"], remove: ["minus"], minus: ["remove"],
  close: ["x", "cross"], x: ["close"], cross: ["close"],
  check: ["tick", "done"], tick: ["check"], done: ["check"],
  warning: ["alert", "caution"], alert: ["warning"], caution: ["warning"],
  info: ["information"], information: ["info"],
  help: ["question", "support"], question: ["help"],
  calendar: ["date", "schedule"], date: ["calendar"], schedule: ["calendar"],
  clock: ["time", "timer"], time: ["clock"], timer: ["clock"],
  map: ["location", "pin"], location: ["map", "pin"], pin: ["map", "location"],
  navigation: ["navigate", "compass", "route"], navigate: ["navigation", "compass"],
  compass: ["navigation"], route: ["navigation", "map"],
  music: ["audio", "note"], audio: ["music", "sound"], sound: ["audio"],
  video: ["movie", "play"], movie: ["video"], play: ["video", "media"],
  camera: ["photo", "image"], mic: ["microphone"], microphone: ["mic"],
  lock: ["security", "private"], unlock: ["lock", "open"], private: ["lock"],
  security: ["shield", "lock"], shield: ["security", "protection"], protection: ["shield"],
  database: ["server", "storage"], server: ["database", "cloud"], storage: ["database"],
  cloud: ["server"], network: ["wifi", "globe"], wifi: ["network", "wireless"],
  globe: ["world", "internet"], world: ["globe"], internet: ["globe", "network"],
  browser: ["web", "chrome"], web: ["browser", "internet"], chrome: ["browser"],
  code: ["code2", "developer", "programming"], programming: ["code", "developer"],
  terminal: ["console", "command"], console: ["terminal"], command: ["terminal"],
  bug: ["debug", "error"], debug: ["bug"], error: ["bug", "alert"],
  rocket: ["launch", "startup"], launch: ["rocket"],
  trophy: ["award", "winner"], award: ["trophy", "badge"], badge: ["award"],
  gift: ["present"], present: ["gift"],
  flag: ["marker"], marker: ["flag", "pin"],
  bookmark: ["save", "favorite"],
  tag: ["label", "hashtag"], label: ["tag"], hashtag: ["tag"],
  percent: ["discount"], discount: ["percent", "sale"], sale: ["discount", "percent"],
  dollar: ["money", "usd", "cash"], usd: ["dollar", "money"], euro: ["money"],
  bitcoin: ["crypto", "btc"], crypto: ["bitcoin"], btc: ["bitcoin"],
  chart: ["graph", "analytics", "stats"], graph: ["chart"], analytics: ["chart", "stats"],
  stats: ["chart", "analytics"], dashboard: ["chart", "layout"],
  brain: ["ai", "intelligence", "neural"], ai: ["brain", "intelligence"],
  robot: ["bot", "ai"], bot: ["robot", "ai"],
  game: ["gaming", "controller"], gaming: ["game"], controller: ["game"],
  dice: ["game"], joystick: ["game", "controller"],
  stethoscope: ["medical", "doctor", "health"], medical: ["health", "doctor"],
  doctor: ["medical", "health"], health: ["medical", "heart"], pill: ["medical", "health"],
  hospital: ["medical", "health"], ambulance: ["medical", "health"],
  dumbbell: ["fitness", "gym", "exercise"], fitness: ["gym", "exercise"], gym: ["fitness"],
  car: ["vehicle", "auto"], vehicle: ["car"], auto: ["car"],
  plane: ["flight", "airplane"], flight: ["plane"], airplane: ["plane"],
  train: ["rail"], bus: ["vehicle"], bike: ["bicycle", "cycle"], bicycle: ["bike"],
  ship: ["boat"], boat: ["ship"],
  house2: ["home"], building: ["office", "home"], office: ["building", "work"],
  briefcase: ["work", "business"], work: ["briefcase", "office"], business: ["briefcase"],
  handshake: ["deal", "agreement"], deal: ["handshake", "sale"],
  crown: ["premium", "vip"], premium: ["crown", "star"], vip: ["crown", "premium"],
  sparkle: ["sparkles", "magic", "star"], magic: ["sparkle", "wand"],
  wand: ["magic", "sparkle"],
  camera2: ["camera"],
  mic2: ["mic"],
};

function expandToken(token) {
  const terms = vocabMatches(token);
  for (const syn of SYNONYMS[token] || []) {
    if (vocabSet.has(syn) && !terms.includes(syn)) terms.push(syn);
  }
  return terms;
}

function mergeUnion(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { out.push(a[i]); i++; j++; }
    else if (a[i] < b[j]) { out.push(a[i]); i++; }
    else { out.push(b[j]); j++; }
  }
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}

function intersect(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { out.push(a[i]); i++; j++; }
    else if (a[i] < b[j]) i++;
    else j++;
  }
  return out;
}

// Names like "0", "a", "4x4", "a Outline" are pack-internal labels, not
// usable collection members.
function isJunkName(name) {
  return name.length < 2 || /^\d/.test(name) || /^[a-z] (outline|filled|solid|duotone|bold|light|rounded|sharp)$/i.test(name);
}

function stub(idx) {
  return {
    id: directory.ids[idx],
    name: directory.names[idx],
    idx,
  };
}

async function resolveQuery(q) {
  const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let idxs = null;
  for (const token of tokens) {
    const terms = expandToken(token);
    if (!terms.length) return [];
    let union = [];
    for (const term of terms) {
      const list = loadPostings(term);
      if (list && list.length) union = union.length ? mergeUnion(union, list) : list.slice();
    }
    idxs = idxs === null ? union : intersect(idxs, union);
    if (!idxs.length) return [];
  }
  if (idxs === null) return [];
  const out = idxs.map(stub);
  out.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  return out;
}

// Collection definitions (terms) — same content previously hand-written.
const definitions = JSON.parse(readFileSync("scripts/collections-defs.json", "utf8"));

const collections = [];
for (const def of definitions) {
  const seen = new Set();
  const picked = [];
  const perTerm = Math.max(4, Math.ceil(LIMIT / def.terms.length));
  for (const term of def.terms) {
    const list = await resolveQuery(term);
    let taken = 0;
    for (const icon of list) {
      if (seen.has(icon.id) || isJunkName(icon.name)) continue;
      seen.add(icon.id);
      picked.push(icon.id);
      if (++taken >= perTerm || picked.length >= LIMIT) break;
    }
    if (picked.length >= LIMIT) break;
  }
  collections.push({ slug: def.slug, name: def.name, description: def.description, iconIds: picked.slice(0, LIMIT) });
  console.log(`${def.slug}: ${picked.length} icons`);
}

const body = `// @ts-nocheck
// Generated by scripts/build-collections.mjs from scripts/collections-defs.json
// against the local search index. Do not edit by hand.
export const collections = ${JSON.stringify(collections, null, 2)};
`;
writeFileSync("src/data/collections.js", body);
console.log(`wrote ${collections.length} collections`);
