"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStudioLang } from "@/lib/i18n-engine";
import ProofCraftContextStudio from "@/components/ProofCraftContextStudio";

function FloatingModeDetector({ onDetect }: { onDetect: (v: boolean) => void }) {
  const params = useSearchParams();
  React.useEffect(() => {
    onDetect(params.get("floating") === "1");
  }, [params, onDetect]);
  return null;
}

export default function ContextStudioPage() {
  const [isFloating, setIsFloating] = useState(false);
  const { lang } = useStudioLang();

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#0b0f17",
        padding: isFloating ? "8px" : "24px 16px 48px",
      }}
    >
      <Suspense fallback={null}>
        <FloatingModeDetector onDetect={setIsFloating} />
      </Suspense>
      {isFloating && (
        <style>{`header, nav, footer { display: none !important; }`}</style>
      )}
      <div
        style={{
          width: "100%",
          maxWidth: isFloating ? "100%" : "1040px",
          margin: "0 auto",
        }}
      >
        <ProofCraftContextStudio embeddedInMethod={false} externalLang={lang} />
      </div>
    </main>
  );
}