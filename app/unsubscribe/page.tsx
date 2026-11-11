
import { Suspense } from "react";
import UnsubscribeClient from "./UnsubscribeClient";

export default function UnsubscribePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
          <div className="rounded-xl bg-white p-8 text-center shadow-sm">
            <p className="text-lg text-slate-600">
              Loading unsubscribe page...
            </p>
          </div>
        </main>
      }
    >
      <UnsubscribeClient />
    </Suspense>
  );
}
