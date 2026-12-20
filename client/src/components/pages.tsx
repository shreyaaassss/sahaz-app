"use client";

import { useSearchParams } from "react-router-dom";
import { Gate } from "./AppShell";
import { HomeView } from "./HomeView";
import { Onboarding } from "./Onboarding";
import { ProfileView } from "./ProfileView";
import { SahazApp } from "./SahazApp";
import { TripsView } from "./TripsView";
import { ReportView } from "./ReportView";
import { DemoOrderView } from "./DemoOrderView";

export const HomePage = () => <Gate>{(d) => <HomeView data={d} />}</Gate>;
export const WelcomePage = () => <Gate requireOnboarded={false}>{(d) => <Onboarding data={d} />}</Gate>;
export const TripsPage = () => <Gate>{(d) => <TripsView data={d} />}</Gate>;
export const ProfilePage = () => <Gate>{(d) => <ProfileView data={d} />}</Gate>;
export const ReportPage = () => <Gate>{(d) => <ReportView data={d} />}</Gate>;

export function AssistantPage() {
  const [params] = useSearchParams();
  // Arriving by an in-app tap counts as a user gesture, so speech may start straight away.
  const activated = typeof navigator !== "undefined" && !!(navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive;
  return <Gate>{(d) => <SahazApp data={d} autoStart={activated} intent={params.get("go")} />}</Gate>;
}
export const MedicinePage = () => <Gate>{(d) => <DemoOrderView data={d} kind="medicine" />}</Gate>;
export const GroceriesPage = () => <Gate>{(d) => <DemoOrderView data={d} kind="groceries" />}</Gate>;
