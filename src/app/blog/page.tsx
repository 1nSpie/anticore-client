import type { Metadata } from "next";
import BlogPageContent from "./BlogPageContent";
import { blogApiClient } from "./blogApi";

export const metadata: Metadata = {
  title: "Блог об антикоррозийной защите автомобиля",
  description: "Статьи АванКор о защите кузова от коррозии и уходе за автомобилем после обработки.",
};

export default async function BlogPage({ searchParams }: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const query = (await searchParams).category;
  const category = typeof query === "string" && query ? query : "all";
  const [result, categories, featuredPost] = await Promise.all([
    blogApiClient.getPosts({ category: category === "all" ? undefined : category, limit: 20 }),
    blogApiClient.getCategories(),
    blogApiClient.getFeaturedPost(),
  ]);

  return (
    <BlogPageContent
      key={category}
      category={category}
      posts={result.posts}
      categories={[{ id: 0, name: "Все", slug: "all", createdAt: "", updatedAt: "" }, ...categories]}
      featuredPost={featuredPost}
    />
  );
}
