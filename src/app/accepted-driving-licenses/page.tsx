import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FinalCta } from "@/components/FinalCta";
import { Reveal } from "@/components/Reveal";
import { AcceptedLicences } from "@/components/AcceptedLicences";
import { ArrowLeft, WhatsAppIcon } from "@/components/icons";
import { acceptedLicencesPath, business, locations } from "@/data/site";
import { whatsappUrl } from "@/lib/whatsapp";
import { acceptedLicencesLd } from "@/lib/schema";

const title = "Accepted driving licences in Dubai";
const description =
  "UAE residents need a UAE driving licence and Emirates ID. Visitors need a passport, visit visa and home-country licence. See which UAE/RTA-approved countries can drive in Dubai without an IDP.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: acceptedLicencesPath },
  openGraph: {
    type: "website",
    url: acceptedLicencesPath,
    siteName: business.name,
    title: `${title} | Formula Drive Dubai`,
    description,
    locale: "en_AE",
    images: [{ url: "/fleet/lamborghini-evo-spider/01.webp", width: 1915, height: 1200, alt: "Lamborghini Huracán EVO Spyder from the Formula Drive fleet" }],
  },
  twitter: { card: "summary_large_image", title: `${title} | Formula Drive Dubai`, description },
};

export default function AcceptedDrivingLicensesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(acceptedLicencesLd) }} />
      <Header />
      <main id="main">
        <article className="frame pt-6 lg:pt-10">
          <nav aria-label="Breadcrumb" className="t-small text-muted">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li>
                <Link href="/" className="link">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-charcoal">
                Accepted driving licences
              </li>
            </ol>
          </nav>

          <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-6">
            <h1 className="t-h2 lg:col-span-8">
              Accepted driving <span className="text-red">licences</span> in Dubai.
            </h1>
            <p className="t-body max-w-[56ch] lg:col-span-4 lg:col-start-9">
              Check what you need before you collect a car from Formula Drive in Dubai Marina.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:mt-16">
            <section aria-labelledby="residents-title" className="bg-grey p-6 lg:p-8">
              <h2 id="residents-title" className="t-h3">
                UAE residents
              </h2>
              <p className="mt-4 max-w-[46ch]">A valid UAE driving licence and Emirates ID.</p>
            </section>
            <section aria-labelledby="visitors-title" className="bg-grey p-6 lg:p-8">
              <h2 id="visitors-title" className="t-h3">
                Visitors
              </h2>
              <p className="mt-4 max-w-[52ch]">
                A passport, visit/tourist visa, and a valid home-country driving licence. Visitors holding a valid
                driving licence issued in any of the UAE/RTA-approved countries below can drive in Dubai without an
                International Driving Permit (IDP). Visitors from all other countries need an IDP alongside their home
                licence.
              </p>
            </section>
          </div>

          <section aria-labelledby="countries-title" className="mt-20 lg:mt-28">
            <h2 id="countries-title" className="t-h2">
              UAE/RTA-approved <span className="text-red">countries</span>.
            </h2>
            <p className="mt-6 max-w-[62ch]">
              If your licence was issued in one of these countries, you can drive in Dubai on that licence without an
              IDP. Confirm your documents with us on WhatsApp when you book.
            </p>
            <div className="mt-10">
              <AcceptedLicences />
            </div>
          </section>

          <section aria-labelledby="book-title" className="mt-20 lg:mt-28">
            <h2 id="book-title" className="t-h2">
              Ready to <span className="text-red">drive</span>?
            </h2>
            <p className="mt-6 max-w-[56ch]">
              Browse the fleet, then message us on WhatsApp. Collect from JW Marriott Hotel Dubai Marina, our main
              location, or from Princess Tower.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/#fleet" className="btn btn-dark">
                <ArrowLeft /> Back to the fleet
              </Link>
              {business.phones.map((phone, i) => (
                <a
                  key={phone.whatsapp}
                  href={whatsappUrl("Hello Formula Drive, I'd like to rent a car. Could you share availability?", phone.whatsapp)}
                  target="_blank"
                  rel="noopener"
                  className={i === 0 ? "btn btn-red" : "btn btn-dark"}
                >
                  <WhatsAppIcon /> WhatsApp {phone.display}
                </a>
              ))}
            </div>
            <ul className="mt-10 grid gap-6 md:grid-cols-2">
              {locations.map((loc) => (
                <li key={loc.id}>
                  <h3 className="t-h3">{loc.name}</h3>
                  <p className="t-small mt-1 font-semibold text-red">{loc.detail}</p>
                  <address className="mt-3 not-italic">
                    {loc.addressLines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                </li>
              ))}
            </ul>
          </section>
        </article>
        <FinalCta />
      </main>
      <Footer />
      <Reveal />
    </>
  );
}
