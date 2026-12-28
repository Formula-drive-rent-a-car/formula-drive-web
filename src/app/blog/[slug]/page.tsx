import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FinalCta } from "@/components/FinalCta";
import { Reveal } from "@/components/Reveal";
import { BlogBody } from "@/components/BlogBody";
import { withDirham } from "@/components/Dirham";
import { ArrowRight, Chevron, WhatsAppIcon } from "@/components/icons";
import { blogPath, postBySlug, postPath, posts, relatedCars } from "@/data/blog";
import { carPath, imageAlt } from "@/data/fleet";
import { acceptedLicencesPath, business } from "@/data/site";
import { whatsappUrl } from "@/lib/whatsapp";
import { blogPostLd } from "@/lib/schema";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = postBySlug((await params).slug);
  if (!post) return {};
  const path = postPath(post);
  return {
    title: post.metaTitle,
    description: post.description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      siteName: business.name,
      title: `${post.metaTitle} | Formula Drive Dubai`,
      description: post.description,
      locale: "en_AE",
      publishedTime: post.published,
      modifiedTime: post.updated,
      images: [{ url: post.hero.src, width: post.hero.width, height: post.hero.height, alt: post.hero.alt }],
    },
    twitter: { card: "summary_large_image", title: `${post.metaTitle} | Formula Drive Dubai`, description: post.description },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();
  const cars = relatedCars(post);
  const published = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dubai",
  }).format(new Date(`${post.published}T00:00:00+04:00`));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostLd(post)) }} />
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
              <li>
                <Link href={blogPath} className="link">
                  Guides
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-charcoal">
                {post.title}
              </li>
            </ol>
          </nav>

          <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-6">
            <h1 className="t-h2 lg:col-span-8">{post.title}</h1>
            <p className="t-small text-muted lg:col-span-4 lg:col-start-9 lg:self-end">
              <time dateTime={post.published}>{published}</time>
              {" · "}
              Formula Drive Rent a Car, Dubai Marina
            </p>
          </div>

          <p className="t-body mt-8 max-w-[68ch]">{post.answer}</p>

          <div className="relative mt-10 aspect-[4/3] overflow-hidden bg-grey lg:mt-12 lg:aspect-[16/9]">
            <Image
              src={post.hero.src}
              alt={post.hero.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: post.hero.position }}
            />
          </div>

          <aside aria-labelledby="quick-facts-title" className="mt-12 bg-grey p-6 lg:p-8">
            <h2 id="quick-facts-title" className="t-h3">
              Quick facts
            </h2>
            <dl className="mt-6 grid gap-5 md:grid-cols-2">
              {post.quickFacts.map((fact) => (
                <div key={fact.label}>
                  <dt className="t-small text-muted">{fact.label}</dt>
                  <dd className="mt-1">{withDirham(fact.value)}</dd>
                </div>
              ))}
            </dl>
          </aside>

          {post.sections.map((section) => (
            <section key={section.id} aria-labelledby={`${section.id}-title`} className="mt-16 lg:mt-20">
              <h2 id={`${section.id}-title`} className="t-h3">
                {section.heading}
              </h2>
              <BlogBody paragraphs={section.paragraphs} bullets={section.bullets} />
            </section>
          ))}

          <section aria-labelledby="fleet-links-title" className="mt-16 lg:mt-20">
            <h2 id="fleet-links-title" className="t-h3">
              Cars from the current fleet
            </h2>
            <p className="mt-5 max-w-[68ch]">
              These cars are listed on the Formula Drive site. Open a page for photographs, reference specifications and the current listed daily rate.
            </p>
            <ul className="mt-8 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
              {cars.map((car) => (
                <li key={car.slug}>
                  <Link href={carPath(car)} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-grey">
                      <Image
                        src={car.images[0].src}
                        alt={imageAlt(car, 0)}
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                        style={{ objectPosition: car.images[0].position }}
                      />
                    </div>
                    <h3 className="t-h3 mt-4 group-hover:text-red">{car.name}</h3>
                    <span className="t-small mt-2 inline-flex items-center gap-2 font-semibold">
                      View car <ArrowRight className="size-4" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/#fleet" className="link font-semibold text-red">
                Full fleet
              </Link>
              <Link href="/#faq" className="link font-semibold text-red">
                Rental FAQ
              </Link>
              <Link href={acceptedLicencesPath} className="link font-semibold text-red">
                Accepted driving licences
              </Link>
              <Link href="/#contact" className="link font-semibold text-red">
                Contact
              </Link>
            </p>
          </section>

          <section aria-labelledby="article-faq-title" className="mt-16 lg:mt-20">
            <h2 id="article-faq-title" className="t-h3">
              Frequently asked questions
            </h2>
            <div className="mt-6 flex flex-col gap-2">
              {post.faqs.map((faq) => (
                <details key={faq.q} className="group -mx-[var(--margin)] px-[var(--margin)] open:bg-grey lg:-ml-6 lg:mr-0 lg:px-6">
                  <summary className="t-h3 flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 font-medium group-open:text-red [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <Chevron className="size-6 shrink-0 transition-transform duration-[280ms] ease-[var(--ease-out)] group-open:rotate-180" />
                  </summary>
                  <p className="max-w-[68ch] pb-6">{withDirham(faq.a)}</p>
                </details>
              ))}
            </div>
          </section>

          <section aria-labelledby="article-book-title" className="mt-16 lg:mt-20">
            <h2 id="article-book-title" className="t-h3">
              Book from Dubai Marina
            </h2>
            <p className="mt-5 max-w-[68ch]">
              Collect at JW Marriott Hotel Dubai Marina or Princess Tower, or ask for delivery. WhatsApp {business.phones[0].display} first, then{" "}
              {business.phones[1].display}.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {business.phones.map((phone, i) => (
                <a
                  key={phone.whatsapp}
                  href={whatsappUrl("Hello Formula Drive, I'd like to rent a supercar in Dubai Marina. Could you share availability?", phone.whatsapp)}
                  target="_blank"
                  rel="noopener"
                  className={i === 0 ? "btn btn-red" : "btn btn-dark"}
                >
                  <WhatsAppIcon /> WhatsApp {phone.display}
                </a>
              ))}
            </div>
          </section>
        </article>
        <FinalCta />
      </main>
      <Footer />
      <Reveal />
    </>
  );
}
