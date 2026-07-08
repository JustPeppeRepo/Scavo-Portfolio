import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/session";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-8 sm:px-6">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Admin</p>
          <h1 className="font-serif text-2xl">Portfolio Simona Scavo</h1>
        </div>
        <p className="text-sm text-muted">{session.user.email}</p>
      </header>
      {children}
    </div>
  );
}
