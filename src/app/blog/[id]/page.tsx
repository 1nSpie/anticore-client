import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { isAxiosError } from "axios";
import { blogApiClient } from "../blogApi";
import BlogPostContent from "./BlogPostContent";

type PageProps = { params: Promise<{ id: string }> };

const loadBlogPost = cache(async (id: string) => {
  const numericId = Number(id);
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(numericId) || numericId < 1) notFound();

  try {
    return await blogApiClient.getPostById(numericId);
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) notFound();
    throw error;
  }
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await loadBlogPost((await params).id);
  return { title: post.title, description: post.excerpt };
}

export default async function Page({ params }: PageProps) {
  const post = await loadBlogPost((await params).id);
  const relatedPosts = await blogApiClient.getRelatedPosts(post.id).catch((error) => {
    console.error("Could not load related blog posts", error);
    return [];
  });
  return <BlogPostContent post={post} relatedPosts={relatedPosts} />;
}
