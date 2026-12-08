import { Tabs } from "@/components/tabs";
import { requireUser } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireUser("ADMIN");

  return (
    <div className="space-y-5">
      <Tabs
        tabs={[
          { href: "/admin", code: "OVERVIEW", label: "總覽" },
          { href: "/admin/teachers", code: "TUTORS", label: "老師" },
        ]}
      />
      {children}
    </div>
  );
}
