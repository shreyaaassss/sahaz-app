import type { Metadata } from "next";
import { MedicinePage } from "@/components/pages";

export const metadata: Metadata = { title: "Medicine delivery (demo)" };

export default function Page() {
  return <MedicinePage />;
}
