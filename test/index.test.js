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
