import { Route, Routes } from "react-router-dom";
import { AppEffects } from "@/components/AppShell";
import { SkipLink } from "@/components/SkipLink";
import { Landing } from "@/components/Landing";
import { AccessibilityPage, HelpPage, PrivacyPage } from "@/components/InfoPages";
import { NotFoundView } from "@/components/NotFoundView";
import {
  AssistantPage,
  GroceriesPage,
  HomePage,
  MedicinePage,
  ProfilePage,
  ReportPage,
  TripsPage,
  WelcomePage,
} from "@/components/pages";

export default function App() {
  return (
    <>
      <SkipLink />
      <AppEffects />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/trips" element={<TripsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/delivery/medicine" element={<MedicinePage />} />
        <Route path="/delivery/groceries" element={<GroceriesPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/accessibility" element={<AccessibilityPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="*" element={<NotFoundView />} />
      </Routes>
    </>
  );
}
