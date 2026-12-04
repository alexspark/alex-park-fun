// Connects the page to the lock. See about.md for a diagram of the files.

import { WakeLock } from "./lock.js";
import { unlock, playOn, playOff } from "./sound.js";
import { showState, iconUrl } from "./favicon.js";
import { runChecks } from "./checks.js";
import { createLog } from "./log.js";
import { mmss } from "./time.js";

const BASE_TITLE = "Keep Screen On";
const $ = (id) => document.getElementById(id);

const lock = new WakeLock(); // lock.reacquire is true: the lock turns on again when you come back to the tab.
const log = createLog($("log"));

const settings = load();
let endsAt = null; // time (ms) when "Turn off after" stops the lock
let onSince = null; // time (ms) when you pressed the button
let lastError = "";

// ---- Settings (saved in this browser only) ----

function load() {
  const d = { minutes: 0, sound: true };
  try { return { ...d, ...JSON.parse(localStorage.getItem("wake-lock-demo")) }; } catch { return d; }
}
function save() {
  try { localStorage.setItem("wake-lock-demo", JSON.stringify(settings)); } catch { /* ignore */ }
}

const minuteInput = document.querySelector(`input[name="minutes"][value="${settings.minutes}"]`);
if (minuteInput) minuteInput.checked = true;
$("sound").checked = settings.sound;

document.querySelectorAll('input[name="minutes"]').forEach((el) =>
  el.addEventListener("change", () => {
    settings.minutes = Number(el.value);
    save();
    if (lock.wanted) setTimer();
    render();
  }));
$("sound").addEventListener("change", (e) => {
  settings.sound = e.target.checked;
  save();
  if (settings.sound) { unlock(); playOn(); } // play a sample so you hear the sound
});

function setTimer() {
  endsAt = settings.minutes ? Date.now() + settings.minutes * 60_000 : null;
  if (endsAt) log.add(`Turn off after ${settings.minutes} min.`);
}

// ---- Main button ----

$("toggle").addEventListener("click", async () => {
  unlock();
  if (lock.wanted) {
    await lock.stop();
  } else {
    log.add("Request the lock…");
    await lock.start();
  }
});

// ---- State changes ----

lock.addEventListener("change", (e) => {
  const { state, reason } = e.detail;
  const verb = { on: "Lock on", off: "Lock off", paused: "Lock paused", error: "Lock failed" }[state];
  log.add(`${verb}: ${reason}.`, state);

  if (state === "on" && !onSince) {
    onSince = Date.now();
    setTimer();
  }
  if (state === "off" || state === "error") {
    onSince = null;
    endsAt = null;
  }
  if (state === "error") lastError = reason;
  if (settings.sound) {
    // No sound for pause and resume. They happen each time you switch tabs.
    if (state === "on" && reason === "you pressed start") playOn();
    if (state === "off" || state === "error") playOff();
  }
  render();
});

let hiddenAt = null;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    hiddenAt = Date.now();
    log.add("Page hidden (tab switch, app switch, or screen off).");
  } else {
    log.add(hiddenAt ? `Page visible again after ${mmss(Date.now() - hiddenAt)}.` : "Page visible.");
    hiddenAt = null;
  }
});

// ---- Display ----

function statusText(state) {
  if (!lock.supported) return "This browser cannot keep the screen on. Try a newer browser.";
  if (state === "on") return "The screen stays on.";
  if (state === "paused") return "Paused. It turns on again when you come back to this tab.";
  if (state === "error") {
    return lastError.startsWith("NotAllowedError")
      ? "The browser said no. Battery saver can cause this."
      : "It did not work. Open More info to see the log.";
  }
  return "The screen can turn off as usual.";
}

function render() {
  const state = lock.state;
  document.body.dataset.state = state;
  $("toggle").setAttribute("aria-pressed", String(lock.wanted));
  $("toggle").disabled = !lock.supported;
  $("toggle-label").textContent = lock.wanted ? "Stop" : "Keep screen on";
  $("status").textContent = statusText(state);

  const now = Date.now();
  $("held").textContent = onSince ? `On for ${mmss(now - onSince)}` : "";
  $("left").textContent = endsAt ? `Turns off in ${mmss(endsAt - now)}` : "";
  const extra = endsAt ? `${mmss(endsAt - now)} left` : state === "on" ? "Awake" : state === "paused" ? "Paused" : "";
  showState(state, BASE_TITLE, extra);
}

setInterval(() => {
  if (endsAt && Date.now() >= endsAt) {
    endsAt = null;
    lock.stop("the timer ended");
  }
  if (lock.wanted) render();
}, 1000);

// ---- More info: tab picture and checks ----

document.querySelectorAll("img[data-icon]").forEach((img) => { img.src = iconUrl(img.dataset.icon); });

let checkResults = [];
runChecks().then((checks) => {
  checkResults = checks;
  $("checks").replaceChildren(...checks.map((c) => {
    const li = document.createElement("li");
    const mark = document.createElement("span");
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = c.ok === true ? "✅" : c.ok === false ? "❌" : "⚠️";
    const text = document.createElement("span");
    const b = document.createElement("b");
    b.textContent = c.label;
    text.append(b, ": ", c.note);
    li.append(mark, text);
    return li;
  }));
});

// ---- Log tools ----

$("clear").addEventListener("click", () => log.clear());
$("copy").addEventListener("click", async () => {
  const report = [
    "Keep Screen On report",
    `Page: ${location.href}`,
    `Browser: ${navigator.userAgent}`,
    `State: ${lock.state}`,
    "",
    "Checks:",
    ...checkResults.map((c) => `- ${c.ok === true ? "yes" : c.ok === false ? "NO" : "?"}  ${c.label}: ${c.note}`),
    "",
    "Log (newest first):",
    log.text(),
  ].join("\n");
  try {
    await navigator.clipboard.writeText(report);
    $("copy").textContent = "Copied";
  } catch {
    $("copy").textContent = "Copy failed";
  }
  setTimeout(() => ($("copy").textContent = "Copy report"), 1500);
});

log.add(lock.supported ? "Page loaded. The API is available." : "Page loaded. The API is not available.", lock.supported ? "info" : "error");
render();
