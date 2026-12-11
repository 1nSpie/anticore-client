import type { Metadata } from "next";
import WorksPageContent from "./WorksPageContent";
import { worksApi } from "./worksApi";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Примеры антикоррозийной обработки автомобилей",
  description: "Примеры выполненных работ АванКор по антикоррозийной обработке автомобилей разных марок и моделей.",
};

export default async function WorksPage() {
  const [works, categories] = await Promise.all([
    worksApi.getWorks({ published: true }),
    worksApi.getWorkCategories(),
  ]);

  return <WorksPageContent works={works} categories={categories} />;
}
