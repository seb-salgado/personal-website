import { notFound } from "next/navigation";
import { Comparison } from "./comparison";

export default async function StealthPreview({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  if (process.env.NODE_ENV !== "development" && process.env.NEXT_PUBLIC_VERCEL_ENV !== "preview") notFound();
  const { set } = await searchParams;
  const group = set === "original" || set === "light" ? set : "colors";
  return <Comparison key={group} group={group} />;
}
