import { redirect } from "next/navigation";
import { DashboardTabs } from "./tabs";
import { requireUser } from "@/lib/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role === "ADMIN") redirect("/admin");

  const tabs = [
    { href: "/dashboard", label: "我的課程" },
    ...(user.role === "TEACHER" ? [{ href: "/dashboard/slots", label: "開課時段" }] : []),
    { href: "/dashboard/profile", label: "個人檔案" },
  ];

  return (
    <div className="space-y-6">
      <DashboardTabs tabs={tabs} />
      {children}
    </div>
  );
}
