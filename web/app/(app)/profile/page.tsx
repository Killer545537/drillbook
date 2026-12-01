import type { Metadata } from "next";

import { ProfileOverview } from "@/components/profile/overview.tsx";
import { ProfileHeader } from "@/components/profile/profile-header.tsx";
import { ProfileTabs } from "@/components/profile/profile-tabs.tsx";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your Drillbook progress and study preferences.",
  robots: { index: false, follow: true },
};

export default function ProfilePage() {
  return (
    <>
      <ProfileHeader />
      <ProfileTabs overview={<ProfileOverview />} />
    </>
  );
}
