import { formatAED, type Car } from "@/data/fleet";
import { business } from "@/data/site";

export function whatsappUrl(message: string, number: string = business.whatsapp.e164) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export const generalEnquiry = whatsappUrl(
  "Hello Formula Drive, I'd like to rent a car. Could you share availability?",
);

export function listedRateLine(car: Pick<Car, "pricePerDayAED" | "vatLabel">) {
  return car.pricePerDayAED
    ? `Listed rate: ${formatAED(car.pricePerDayAED)}/day (${car.vatLabel})`
    : "Listed rate: Price on request";
}

export function carEnquiry(
  car: Pick<Car, "name" | "pricePerDayAED" | "vatLabel">,
  opts: { from?: string; to?: string; location?: string; driver?: string } = {},
  number: string = business.whatsapp.e164,
) {
  const lines = [`Hello Formula Drive, I'm interested in the ${car.name}.`, listedRateLine(car)];
  if (opts.from && opts.to) lines.push(`Dates: ${opts.from} to ${opts.to}`);
  else if (opts.from) lines.push(`From: ${opts.from}`);
  if (opts.location) lines.push(`Pick-up: ${opts.location}`);
  if (opts.driver) lines.push(`Name: ${opts.driver}`);
  lines.push("Is it available?");
  return whatsappUrl(lines.join("\n"), number);
}
