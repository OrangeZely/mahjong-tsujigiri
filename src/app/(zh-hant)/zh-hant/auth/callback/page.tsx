import type { Metadata } from "next";
import AuthCallback from "@/screens/AuthCallback";

export const metadata: Metadata = { robots: { index: false } };

export default function AuthCallbackPage() {
  return <AuthCallback />;
}
