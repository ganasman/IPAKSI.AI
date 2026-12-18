"use client";

const PREFIX = "IPAKSI.AI:";

function keys() {
  const out: string[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(PREFIX)) out.push(k);
    }
  } catch {
    // storan disekat
  }
  return out;
}

/** Muat turun semua data tempatan sebagai JSON. */
export function exportAllData() {
  const data: Record<string, unknown> = {};
  keys().forEach((k) => {
    try {
      data[k.slice(PREFIX.length)] = JSON.parse(window.localStorage.getItem(k) ?? "null");
    } catch {
      data[k.slice(PREFIX.length)] = window.localStorage.getItem(k);
    }
  });
  const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), data }, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ipaksi.ai-data.json";
  a.click();
  URL.revokeObjectURL(url);
}

/** Padam semua data tempatan lalu muat semula ke halaman sambutan. */
export function wipeAllData() {
  keys().forEach((k) => {
    try {
      window.localStorage.removeItem(k);
    } catch {
      // abaikan
    }
  });
  // Muat semula penuh (bukan router) supaya semua cache store dikosongkan.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = "/welcome";
}
