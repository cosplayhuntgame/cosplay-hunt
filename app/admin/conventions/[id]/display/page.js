"use server"

import { loadConvention } from "@/lib/data/conventions";
import { getSiteUrl } from "@/lib/siteUrl";
import ConventionDisplayPage from "./components/DisplayPage";

export default async function AdminConventionPage({ params }) {
  const { id } = await params;

  const [convention, siteUrl] = await Promise.all([loadConvention(id), getSiteUrl()]);

  return (
      <ConventionDisplayPage convention={convention} siteUrl={siteUrl} />
  );
}