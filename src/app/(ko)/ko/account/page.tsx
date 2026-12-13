import type { Metadata } from "next";
import Account from "@/screens/Account";

export const metadata: Metadata = { title: "계정 | 마작 츠지기리!", robots: { index: false } };

export default function AccountPage() {
  return <Account />;
}
