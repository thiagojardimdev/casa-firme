import type { MetadataRoute } from "next";

/** Loja fictícia: fica fora do Google para ninguém procurar por ela achando que existe. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
