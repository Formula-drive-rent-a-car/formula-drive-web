import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FinalCta } from "@/components/FinalCta";
import { Reveal } from "@/components/Reveal";
import { ArrowRight } from "@/components/icons";
import { blogPath, postPath, posts } from "@/data/blog";
import { business } from "@/data/site";
import { blogIndexLd } from "@/lib/schema";

const title = "Dubai car rental guides";
const description =
  "Practical guides from Formula Drive in Dubai Marina: renting a supercar, driving documents, pick-up at JW Marriott Hotel Dubai Marina, and the current fleet.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: blogPath },
  openGraph: {
    type: "website",
    url: blogPath,
    siteName: business.name,
    title: `${title} | Formula Drive Dubai`,
    description,
    locale: "en_AE",
    images: [{ url: posts[0].hero.src, width: posts[0].hero.width, height: posts[0].hero.height, alt: posts[0].hero.alt }],
  },
  twitter: { card: "summary_large_image", title: `${title} | Formula Drive Dubai`, description },
};

export default function BlogIndexPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogIndexLd) }} />
      <Header />
      <main id="main">
        <div className="frame pt-6 lg:pt-10">
          <nav aria-label="Breadcrumb" className="t-small text-muted">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li>
                <Link href="/" className="link">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-charcoal">
                Guides
              </li>
            </ol>
          </nav>

          <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-6">
            <h1 className="t-h2 lg:col-span-8">
              Dubai car rental <span className="text-red">guides</span>.
            </h1>
            <p className="t-body max-w-[56ch] lg:col-span-4 lg:col-start-9">
              Clear answers before you collect a car from Formula Drive in Dubai Marina.
            </p>
          </div>

          <ul className="mt-14 grid gap-14 lg:mt-20">
            {posts.map((post) => (
              <li key={post.slug}>
                <article className="grid gap-8 lg:grid-cols-12 lg:gap-6">
                  <Link href={postPath(post)} className="relative block aspect-[4/3] overflow-hidden bg-grey lg:col-span-6">
                    <Image
                      src={post.hero.src}
                      alt={post.hero.alt}
                      fill
                      priority
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-cover"
                      style={{ objectPosition: post.hero.position }}
                    />
                  </Link>
                  <div className="flex flex-col justify-center lg:col-span-6 lg:pl-6">
                    <p className="t-small text-muted">
                      <time dateTime={post.published}>
                        {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dubai" }).format(
                          new Date(`${post.published}T00:00:00+04:00`),
                        )}
                      </time>
                    </p>
                    <h2 className="t-h3 mt-3">
                      <Link href={postPath(post)} className="hover:text-red">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-4 max-w-[52ch]">{post.description}</p>
                    <Link href={postPath(post)} className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold">
                      Read the guide <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
        <FinalCta />
      </main>
      <Footer />
      <Reveal />
    </>
  );
}
