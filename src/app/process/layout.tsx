import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Этапы антикоррозийной обработки автомобиля",
  description: "Как в АванКор проводят антикоррозийную обработку: от осмотра и подготовки автомобиля до нанесения защитных материалов.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
