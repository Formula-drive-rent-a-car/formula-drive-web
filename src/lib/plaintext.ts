import { blogPath, blogPlainText, postPath, posts } from "@/data/blog";
import { acceptedLicencesPath, business, faqs, idpExemptLicenceRegions, locations } from "@/data/site";
import { carPath, cars, categoryLabel, formatAED, generalConditions, pricesChecked } from "@/data/fleet";

// Plain-text versions of the site for AI assistants and agents (/llms.txt, /pricing.md).
// Generated from the same data as the pages, so they never drift from what is shown.
const abs = (path: string) => `${business.url}${path}`;
const price = (n: number | null, vat: string) => (n ? `${formatAED(n)} per day, ${vat}` : "Price on request");

export function llmsTxt() {
  return [
    `# ${business.name}`,
    "",
    `> Owner-operated luxury, sports and SUV car rental in Dubai Marina, UAE, in business since ${business.foundingDate}. ${cars.length} cars, booked directly by WhatsApp, phone or email.`,
    "",
    `- Phone and WhatsApp: ${business.phones.map((phone) => phone.display).join(" · ")} · Email: ${business.email}`,
    `- Roadside assistance (24/7): ${business.roadside.display}`,
    ...locations.map(
      (l) =>
        `- ${l.name} (${l.detail}): ${l.addressLines.join(", ")}. Open ${l.hours.toLowerCase()}. Calls and WhatsApp: ${business.phones.map((phone) => phone.display).join(", ")}. Google profile: ${l.google}`,
    ),
    "- Delivery to hotels, homes and the airport across Dubai.",
    `- Prices last checked ${pricesChecked}.`,
    "",
    "## Fleet",
    "",
    ...cars.map((c) => `- [${c.name}](${abs(carPath(c))}): ${categoryLabel(c)}. ${price(c.pricePerDayAED, c.vatLabel)}.`),
    "",
    "## Rental terms",
    "",
    ...generalConditions.map((t) => `- ${t}`),
    "",
    "## FAQ",
    "",
    ...faqs.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## Accepted driving licences",
    "",
    `UAE residents need a valid UAE driving licence and Emirates ID. Visitors need a passport, visit/tourist visa, and a valid home-country driving licence. Visitors holding a valid driving licence issued in any of the UAE/RTA-approved countries below can drive in Dubai without an International Driving Permit (IDP); visitors from all other countries need an IDP alongside their home licence. Full list: ${abs(acceptedLicencesPath)}`,
    "",
    ...idpExemptLicenceRegions.flatMap((group) => [`### ${group.region}`, "", group.countries.join(", "), ""]),
    "## Guides",
    "",
    ...posts.flatMap((post) => [`### [${post.title}](${abs(postPath(post))})`, "", blogPlainText(post), ""]),
    "## More",
    "",
    `- [Accepted driving licences](${abs(acceptedLicencesPath)})`,
    `- [Guides](${abs(blogPath)})`,
    `- [Full price list](${abs("/pricing.md")})`,
    `- [Home page](${abs("/")})`,
    "",
  ].join("\n");
}

export function pricingMd() {
  const rows = [...cars].sort((a, b) => (b.pricePerDayAED ?? 0) - (a.pricePerDayAED ?? 0));
  return [
    `# Prices — ${business.name}, Dubai`,
    "",
    `Daily rental prices in UAE dirhams (AED), excluding 5% VAT. Last checked ${pricesChecked}.`,
    "Insurance and 250 km per day are included. Minimum rental 24 hours; weekly and monthly rentals on request.",
    "",
    "| Car | Type | AED per day (excl. VAT) | Page |",
    "|---|---|---|---|",
    ...rows.map((c) => `| ${c.name} | ${categoryLabel(c)} | ${c.pricePerDayAED ? c.pricePerDayAED.toLocaleString("en-US") : "On request"} | ${abs(carPath(c))} |`),
    "",
    "## Terms for every car",
    "",
    ...generalConditions.map((t) => `- ${t}`),
    "",
    ...cars
      .filter((c) => c.conditions.length)
      .flatMap((c) => [`## ${c.name}: extra terms`, "", ...c.conditions.map((t) => `- ${t}`), ""]),
    "## How to book",
    "",
    `Call or WhatsApp ${business.phones.map((phone) => phone.display).join(" or ")}, or email ${business.email} with the car and dates. The total, deposit and documents are confirmed before you commit; nothing is charged online. A zero deposit option is available at an additional charge.`,
    "",
  ].join("\n");
}
