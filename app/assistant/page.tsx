import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantPage } from "@/components/pages";

export const metadata: Metadata = { title: "Talk to Sahaz" };

export default function Page() {
  return (
    <Suspense>
      <AssistantPage />
    </Suspense>
  );
}
