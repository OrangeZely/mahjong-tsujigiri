import type { Metadata } from "next";
import Account from "@/screens/Account";

export const metadata: Metadata = { title: "Account | Mahjong Tsujigiri!", robots: { index: false } };

export default function AccountPage() {
  return <Account />;
}
