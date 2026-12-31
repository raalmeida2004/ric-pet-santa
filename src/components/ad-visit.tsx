"use client";

import { useEffect } from "react";

// Counts a visit that came from one of the owner's ad links (…/?ad=name).
export default function AdVisit() {
  useEffect(() => {
    const ad = new URLSearchParams(window.location.search).get("ad");
    if (!ad) return;
    void fetch("/api/ads/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ad }),
    }).catch(() => {});
  }, []);
  return null;
}
