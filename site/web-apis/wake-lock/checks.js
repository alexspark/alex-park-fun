// Checks that tell if this page can keep the screen on.
// Each check gives { label, ok, note }. ok is true, false, or null (unknown).
//
// This page always uses HTTPS and is never in an iframe. Thus it does not check
// isSecureContext or the Permissions Policy. Those checks always pass here.
//
// MDN: https://developer.mozilla.org/en-US/docs/Web/API/Permissions/query
//      https://developer.mozilla.org/en-US/docs/Web/API/Navigator/getBattery

export async function runChecks() {
  const checks = [];

  const has = "wakeLock" in navigator;
  checks.push({
    label: "Your browser",
    ok: has,
    note: has ? "It can keep the screen on." : "It cannot keep the screen on. Use a newer Chrome, Edge, Safari, or Firefox.",
  });

  try {
    const status = await navigator.permissions.query({ name: "screen-wake-lock" });
    checks.push({
      label: "Permission",
      ok: status.state !== "denied",
      note: status.state === "denied" ? "The browser blocks this page. Check the site settings." : "The browser allows this page.",
    });
  } catch {
    // Many browsers do not have this permission name. Skip the check.
  }

  if (navigator.getBattery) {
    try {
      const b = await navigator.getBattery();
      const pct = Math.round(b.level * 100);
      checks.push({
        label: "Battery",
        ok: b.charging || pct > 20 ? true : null,
        note: `${pct}%, ${b.charging ? "charging" : "not charging"}. Battery saver can stop the screen from staying on.`,
      });
    } catch { /* skip */ }
  }

  return checks;
}
