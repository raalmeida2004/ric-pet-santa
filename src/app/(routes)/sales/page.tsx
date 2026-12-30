import { notFound } from "next/navigation";
import SalesReportView from "@/components/pets-santa/sales-report-view";
import { isOwner } from "@/lib/auth/owner";
import { getSalesReport } from "@/lib/billing/sales-report";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sales report", robots: { index: false } };

export default async function SalesPage() {
  // Anyone else gets "page not found", so they can't tell the report exists.
  if (!(await isOwner())) notFound();
  return <SalesReportView report={await getSalesReport()} />;
}
