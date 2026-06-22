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
