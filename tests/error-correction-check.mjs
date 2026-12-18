import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "error-correction.html"), "utf8");
const scriptMatch = html.match(/<!--EXT-SCRIPT--><script>([\s\S]*?)<\/script><!--\/EXT-SCRIPT-->/);
assert.ok(scriptMatch, "Error correction studio must contain its lab script");

// Minimal stand-in for the DOM, enough to load the lab script and drive the SECDED panel.
const els = new Map();
const ctx = new Proxy({}, { get: () => () => ({ width: 0 }) });
const el = id => {
  if (!els.has(id)) els.set(id, { id, value: "", textContent: "", className: "", innerHTML: "", style: {}, options: [], dataset: {}, width: 900, height: 240, addEventListener() {}, appendChild() {}, dispatchEvent() {}, getContext: () => ctx, click() {} });
  return els.get(id);
};
const document = { getElementById: el, createElement: () => el("tmp-" + els.size), querySelectorAll: () => [], querySelector: () => null, addEventListener() {} };
new Function("document", "window", scriptMatch[1])(document, {});

const secded = (r, data, flip) => {
  el("h-r").value = String(r);
  el("h-data").value = data;
  el("h-flip").value = flip;
  el("h-out").textContent = "";
  el("h-go").onclick();
  return el("h-out").textContent;
};

let out = secded(3, "1011", "");
assert.match(out, /flipped {4}\[\]/, "Blank flip list must run with zero flips");
assert.match(out, /no error detected/);
assert.match(out, /data recovered: yes/);

out = secded(3, "1011", "0");
assert.match(out, /single error in the overall parity bit — corrected/, "Position 0 must still be corrected");
assert.match(out, /data recovered: yes/);

out = secded(3, "1011", "5");
assert.match(out, /single error at position 5 — corrected/);
assert.match(out, /data recovered: yes/);

out = secded(3, "1011", "2, 5");
assert.match(out, /double error detected/, "Two valid flips must be flagged as uncorrectable");

out = secded(3, "1011", "5, 77");
assert.equal(out, "Invalid flip position 77. Valid positions for the (8,4) codeword are 0 to 7. Nothing was decoded.", "Out-of-range positions must not be dropped silently");

out = secded(3, "1011", "8, -1, x");
assert.match(out, /^Invalid flip positions 8, -1, x\./, "Every invalid position must be named");

out = secded(7, "", "5, 77");
assert.match(out, /^Extended Hamming \(128,120\)/, "The default 5, 77 example stays valid for r = 7");
assert.match(out, /double error detected/);

console.log("Error correction studio checks passed.");
