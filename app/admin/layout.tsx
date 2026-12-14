import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Área da Loja — Casa Firme",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
