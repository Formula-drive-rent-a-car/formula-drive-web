import { acceptedLicencesFaqs, acceptedLicencesPath, business, faqs, locations } from "@/data/site";
import { carPath, cars, formatAED, type Car } from "@/data/fleet";
import { blogPath, postPath, posts, type BlogPost } from "@/data/blog";

// Structured data (JSON-LD). Absolute URLs use the canonical www host.
const abs = (path: string) => `${business.url}${path}`;
export const businessId = abs("/#business");

export const businessLd = {
  "@type": "AutoRental",
  "@id": businessId,
  name: business.name,
  url: abs("/"),
  foundingDate: business.foundingDate,
  logo: abs("/brand/formula-drive-logo-red-black.svg"),
  image: abs("/fleet/lamborghini-evo-spider/01.webp"),
  telephone: business.phones.map((phone) => phone.tel),
  email: business.email,
  priceRange: "AED 170–3,000 per day",
  address: {
    "@type": "PostalAddress",
    streetAddress: "JW Marriott Hotel Dubai Marina",
    addressLocality: "Dubai",
    addressCountry: "AE",
  },
  geo: { "@type": "GeoCoordinates", latitude: 25.077268, longitude: 55.140353 },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "10:00",
      closes: "22:00",
    },
  ],
  contactPoint: business.phones.map((phone) => ({
    "@type": "ContactPoint",
    telephone: phone.tel,
    contactType: "reservations",
    availableLanguage: ["English"],
  })),
  sameAs: [locations[0].google, ...business.social.map((s) => s.href)],
  // Princess Tower office, the second Formula Drive location in Dubai Marina.
  department: locations.slice(1).map((loc) => ({
    "@type": "AutoRental",
    "@id": abs(`/#${loc.id}`),
    name: `${business.name} | ${loc.name}`,
    telephone: business.phones.map((phone) => phone.tel),
    address: { "@type": "PostalAddress", streetAddress: loc.addressLines[0], addressLocality: "Dubai Marina, Dubai", addressCountry: "AE" },
    geo: { "@type": "GeoCoordinates", latitude: 25.088821, longitude: 55.146889 },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "10:00",
        closes: "22:00",
      },
    ],
    sameAs: [loc.google],
  })),
};

export function productLd(car: Car) {
  return {
    "@type": "Product",
    "@id": abs(`${carPath(car)}#car`),
    name: car.name,
    description: car.summary || car.tagline,
    brand: { "@type": "Brand", name: car.brand },
    image: car.images.map((img) => abs(img.src)),
    url: abs(carPath(car)),
    ...(car.pricePerDayAED
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "AED",
            price: car.pricePerDayAED,
            description: `${formatAED(car.pricePerDayAED)} per day, ${car.vatLabel}`,
            availability: "https://schema.org/InStock",
            url: abs(carPath(car)),
            seller: { "@id": businessId },
          },
        }
      : {}),
  };
}

export const homeLd = {
  "@context": "https://schema.org",
  "@graph": [
    businessLd,
    {
      "@type": "ItemList",
      name: "Formula Drive rental fleet",
      itemListElement: cars.map((car, i) => ({ "@type": "ListItem", position: i + 1, url: abs(carPath(car)), name: car.name })),
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

export const acceptedLicencesLd = {
  "@context": "https://schema.org",
  "@graph": [
    businessLd,
    {
      "@type": "FAQPage",
      mainEntity: acceptedLicencesFaqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
        { "@type": "ListItem", position: 2, name: "Accepted driving licences", item: abs(acceptedLicencesPath) },
      ],
    },
  ],
};

export function carLd(car: Car) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      businessLd,
      productLd(car),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
          { "@type": "ListItem", position: 2, name: "Fleet", item: abs("/#fleet") },
          { "@type": "ListItem", position: 3, name: car.name, item: abs(carPath(car)) },
        ],
      },
    ],
  };
}

export const blogIndexLd = {
  "@context": "https://schema.org",
  "@graph": [
    businessLd,
    {
      "@type": "CollectionPage",
      "@id": abs(`${blogPath}#page`),
      name: "Dubai car rental guides",
      url: abs(blogPath),
      isPartOf: { "@id": abs("/#business") },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: posts.map((post, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: abs(postPath(post)),
          name: post.title,
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
        { "@type": "ListItem", position: 2, name: "Guides", item: abs(blogPath) },
      ],
    },
  ],
};

export function blogPostLd(post: BlogPost) {
  const path = postPath(post);
  return {
    "@context": "https://schema.org",
    "@graph": [
      businessLd,
      {
        "@type": "BlogPosting",
        "@id": abs(`${path}#article`),
        headline: post.title,
        description: post.description,
        datePublished: post.published,
        dateModified: post.updated,
        inLanguage: "en-AE",
        mainEntityOfPage: abs(path),
        image: abs(post.hero.src),
        author: { "@id": businessId },
        publisher: { "@id": businessId },
        about: { "@id": businessId },
      },
      {
        "@type": "FAQPage",
        mainEntity: post.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
          { "@type": "ListItem", position: 2, name: "Guides", item: abs(blogPath) },
          { "@type": "ListItem", position: 3, name: post.title, item: abs(path) },
        ],
      },
    ],
  };
}
