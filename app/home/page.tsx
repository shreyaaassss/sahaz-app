import type { Metadata } from "next";
import { HomePage } from "@/components/pages";

export const metadata: Metadata = { title: "Home" };

export default function Page() {
  return <HomePage />;
}
