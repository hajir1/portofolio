import type { Metadata } from "next";
import { CertificatesClient } from "@/components/CertificatesClient";

export const metadata: Metadata = {
  title: "Sertifikat & Penghargaan",
  description:
    "Sertifikat dan penghargaan yang pernah diraih oleh Usam Muhazir.",
};

export default function CertificatesPage() {
  return <CertificatesClient />;
}
