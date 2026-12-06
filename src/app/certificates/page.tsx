import type { Metadata } from "next";
import { CertificatesClient } from "@/components/CertificatesClient";
import { getVisibleCertificates } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Sertifikat & Penghargaan",
  description:
    "Sertifikat dan penghargaan yang pernah diraih oleh Usam Muhazir.",
};

export default async function CertificatesPage() {
  const certificates = await getVisibleCertificates();
  return <CertificatesClient certificates={certificates} />;
}
