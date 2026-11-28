import type { Metadata } from "next";
import { WorksListClient } from "@/components/WorksListClient";
import { getVisibleProjects } from "@/lib/queries";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Works",
  description:
    "Daftar proyek institusi, sistem pendidikan, dan aplikasi web yang dibangun oleh Usam Muhazir.",
};

export default async function WorksPage() {
  const projects = await getVisibleProjects(false);
  return <WorksListClient projects={projects} />;
}
