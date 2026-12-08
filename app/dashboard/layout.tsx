import { redirect } from "next/navigation";
import { Tabs } from "@/components/tabs";
import { requireUser } from "@/lib/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role === "ADMIN") redirect("/admin");

  const tabs = [
    { href: "/dashboard", code: "SCHEDULE", label: "我的課程" },
    ...(user.role === "TEACHER" ? [{ href: "/dashboard/slots", code: "SLOTS", label: "開課時段" }] : []),
    { href: "/dashboard/profile", code: "PROFILE", label: "個人檔案" },
  ];

  return (
    <div className="space-y-5">
      <Tabs tabs={tabs} />
      {children}
    </div>
  );
}
