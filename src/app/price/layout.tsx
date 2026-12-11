import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Услуги и цены на антикоррозийную обработку",
  description: "Услуги АванКор по защите автомобиля от коррозии. Посмотрите виды обработки и рассчитайте стоимость для своего автомобиля.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
