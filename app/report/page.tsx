import type { Metadata } from "next";
import { ReportPage } from "@/components/pages";

export const metadata: Metadata = { title: "Report a barrier" };

export default function Page() {
  return <ReportPage />;
}
