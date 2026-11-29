import type { Metadata } from "next";
import { HelpPage } from "@/components/InfoPages";

export const metadata: Metadata = { title: "Help" };

export default function Page() {
  return <HelpPage />;
}
