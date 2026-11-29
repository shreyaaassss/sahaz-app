import type { Metadata } from "next";
import { TripsPage } from "@/components/pages";

export const metadata: Metadata = { title: "My trips" };

export default function Page() {
  return <TripsPage />;
}
