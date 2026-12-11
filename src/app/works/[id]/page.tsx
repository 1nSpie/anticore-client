import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { worksApi } from "../worksApi";
import WorkContent from "./WorkContent";

type PageProps = { params: Promise<{ id: string }> };

const loadWork = cache(async (id: string) => {
  const numericId = Number(id);
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(numericId) || numericId < 1) notFound();

  try {
    return await worksApi.getWorkById(numericId);
  } catch (error) {
    if (error instanceof Error && "status" in error && error.status === 404) notFound();
    throw error;
  }
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const work = await loadWork((await params).id);
  return { title: work.title, description: work.description };
}

export default async function Page({ params }: PageProps) {
  const work = await loadWork((await params).id);
  return <WorkContent work={work} />;
}
