import type { Metadata } from "next";
import ProfilePage from "../../../views/profile/profile-page.tsx";

export const metadata: Metadata = { title: "내 정보" };

export default function Page() {
  return <ProfilePage />;
}
