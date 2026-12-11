import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Частые вопросы об антикоррозийной обработке",
  description: "Когда делать антикор, сколько времени занимает обработка и что входит в комплексную защиту автомобиля.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
