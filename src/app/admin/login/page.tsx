import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Login Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/admin") ? next : "/admin";

  return (
    <div className="container" style={{ maxWidth: "440px" }}>
      <div className="card">
        <h1 className="h-section" style={{ marginBottom: "var(--space-2)" }}>
          Admin Login
        </h1>
        <p className="text-sm" style={{ marginTop: 0, marginBottom: "var(--space-5)" }}>
          Masuk untuk mengelola artikel dan menu navigasi blog.
        </p>
        <LoginForm nextPath={safeNext} />
      </div>
    </div>
  );
}
