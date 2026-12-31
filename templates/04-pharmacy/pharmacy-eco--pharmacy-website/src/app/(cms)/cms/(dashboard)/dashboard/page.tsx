import BreadcrumbAtom from "@/components/cms/atoms/breadcrumb-atom";
import DashboardOverview from "@/components/cms/organisms/dashboard";

export default function DashboardPage() {
  const breadcrumb = [
    {
      label: "Dashboard",
      href: null
    }
  ];

  return (
    <div className="flex flex-col gap-4">
      <BreadcrumbAtom list={breadcrumb} />
      <DashboardOverview />
    </div>
  );
}
