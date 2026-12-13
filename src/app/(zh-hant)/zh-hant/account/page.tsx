import type { Metadata } from "next";
import Account from "@/screens/Account";

export const metadata: Metadata = { title: "帳號 | 麻雀 辻斬る！", robots: { index: false } };

export default function AccountPage() {
  return <Account />;
}
