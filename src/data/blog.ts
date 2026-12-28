import { acceptedLicencesPath } from "@/data/site";
import { carBySlug, carPath } from "@/data/fleet";

export const blogPath = "/blog/";

export type BlogFaq = { q: string; a: string };

export type BlogSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  published: string;
  updated: string;
  hero: { src: string; width: number; height: number; alt: string; position?: string };
  answer: string;
  quickFacts: { label: string; value: string }[];
  sections: BlogSection[];
  faqs: BlogFaq[];
  relatedCarSlugs: string[];
};

function carLink(slug: string) {
  const car = carBySlug(slug);
  if (!car) throw new Error(`Blog article links a car that is not in the fleet: ${slug}`);
  return `[${car.name}](${carPath(car)})`;
}

const ferrari = carLink("ferrari-f8-spider");
const lamboSpider = carLink("lamborghini-evo-spider");
const urusBlue = carLink("rent-lamborghini-urus");
const urusGreen = carLink("lamborghini-urus-green");
const porsche911 = carLink("porsche-911-gts-spider");
const boxster = carLink("porsche-718-boxster-convertible");
const g63 = carLink("mercedes-benz-g63");
const bmw4 = carLink("bmw-4-series-convertible");
const mustang = carLink("ford-mustang-gt-v8-5-0l");

export const posts: BlogPost[] = [
  {
    slug: "renting-a-supercar-in-dubai-marina",
    title: "Renting a supercar in Dubai Marina: complete guide",
    metaTitle: "Renting a supercar in Dubai Marina: complete guide",
    description:
      "How to rent a Ferrari, Lamborghini or Porsche in Dubai Marina: documents, age, deposit, mileage, pick-up at JW Marriott Hotel Dubai Marina, and the Formula Drive fleet.",
    published: "2026-12-28",
    updated: "2026-12-28",
    hero: {
      src: "/fleet/ferrari-f8-spider/01.webp",
      width: 2470,
      height: 2734,
      alt: "Open-top yellow Ferrari F8 Spider with the Dubai Marina skyline",
      position: "50% 72%",
    },
    answer:
      "You can rent a supercar in Dubai Marina if you are 23 or older, you hold the right driving documents, and you confirm the car, deposit and dates before you collect. Formula Drive Rent a Car has been in business in Dubai since 2013. Pick up at JW Marriott Hotel Dubai Marina, at Princess Tower, or ask for delivery. Insurance and 250 km per day are included. Message WhatsApp +971 55 945 3676 first, or +971 55 791 6550, with the car and your dates.",
    quickFacts: [
      { label: "Main pick-up", value: "JW Marriott Hotel Dubai Marina" },
      { label: "Second location", value: "Princess Tower, Dubai Marina, Dubai, UAE" },
      { label: "Hours", value: "Daily, 10 am – 10 pm" },
      { label: "Minimum driver age", value: "23+" },
      { label: "Security deposit", value: "AED 1,000 to AED 5,000 depending on the car; zero-deposit option at an additional charge" },
      { label: "Mileage", value: "250 km/day included; extra km AED 3 / AED 5 / AED 10 depending on car tier" },
      { label: "WhatsApp and call", value: "+971 55 945 3676, then +971 55 791 6550" },
      { label: "In business", value: "Dubai, since 2013" },
    ],
    relatedCarSlugs: [
      "ferrari-f8-spider",
      "lamborghini-evo-spider",
      "rent-lamborghini-urus",
      "lamborghini-urus-green",
      "porsche-911-gts-spider",
      "porsche-718-boxster-convertible",
      "mercedes-benz-g63",
      "bmw-4-series-convertible",
    ],
    sections: [
      {
        id: "why-marina",
        heading: "Why collect a supercar in Dubai Marina",
        paragraphs: [
          "Dubai Marina is a waterfront district on the city’s coast, between Jumeirah Beach Residence and the approach to Palm Jumeirah. For a visitor, that location is practical: you are already near the promenade, the beach, and the road network that leads toward Downtown Dubai, Sheikh Zayed Road and the Palm.",
          "Formula Drive’s main location is JW Marriott Hotel Dubai Marina. The second location is Princess Tower, Dubai Marina, Dubai, UAE. Both counters are open daily from 10 am to 10 pm. WhatsApp enquiries are answered around the clock.",
          "If you land at the airport, you do not have to come to the Marina first. Formula Drive can deliver a car to your hotel or home, or to the airport timed to your flight’s landing. Tell the team where and when on WhatsApp.",
          "The company owns its fleet, so the booking goes to the people who keep the keys. There is no online checkout. You send the car and dates, the team confirms the price, deposit and documents, and then you agree a pick-up or delivery time. See [how booking works](/#faq) on the home page, or go straight to [contact](/#contact).",
        ],
      },
      {
        id: "which-car",
        heading: "Which supercar fits the trip",
        paragraphs: [
          "Choose the car for the people and the roads you will actually use, not only for the photograph. The current Formula Drive [fleet](/#fleet) includes open-top supercars, a supercar SUV, sports convertibles and luxury SUVs.",
        ],
        bullets: [
          `Two-seat open-top: the ${ferrari} is listed as a 3.9-litre twin-turbo V8 convertible with seating for two. The ${lamboSpider} is listed with a 5.2-litre naturally aspirated V10. Boot space on a two-seat supercar is limited, so plan luggage around hotel storage if you are travelling with large cases.`,
          `More seats, still a supercar: the Lamborghini Urus is in the fleet in [blue](${carPath(carBySlug("rent-lamborghini-urus")!)}) and [green](${carPath(carBySlug("lamborghini-urus-green")!)}). It is classed as both a supercar and an SUV. The ${g63} is a five-seat luxury SUV if you need height, space and a more upright driving position.`,
          `Sports convertibles for a longer Marina stay: the ${porsche911} is listed with a 2+2 layout. The ${boxster} is a two-seat mid-engine roadster. The ${bmw4} is a four-seat open-top if you want a premium convertible without stepping into the supercar tier.`,
        ],
      },
      {
        id: "documents",
        heading: "Documents you need before you drive",
        paragraphs: [
          "UAE residents need a valid UAE driving licence and Emirates ID.",
          `Visitors need a passport, a visit or tourist visa, and a valid home-country driving licence. An International Driving Permit is also required unless the licence was issued in a UAE/RTA-approved country. The full list of those countries is on the [accepted driving licences](${acceptedLicencesPath}) page. If your country is not on that list, arrange the International Driving Permit in your home country before you travel. Carry the permit with the original licence.`,
          "Rules can depend on visa type. Confirm your documents with Formula Drive on WhatsApp when you book, and check current RTA guidance if your situation is unusual, for example a transit visa.",
        ],
      },
      {
        id: "age-deposit-mileage",
        heading: "Age, deposit, mileage and rental length",
        paragraphs: [
          "Drivers must be 23 and above.",
          "A refundable security deposit between AED 1,000 and AED 5,000 is required, depending on the car, ideally held on a credit card. A zero-deposit option is available at an additional charge. Ask when you enquire.",
          "The minimum rental period is 24 hours. Daily, weekly and monthly rentals are available.",
          `Insurance and 250 km per day are included. Extra kilometres are charged at AED 3 per km for models such as the ${mustang} and standard or executive cars; AED 5 per km for luxury models such as the Mercedes-AMG G 63 and Porsche Boxster; and AED 10 per km for supercars and exotics such as Ferrari and Lamborghini. If you plan a day trip beyond the city, add up the likely distance before you leave so the extra-kilometre charge is not a surprise.`,
          "Listed daily rates exclude 5% VAT. The total, deposit and documents are confirmed before you commit. Nothing is charged online. Open a car page for the current listed daily rate, specifications and terms.",
        ],
      },
      {
        id: "driving-in-dubai",
        heading: "Driving in Dubai after you leave the Marina",
        paragraphs: [
          "Dubai traffic drives on the right. Follow posted speed limits. Speed cameras are widely used, and fines are issued for speeding and for other offences such as using a handheld phone while driving. Fine amounts change, so treat any figure you see on a third-party site as unofficial until you check current Dubai Police or RTA information.",
          "Salik is Dubai’s electronic toll system. You do not stop at a booth. A charge is recorded when the car passes a Salik gate. Toll rates vary by time of day and can change, so check the current tariff on the official Salik channels. Ask Formula Drive how Salik crossings on your rental are recorded and settled. Do not assume a rental car is exempt.",
          "Wear a seatbelt. Do not drink and drive. Keep your licence and passport or Emirates ID available if you are stopped.",
          "If something goes wrong with the car, Formula Drive lists 24/7 roadside assistance on 800-4845, and WhatsApp support around the clock.",
        ],
      },
      {
        id: "book-and-collect",
        heading: "How to book and collect",
        paragraphs: [
          "Open the fleet and choose a car. Message WhatsApp +971 55 945 3676, or +971 55 791 6550, with the car, dates and whether you want Marina pick-up or delivery. Confirm the listed rate, VAT, deposit, mileage and documents in the same chat. Collect at JW Marriott Hotel Dubai Marina or Princess Tower during opening hours, or meet the delivery.",
          "Walk around the car at handover, note any existing marks, and ask how fuel, Salik and the deposit return will be handled. Keep the rental agreement with you while you drive.",
          `Ready to choose? Start with the ${ferrari}, the ${lamboSpider}, the ${urusBlue} or the ${urusGreen}, then [browse the full fleet](/#fleet).`,
        ],
      },
    ],
    faqs: [
      {
        q: "Can a tourist rent a supercar in Dubai Marina?",
        a: "Yes, if you are 23 or older and you have the documents Formula Drive asks for. Visitors need a passport, visit/tourist visa and a valid home-country driving licence. An International Driving Permit is also required unless the licence was issued in a UAE/RTA-approved country.",
      },
      {
        q: "Where do I collect a Formula Drive supercar?",
        a: "The main location is JW Marriott Hotel Dubai Marina. The second location is Princess Tower, Dubai Marina, Dubai, UAE. Both are open daily, 10 am to 10 pm. Cars can also be delivered to your hotel, home or the airport.",
      },
      {
        q: "How old do I need to be to rent a supercar in Dubai?",
        a: "Formula Drive requires drivers to be 23 and above.",
      },
      {
        q: "Is there a security deposit on a supercar rental?",
        a: "Yes. A refundable security deposit between AED 1,000 and AED 5,000 is required, depending on the car. A zero-deposit option is available at an additional charge.",
      },
      {
        q: "How many kilometres are included?",
        a: "250 km per day are included. Extra kilometres are charged at AED 3, AED 5 or AED 10 per km depending on the car tier.",
      },
      {
        q: "How do I book?",
        a: "Message WhatsApp +971 55 945 3676 or +971 55 791 6550, or call the same numbers, with the car and dates. Formula Drive confirms charges, terms and documents before you commit. Nothing is charged online.",
      },
    ],
  },
];

export function postPath(post: Pick<BlogPost, "slug">) {
  return `/blog/${post.slug}/`;
}

export function postBySlug(slug: string) {
  return posts.find((post) => post.slug === slug);
}

export function relatedCars(post: BlogPost) {
  return post.relatedCarSlugs.map((slug) => {
    const car = carBySlug(slug);
    if (!car) throw new Error(`Blog article links a car that is not in the fleet: ${slug}`);
    return car;
  });
}

const linkPattern = /\[([^\]]+)\]\(([^)]+)\)/g;

export function blogPlainText(post: BlogPost) {
  const strip = (text: string) => text.replace(linkPattern, "$1");
  return [
    post.title,
    post.answer,
    ...post.quickFacts.map((fact) => `${fact.label}: ${fact.value}`),
    ...post.sections.flatMap((section) => [section.heading, ...section.paragraphs.map(strip), ...(section.bullets ?? []).map(strip)]),
    ...post.faqs.flatMap((faq) => [faq.q, faq.a]),
  ].join("\n\n");
}

export function blogWordCount(post: BlogPost) {
  return blogPlainText(post).trim().split(/\s+/).length;
}
