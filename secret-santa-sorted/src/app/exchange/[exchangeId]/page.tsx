
import { Suspense } from "react";
import ExchangeDetailsClient from "./ExchangeDetailsClient";

async function ExchangeContent({
  params,
}: {
  params: Promise<{ exchangeId: string }>;
}) {
  const { exchangeId } = await params;

  return <ExchangeDetailsClient exchangeId={exchangeId} />;
}

export default function ExchangePage({
  params,
}: {
  params: Promise<{ exchangeId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen grid place-items-center bg-[#f8f7f2]">
          <p className="text-[#183b32] font-medium">
            Loading exchange...
          </p>
        </main>
      }
    >
      <ExchangeContent params={params} />
    </Suspense>
  );
}
