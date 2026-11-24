// Generates the "glyphs" pack: real vector letter/number/symbol/punctuation
// icons extracted from the Inter font (SIL OFL 1.1) via opentype.js.
// Output: src/icon-data/incoming/glyphs/icons.json  (bundle array for compile-icons.mjs)
// Re-run: node scripts/build-glyph-icons.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import opentype from "opentype.js";

const FONT = "node_modules/@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf";
const OUT_DIR = "src/icon-data/incoming/glyphs";
const OUT = join(OUT_DIR, "icons.json");
const VIEW = 24;

const font = opentype.parse(readFileSync(FONT).buffer);

function glyphPath(ch) {
  const path = font.getPath(ch, 0, 0, 100);
  if (!path || !path.commands || !path.commands.length) return null;
  const bb = path.getBoundingBox();
  if (!bb || !(bb.x2 > bb.x1) || !(bb.y2 > bb.y1)) return null;
  return { d: path.toPathData(), bb };
}

// Fit a glyph bbox into the 24x24 viewBox with padding, preserving aspect.
function fit(bb, pad = 3.4) {
  const w = bb.x2 - bb.x1;
  const h = bb.y2 - bb.y1;
  const scale = Math.min((VIEW - pad * 2) / w, (VIEW - pad * 2) / h);
  const cx = (bb.x1 + bb.x2) / 2;
  const cy = (bb.y1 + bb.y2) / 2;
  // Path data is in font units scaled by getPath size=100; we rebuild with a
  // transform instead of rewriting d: emit <path transform="..." d="..."/>.
  const tx = VIEW / 2 - cx * scale;
  const ty = VIEW / 2 - cy * scale;
  return `translate(${tx.toFixed(3)} ${ty.toFixed(3)}) scale(${scale.toFixed(5)})`;
}

const records = [];
const seenSlugs = new Set();

function add({ slug, name, ch, category, tags, style, render, extraMarkup }) {
  if (seenSlugs.has(slug)) throw new Error(`duplicate slug ${slug}`);
  seenSlugs.add(slug);
  const g = glyphPath(ch);
  if (!g) {
    console.warn(`missing glyph for ${JSON.stringify(ch)} (${slug}) — skipped`);
    return;
  }
  const transform = fit(g.bb);
  // Outline variants share path data with their fill twins; fill="none" keeps
  // the markup distinct so compile-time SVG dedupe doesn't drop them.
  const svg = extraMarkup
    ? extraMarkup(transform, g.d)
    : `<path transform="${transform}" d="${g.d}"${render === "stroke" ? ' fill="none"' : ""}/>`;
  records.push({
    name,
    slug,
    category,
    tags,
    style,
    render,
    viewBox: `0 0 ${VIEW} ${VIEW}`,
    svg,
  });
}

// ---- Letters: A-Z and a-z, solid + outline ----
for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
  const lower = ch.toLowerCase();
  add({ slug: `letter-${lower}`, name: `Letter ${ch}`, ch, category: "letters", tags: ["letter", "alphabet", "glyph", "character", "uppercase", "capital", "font"], style: "solid", render: "fill" });
  add({ slug: `letter-${lower}-outline`, name: `Letter ${ch} Outline`, ch, category: "letters", tags: ["letter", "alphabet", "glyph", "character", "uppercase", "capital", "outline", "font"], style: "outline", render: "stroke" });
}
for (const ch of "abcdefghijklmnopqrstuvwxyz") {
  add({ slug: `lowercase-${ch}`, name: `Lowercase ${ch.toUpperCase()}`, ch, category: "letters", tags: ["letter", "alphabet", "glyph", "character", "lowercase", "small", "font"], style: "solid", render: "fill" });
  add({ slug: `lowercase-${ch}-outline`, name: `Lowercase ${ch.toUpperCase()} Outline`, ch, category: "letters", tags: ["letter", "alphabet", "glyph", "character", "lowercase", "small", "outline", "font"], style: "outline", render: "stroke" });
}

// ---- Numbers: standard, outline, circled ----
for (const ch of "0123456789") {
  add({ slug: `number-${ch}`, name: `Number ${ch}`, ch, category: "numbers", tags: ["number", "digit", "numeral", "glyph", "font"], style: "solid", render: "fill" });
  add({ slug: `number-${ch}-outline`, name: `Number ${ch} Outline`, ch, category: "numbers", tags: ["number", "digit", "numeral", "glyph", "outline", "font"], style: "outline", render: "stroke" });
  // Circled: digit scaled to ~9 units centered + stroked circle.
  add({
    slug: `circled-${ch}`,
    name: `Circled ${ch}`,
    ch,
    category: "numbers",
    tags: ["number", "digit", "numeral", "circled", "circle", "badge", "glyph"],
    style: "solid",
    render: "fill",
    extraMarkup: (transform, d) => {
      // Shrink the fitted transform so the digit sits inside the circle.
      const inner = transform.replace(/scale\(([\d.]+)\)/, (_, s) => `scale(${(parseFloat(s) * 0.62).toFixed(5)})`);
      return `<circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.7"/> <path transform="${inner}" d="${d}"/>`;
    },
  });
}

// ---- Symbols ----
const symbols = [
  ["plus", "+", "Plus sign", ["plus", "add", "sum", "math", "symbol"]],
  ["minus", "−", "Minus sign", ["minus", "subtract", "dash", "math", "symbol"]],
  ["multiply", "×", "Multiply sign", ["multiply", "times", "math", "symbol", "x"]],
  ["divide", "÷", "Divide sign", ["divide", "division", "math", "symbol"]],
  ["equals", "=", "Equals sign", ["equals", "equal", "math", "symbol"]],
  ["not-equals", "≠", "Not equals sign", ["not-equals", "different", "math", "symbol"]],
  ["less-than", "<", "Less-than sign", ["less-than", "smaller", "math", "symbol", "angle"]],
  ["greater-than", ">", "Greater-than sign", ["greater-than", "bigger", "math", "symbol", "angle"]],
  ["less-equal", "≤", "Less-than-or-equal sign", ["less-equal", "smaller", "math", "symbol"]],
  ["greater-equal", "≥", "Greater-than-or-equal sign", ["greater-equal", "bigger", "math", "symbol"]],
  ["percent", "%", "Percent sign", ["percent", "percentage", "math", "symbol"]],
  ["ampersand", "&", "Ampersand", ["ampersand", "and", "symbol", "character"]],
  ["at", "@", "At sign", ["at", "mention", "email", "symbol", "character"]],
  ["hash", "#", "Hash sign", ["hash", "hashtag", "number", "pound", "symbol"]],
  ["dollar", "$", "Dollar sign", ["dollar", "money", "usd", "currency", "symbol"]],
  ["euro", "€", "Euro sign", ["euro", "money", "eur", "currency", "symbol"]],
  ["pound-currency", "£", "Pound sign", ["pound", "money", "gbp", "currency", "symbol"]],
  ["yen", "¥", "Yen sign", ["yen", "money", "jpy", "currency", "symbol"]],
  ["tilde", "~", "Tilde", ["tilde", "approx", "wavy", "symbol", "character"]],
  ["pipe", "|", "Vertical bar", ["pipe", "bar", "vertical", "symbol", "character"]],
  ["backslash", "\\", "Backslash", ["backslash", "slash", "symbol", "character"]],
  ["forward-slash", "/", "Forward slash", ["slash", "forward", "divide", "symbol", "character"]],
  ["asterisk", "*", "Asterisk", ["asterisk", "star", "wildcard", "symbol", "character"]],
  ["caret", "^", "Caret", ["caret", "circumflex", "power", "symbol", "character"]],
  ["underscore", "_", "Underscore", ["underscore", "underline", "symbol", "character"]],
  ["degree", "°", "Degree sign", ["degree", "temperature", "angle", "symbol"]],
  ["plus-minus", "±", "Plus-minus sign", ["plus-minus", "plusminus", "math", "symbol"]],
  ["infinity", "∞", "Infinity", ["infinity", "unlimited", "math", "symbol"]],
  ["approximately", "≈", "Approximately equal", ["approximately", "approx", "almost", "math", "symbol"]],
  ["bullet", "•", "Bullet", ["bullet", "dot", "point", "symbol"]],
  ["middot", "·", "Middle dot", ["middot", "dot", "point", "separator", "symbol"]],
  ["section", "§", "Section sign", ["section", "paragraph-mark", "symbol"]],
  ["copyright", "©", "Copyright sign", ["copyright", "copy", "legal", "symbol"]],
  ["registered", "®", "Registered sign", ["registered", "reg", "legal", "symbol"]],
  ["trademark", "™", "Trademark sign", ["trademark", "tm", "legal", "symbol"]],
];
for (const [slug, ch, name, tags] of symbols) {
  add({ slug: `symbol-${slug}`, name, ch, category: "symbols", tags: [...tags, "symbol", "glyph", "character"], style: "solid", render: "fill" });
}

// ---- Punctuation ----
const punctuation = [
  ["period", ".", "Period", ["period", "full-stop", "dot", "punctuation"]],
  ["comma", ",", "Comma", ["comma", "punctuation"]],
  ["exclamation", "!", "Exclamation mark", ["exclamation", "bang", "punctuation"]],
  ["question", "?", "Question mark", ["question", "punctuation"]],
  ["colon", ":", "Colon", ["colon", "punctuation"]],
  ["semicolon", ";", "Semicolon", ["semicolon", "punctuation"]],
  ["apostrophe", "'", "Apostrophe", ["apostrophe", "quote", "single-quote", "punctuation"]],
  ["quotation", "\"", "Quotation mark", ["quotation", "quote", "double-quote", "punctuation"]],
  ["left-parenthesis", "(", "Left parenthesis", ["parenthesis", "bracket", "open", "punctuation"]],
  ["right-parenthesis", ")", "Right parenthesis", ["parenthesis", "bracket", "close", "punctuation"]],
  ["left-bracket", "[", "Left bracket", ["bracket", "square", "open", "punctuation"]],
  ["right-bracket", "]", "Right bracket", ["bracket", "square", "close", "punctuation"]],
  ["left-brace", "{", "Left brace", ["brace", "curly", "open", "punctuation"]],
  ["right-brace", "}", "Right brace", ["brace", "curly", "close", "punctuation"]],
  ["hyphen", "-", "Hyphen", ["hyphen", "dash", "punctuation"]],
  ["en-dash", "–", "En dash", ["dash", "punctuation"]],
  ["em-dash", "—", "Em dash", ["dash", "punctuation"]],
  ["ellipsis", "…", "Ellipsis", ["ellipsis", "dots", "punctuation"]],
  ["guillemet-left", "«", "Left guillemet", ["guillemet", "quote", "angle", "punctuation"]],
  ["guillemet-right", "»", "Right guillemet", ["guillemet", "quote", "angle", "punctuation"]],
];
for (const [slug, ch, name, tags] of punctuation) {
  add({ slug: `punct-${slug}`, name, ch, category: "punctuation", tags: [...tags, "punctuation", "glyph", "character"], style: "solid", render: "fill" });
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, JSON.stringify(records));
console.log(`wrote ${records.length} glyph records to ${OUT}`);
