"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-luxury-cream px-5">
      <div className="text-center max-w-md">
        <h1 className="font-serif text-2xl sm:text-3xl text-luxury-black mb-3">Something went wrong</h1>
        <p className="text-luxury-taupe text-sm mb-6">We encountered an unexpected error. Please try again.</p>
        <button onClick={reset} className="btn-luxury inline-block">
          Try Again
        </button>
      </div>
    </div>
  );
}
