import type { Metadata } from "next";
import { GroceriesPage } from "@/components/pages";

export const metadata: Metadata = { title: "Groceries (demo)" };

export default function Page() {
  return <GroceriesPage />;
}
