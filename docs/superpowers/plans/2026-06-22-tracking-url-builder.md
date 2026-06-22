# tracking-url-builder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `tracking-url-builder`, a zero-dependency ESM npm package that returns a tracking URL from a carrier name + tracking number, falling back to 17track.net for unknown carriers.

**Architecture:** A single default-exported function `tug(carrier, trackingNumber)` using a `switch` over 8 known carriers. The `default` branch returns a 17track.net URL instead of `false`. Tests use Node's built-in test runner.

**Tech Stack:** Node.js, ESM (`"type": "module"`), `node:test` + `node:assert/strict` (no dependencies).

## Global Constraints

- Package name: `tracking-url-builder` (verbatim in `package.json` `name`).
- Module format: ESM only — `export default`, `package.json` has `"type": "module"`.
- Zero runtime dependencies; zero dev dependencies (use built-in `node:test`).
- License: `GPL-3.0`.
- Call signature MUST stay `tug(carrier, trackingNumber = "XXXXXXXXXXXXXXX")`.
- 8 known carriers and their URL templates are fixed (see spec). Carrier match is exact + case-sensitive.
- Unknown carrier fallback URL: `https://t.17track.net/en#nums=<encoded number>`.
- Tracking number inserted via `encodeURIComponent(...)`.
- Repo root: `D:\My Project\Teemazing\tracking-url-builder` (all paths below are relative to it).

---

### Task 1: Package scaffold (package.json + .gitignore)

**Files:**
- Create: `package.json`
- Create: `.gitignore`

**Interfaces:**
- Consumes: nothing.
- Produces: `npm test` runs `node --test`; package is ESM (`"type": "module"`); entry point `index.js`.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "tracking-url-builder",
  "version": "1.0.0",
  "description": "Generate tracking URLs for common carriers, falling back to 17track.net for unknown carriers.",
  "type": "module",
  "main": "index.js",
  "exports": "./index.js",
  "scripts": {
    "test": "node --test"
  },
  "keywords": ["ship", "shipment", "package", "tracking", "url", "link", "carrier", "17track"],
  "license": "GPL-3.0",
  "files": ["index.js", "README.md", "LICENSE"]
}
```

- [ ] **Step 2: Create `.gitignore`**

```gitignore
node_modules/
*.log
```

- [ ] **Step 3: Verify package.json is valid JSON / npm reads it**

Run: `npm pkg get name type main`
Expected output (order may vary):
```
{
  "name": "tracking-url-builder",
  "type": "module",
  "main": "index.js"
}
```

- [ ] **Step 4: Commit**

```bash
git add package.json .gitignore
git commit -m "chore: scaffold tracking-url-builder package"
```

---

### Task 2: `tug` function — known carriers

**Files:**
- Create: `index.js`
- Test: `test/index.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `export default function tug(carrier, trackingNumber = "XXXXXXXXXXXXXXX") -> string`. Returns the carrier-specific URL for each of the 8 known carriers.

- [ ] **Step 1: Write the failing test**

Create `test/index.test.js`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import tug from "../index.js";

test("known carriers return their direct tracking URLs", () => {
  assert.equal(tug("USPS", "123"), "https://tools.usps.com/go/TrackConfirmAction?tLabels=123");
  assert.equal(tug("UPS", "123"), "https://wwwapps.ups.com/WebTracking/track?track=yes&trackNums=123");
  assert.equal(tug("FedEx", "123"), "https://www.fedex.com/Tracking?action=track&tracknumbers=123");
  assert.equal(tug("LaserShip", "123"), "https://www.lasership.com/track/LS123");
  assert.equal(tug("DHL US", "123"), "http://www.dhl.com/en/express/tracking.html?AWB=123");
  assert.equal(tug("DHL Global", "123"), "https://webtrack.dhlglobalmail.com/?trackingnumber=123");
  assert.equal(tug("OnTrac", "123"), "https://www.ontrac.com/trackingdetail.asp?tracking=123");
  assert.equal(tug("Canada Post", "123"), "https://www.canadapost.ca/cpotools/apps/track/personal/findByTrackNumber?trackingNumber=123");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — cannot find module `../index.js` (file does not exist yet).

- [ ] **Step 3: Write minimal implementation**

Create `index.js`:

```js
/* tracking-url-builder
 * Generate tracking URLs for packages shipped with common carriers,
 * falling back to 17track.net for unknown carriers.
 */

export default function tug(carrier, trackingNumber = "XXXXXXXXXXXXXXX") {
  const n = encodeURIComponent(trackingNumber);

  switch (carrier) {
    case "USPS":
      return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${n}`;
    case "UPS":
      return `https://wwwapps.ups.com/WebTracking/track?track=yes&trackNums=${n}`;
    case "FedEx":
      return `https://www.fedex.com/Tracking?action=track&tracknumbers=${n}`;
    case "LaserShip":
      return `https://www.lasership.com/track/LS${n}`;
    case "DHL US":
      return `http://www.dhl.com/en/express/tracking.html?AWB=${n}`;
    case "DHL Global":
      return `https://webtrack.dhlglobalmail.com/?trackingnumber=${n}`;
    case "OnTrac":
      return `https://www.ontrac.com/trackingdetail.asp?tracking=${n}`;
    case "Canada Post":
      return `https://www.canadapost.ca/cpotools/apps/track/personal/findByTrackNumber?trackingNumber=${n}`;
    default:
      return `https://t.17track.net/en#nums=${n}`;
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS (1 test passing).

- [ ] **Step 5: Commit**

```bash
git add index.js test/index.test.js
git commit -m "feat: add tug() with 8 known carrier URLs"
```

---

### Task 3: 17track fallback, placeholder default, and encoding

**Files:**
- Modify: `test/index.test.js` (append tests)

**Interfaces:**
- Consumes: `tug` from Task 2 (no signature change).
- Produces: verified fallback + edge-case behavior. No new exports.

- [ ] **Step 1: Write the failing tests**

Append to `test/index.test.js`:

```js
test("unknown carrier falls back to 17track.net", () => {
  assert.equal(tug("GHTK", "123456"), "https://t.17track.net/en#nums=123456");
});

test("never returns false", () => {
  assert.notEqual(tug("TotallyUnknownCarrier", "123"), false);
  assert.equal(typeof tug("TotallyUnknownCarrier", "123"), "string");
});

test("missing tracking number uses the XXXXXXXXXXXXXXX placeholder", () => {
  assert.equal(tug("USPS"), "https://tools.usps.com/go/TrackConfirmAction?tLabels=XXXXXXXXXXXXXXX");
});

test("tracking number is URL-encoded", () => {
  assert.equal(tug("FedEx", "12 34/56"), "https://www.fedex.com/Tracking?action=track&tracknumbers=12%2034%2F56");
  assert.equal(tug("Unknown", "12 34"), "https://t.17track.net/en#nums=12%2034");
});
```

- [ ] **Step 2: Run tests to verify the new ones pass**

Run: `npm test`
Expected: PASS — all tests pass (Task 2 implementation already satisfies these because of the `default` branch, placeholder default, and `encodeURIComponent`). If any fail, fix `index.js` to match the spec before continuing.

- [ ] **Step 3: Commit**

```bash
git add test/index.test.js
git commit -m "test: cover 17track fallback, placeholder default, and encoding"
```

---

### Task 4: README and LICENSE

**Files:**
- Create: `README.md`
- Create: `LICENSE`

**Interfaces:**
- Consumes: `tug` usage from Task 2.
- Produces: documentation only.

- [ ] **Step 1: Create `README.md`**

```markdown
# tracking-url-builder

Generate tracking URLs for packages shipped with common carriers, given a carrier
name and tracking number. Unlike `tracking-url-generator`, an **unknown carrier
falls back to a [17track.net](https://www.17track.net) universal tracking URL**
instead of returning `false`.

## Install

```bash
npm install tracking-url-builder
```

## Usage

```js
import tug from "tracking-url-builder";

tug("FedEx", "123456");
// → "https://www.fedex.com/Tracking?action=track&tracknumbers=123456"

tug("GHTK", "123456"); // unknown carrier → 17track fallback
// → "https://t.17track.net/en#nums=123456"

tug("USPS"); // no tracking number → placeholder
// → "https://tools.usps.com/go/TrackConfirmAction?tLabels=XXXXXXXXXXXXXXX"
```

## Supported carriers (direct links)

USPS · UPS · FedEx · LaserShip · DHL US · DHL Global · OnTrac · Canada Post

Any other carrier name returns a 17track.net URL.

## License

GPL-3.0
```

- [ ] **Step 2: Create `LICENSE`**

Use the standard GPL-3.0 license text. Fetch it with:

```bash
curl -fsSL https://www.gnu.org/licenses/gpl-3.0.txt -o LICENSE
```

If offline, copy the GPL-3.0 text from the original `tracking-url-generator` package's `LICENSE` file at `D:\My Project\Teemazing\cs-project\node_modules\tracking-url-generator\LICENSE`.

- [ ] **Step 3: Verify LICENSE is non-empty and is GPL-3.0**

Run: `head -n 1 LICENSE`
Expected: a line containing `GNU GENERAL PUBLIC LICENSE`.

- [ ] **Step 4: Commit**

```bash
git add README.md LICENSE
git commit -m "docs: add README and GPL-3.0 LICENSE"
```

---

### Task 5: Full test run + package check

**Files:**
- None (verification only).

**Interfaces:**
- Consumes: everything above.
- Produces: a verified, publishable package tree.

- [ ] **Step 1: Run the full test suite**

Run: `npm test`
Expected: all tests pass, 0 failures.

- [ ] **Step 2: Verify the packed contents**

Run: `npm pack --dry-run`
Expected: the tarball lists `index.js`, `README.md`, `LICENSE`, and `package.json` (per the `files` field) — and does NOT list `test/` or `docs/`.

- [ ] **Step 3: Smoke-test the public import**

Run:
```bash
node --input-type=module -e "import tug from './index.js'; console.log(tug('FedEx','X1'), '|', tug('Nope','X1'))"
```
Expected:
```
https://www.fedex.com/Tracking?action=track&tracknumbers=X1 | https://t.17track.net/en#nums=X1
```

- [ ] **Step 4: Commit (only if anything changed; otherwise skip)**

```bash
git add -A
git commit -m "chore: verify package builds and tests pass" || echo "nothing to commit"
```

---

## Self-Review Notes

- **Spec coverage:** API signature (Task 2), 8 carriers (Task 2), 17track fallback (Tasks 2–3), no-`false` guarantee (Task 3), placeholder default (Task 3), `encodeURIComponent` (Tasks 2–3), ESM/`type:module` (Task 1), zero deps + `node:test` (Tasks 1–3), structure/README/LICENSE (Tasks 1, 4), `files` excludes test/docs (Tasks 1, 5). All covered.
- **Integration into cs-project** is explicitly out of scope per the spec (optional follow-up).
- **Placeholder scan:** all code/commands are concrete; no TBD/TODO.
- **Type consistency:** single function `tug(carrier, trackingNumber)` used identically across all tasks.
