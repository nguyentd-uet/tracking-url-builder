# tracking-url-builder — Design Spec

**Date:** 2026-06-22
**Status:** Approved (design phase)

## Summary

`tracking-url-builder` is a small, dependency-free npm package that generates
package-tracking URLs from a carrier name and tracking number. It is a drop-in
replacement for the existing [`tracking-url-generator`](https://github.com/michaeljwilliams/tracking-url-generator)
package, with one behavioral change: when the carrier is not in the known list,
it falls back to a [17track.net](https://www.17track.net) universal tracking URL
instead of returning `false`.

The package is for internal use (replacing `tracking-url-generator` in the
Teemazing `cs-project` repo), and lives in its own folder/repo at
`D:\My Project\Teemazing\tracking-url-builder`.

## Goals

- Keep the exact same call signature as the original: `tug(carrier, trackingNumber)`.
- Keep the 8 existing carriers and their direct tracking URLs unchanged.
- Replace the `false` fallback with a 17track.net URL so a usable tracking link
  is (almost) always returned.
- Zero runtime dependencies.

## Non-goals

- No new carriers beyond the original 8 (YAGNI; 17track covers the rest).
- No configurable locale — the 17track URL is fixed to English (`/en`).
- No publishing to the public npm registry at this time (internal use).

## API

```js
import tug from "tracking-url-builder";

tug("FedEx", "123456");
// → "https://www.fedex.com/Tracking?action=track&tracknumbers=123456"

tug("GHTK", "123456");        // unknown carrier → 17track fallback
// → "https://t.17track.net/en#nums=123456"

tug("USPS");                  // missing tracking number → original placeholder behavior
// → "https://tools.usps.com/go/TrackConfirmAction?tLabels=XXXXXXXXXXXXXXX"
```

### Signature

`tug(carrier, trackingNumber = "XXXXXXXXXXXXXXX") → string`

- `carrier` (string): carrier name. Matched **case-sensitively and exactly**
  against the known list (same as the original).
- `trackingNumber` (string, optional): defaults to the placeholder
  `"XXXXXXXXXXXXXXX"` exactly as the original package does.
- Returns: a tracking URL **string**. With the 17track fallback, the function
  no longer returns `false` — there is always a URL to return.

## Behavior

### Known carriers (unchanged from original)

| Carrier      | URL template                                                                                  |
|--------------|-----------------------------------------------------------------------------------------------|
| USPS         | `https://tools.usps.com/go/TrackConfirmAction?tLabels={n}`                                     |
| UPS          | `https://wwwapps.ups.com/WebTracking/track?track=yes&trackNums={n}`                            |
| FedEx        | `https://www.fedex.com/Tracking?action=track&tracknumbers={n}`                                 |
| LaserShip    | `https://www.lasership.com/track/LS{n}`                                                        |
| DHL US       | `http://www.dhl.com/en/express/tracking.html?AWB={n}`                                          |
| DHL Global   | `https://webtrack.dhlglobalmail.com/?trackingnumber={n}`                                       |
| OnTrac       | `https://www.ontrac.com/trackingdetail.asp?tracking={n}`                                       |
| Canada Post  | `https://www.canadapost.ca/cpotools/apps/track/personal/findByTrackNumber?trackingNumber={n}`  |

`{n}` is the tracking number, URL-encoded (see below).

### Fallback (the change)

For any carrier not in the table above, return:

```
https://t.17track.net/en#nums={n}
```

This replaces the original's `return false`.

### Improvement: URL encoding

The tracking number is inserted via `encodeURIComponent(trackingNumber)` instead
of raw string interpolation. This is safer for unusual characters and does not
break compatibility, since tracking numbers are normally alphanumeric. The
`LaserShip` `LS` prefix is applied outside the encoded value.

## Module format

- **ESM** (`export default tug`).
- `package.json` includes `"type": "module"` and `"main": "index.js"`.
- Consumers import with `import tug from "tracking-url-builder"`.

## Project structure

```
tracking-url-builder/
├── index.js            # tug function, ESM (export default tug)
├── package.json        # name, version, type:module, main, scripts.test
├── README.md           # description, usage example, carrier table
├── LICENSE             # GPL-3.0 (derivative of original)
├── .gitignore          # node_modules
└── test/
    └── index.test.js   # node:test + node:assert (built-in, zero-dependency)
```

## Testing

Use the built-in `node:test` runner and `node:assert/strict` (no dev dependencies).
`package.json` `scripts.test` runs `node --test`.

Test cases:
1. Each of the 8 known carriers returns its expected URL for a sample number.
2. An unknown carrier returns the 17track fallback URL.
3. Calling with no tracking number uses the `XXXXXXXXXXXXXXX` placeholder.
4. A tracking number with a special character is URL-encoded in the output.
5. The function never returns `false`.

## Integration (optional, follow-up — not part of this spec's build)

After the package is built and tested, the consuming code in
`cs-project/components/ModalOrderTracking.jsx` line 5 can be switched from:

```js
const tug = require("tracking-url-generator");
```

to:

```js
import tug from "tracking-url-builder";
```

This is a separate, optional step done in the `cs-project` repo, not in this package.

## License

GPL-3.0, matching the original `tracking-url-generator` (this is a derivative work).
