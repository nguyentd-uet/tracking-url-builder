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
