import type { Metadata } from "next";
import type { ReactNode } from "react";
import { services } from "../components/servicesData";

export async function generateMetadata({ params }: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const service = services.find((item) => String(item.id) === id);
  if (!service) return {};

  return {
    title: service.title,
    description: `${service.title} в АванКор: описание услуги и расчёт стоимости для вашего автомобиля.`,
  };
}

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
