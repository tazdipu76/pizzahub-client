import type { Metadata } from "next";
import PaymentSuccessVerifier from "@/components/PaymentSuccessVerifier";

export const metadata: Metadata = {
  title: "Payment Status",
};

interface PaymentSuccessPageProps {
  searchParams: Promise<{ session_id?: string | string[] }>;
}

export default async function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  const params = await searchParams;
  const sessionId =
    typeof params.session_id === "string" ? params.session_id : null;

  return <PaymentSuccessVerifier sessionId={sessionId} />;
}