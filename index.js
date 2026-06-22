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
