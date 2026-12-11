import { navigationLinks } from "@/lib/contants";
import type { MetadataRoute } from "next";
import { blogApiClient } from "./blog/blogApi";
import { services } from "./price/components/servicesData";
import { worksApi } from "./works/worksApi";

export const dynamic = "force-dynamic";

async function getBlogPosts() {
  const limit = 50;
  const firstPage = await blogApiClient.getPosts({ limit });
  const posts = [...firstPage.posts];
  for (let offset = limit; offset < firstPage.total; offset += limit) {
    const page = await blogApiClient.getPosts({ limit, offset });
    posts.push(...page.posts);
  }
  return posts;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.SITE_LINK || "https://xn--80aaag6amsblus.xn--p1ai";
  const [posts, works] = await Promise.allSettled([
    getBlogPosts(),
    worksApi.getWorks({ published: true }),
  ]);
  if (posts.status === "rejected") console.error("Sitemap: blog API unavailable", posts.reason);
  if (works.status === "rejected") console.error("Sitemap: works API unavailable", works.reason);

  return [
    ...navigationLinks.map(({ link }) => ({ url: new URL(link, baseUrl).href })),
    ...services.filter(({ available }) => available).map(({ id }) => ({
      url: new URL(`/price/${id}`, baseUrl).href,
    })),
    ...(posts.status === "fulfilled" ? posts.value : []).map(({ id, updatedAt }) => ({
      url: new URL(`/blog/${id}`, baseUrl).href,
      lastModified: updatedAt,
    })),
    ...(works.status === "fulfilled" ? works.value : []).map(({ id, updatedAt }) => ({
      url: new URL(`/works/${id}`, baseUrl).href,
      lastModified: updatedAt,
    })),
  ];
}
