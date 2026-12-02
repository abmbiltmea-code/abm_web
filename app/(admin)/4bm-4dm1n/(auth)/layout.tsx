import AdminSidebar from "@/app/components/admin/AdminSidebar/Index";
import AdminPageHeader from "@/app/components/admin/common/AdminPageHeader";
import { AdminVisitLinkProvider } from "@/app/components/admin/common/AdminVisitLink";
import { getCurrentAdminName } from "@/lib/getCurrentAdmin";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const username = await getCurrentAdminName();

  return (
    <div className="flex h-screen bg-[#F4F4F2]">
      <AdminSidebar username={username} />

      {/* Page header (title, breadcrumb, save button row) + scrollable page */}
      <AdminVisitLinkProvider>
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#F4F4F2]">
          <AdminPageHeader />
          <div className="abm-admin-content flex-1 overflow-y-auto bg-[radial-gradient(ellipse_at_top_right,rgba(227,30,38,0.05),transparent_50%)] px-8 pb-10 pt-6">
            {children}
          </div>
        </main>
      </AdminVisitLinkProvider>
    </div>
  );
}
