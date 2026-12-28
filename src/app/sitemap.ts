import type { MetadataRoute } from "next";
import { blogPath, postPath, posts } from "@/data/blog";
import { acceptedLicencesPath, business } from "@/data/site";
import { carPath, cars, fleetCapturedAt } from "@/data/fleet";

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date(fleetCapturedAt);
  return [
    { url: `${business.url}/`, lastModified: updated, changeFrequency: "weekly", priority: 1 },
    { url: `${business.url}${acceptedLicencesPath}`, lastModified: updated, changeFrequency: "monthly", priority: 0.7 },
    { url: `${business.url}${blogPath}`, lastModified: new Date(posts[0]?.updated ?? fleetCapturedAt), changeFrequency: "weekly", priority: 0.7 },
    ...posts.map((post) => ({
      url: `${business.url}${postPath(post)}`,
      lastModified: new Date(post.updated),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      images: [`${business.url}${post.hero.src}`],
    })),
    ...cars.map((car) => ({
      url: `${business.url}${carPath(car)}`,
      lastModified: updated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: car.images.map((img) => `${business.url}${img.src}`),
    })),
  ];
}
