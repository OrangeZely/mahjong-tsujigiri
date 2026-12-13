import type { Metadata } from "next";
import Account from "@/screens/Account";

export const metadata: Metadata = { title: "アカウント | 麻雀 辻斬る！", robots: { index: false } };

export default function AccountPage() {
  return <Account />;
}
