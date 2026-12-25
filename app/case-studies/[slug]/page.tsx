import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type React from "react"
import { LetiCaseStudy } from "@/components/leti-case-study";
import { TippleStudies } from "@/components/tipple-redesign";
import { CASE_STUDIES_COOKIE, verifyToken } from "@/lib/auth";

async function verifyAccess() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CASE_STUDIES_COOKIE)?.value;
  return token ? verifyToken(token) : false;
}

const CASE_STUDY_COMPONENTS: Record<string, React.ComponentType<{ version?: string }>> = {
  "leti": LetiCaseStudy,
  "tipple": TippleStudies,
}

export default async function CaseStudyPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ design?: string }>;
}) {
  if (!(await verifyAccess())) {
    redirect("/");
  }

  const { slug } = await params;
  const Component = CASE_STUDY_COMPONENTS[slug]
  if (!Component) notFound()

  return <Component version={(await searchParams).design} />
}
