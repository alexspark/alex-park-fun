# About: Keep Screen On

> Read this file to start work on this page again. Update it when you change the page.

Last update: 2026-12-04.

## What it does

The page stops the screen from turning off while the page is open. It uses the Screen Wake Lock API.

The page has one job. The main area has:
- A button: **Keep screen on** / **Stop**.
- **Turn off after**: Never, 5, 15, 30, or 60 minutes.
- A **Sound** switch.

All other information is in a closed **More info** block:
- **Check the tab**: a picture of the tab icon for each state.
- **Will it work here?**: browser support, permission, and battery.
- **Event log**, with **Copy report**.
- Links to this file and to MDN.

## Links

- Live: https://alexspark.github.io/alex-park-fun/web-apis/wake-lock/
- Preview of a branch: `https://alexspark.github.io/alex-park-fun/preview/<branch>/web-apis/wake-lock/`
- Code: `site/web-apis/wake-lock/` in the repo.

## Current state

- Works in headless Chromium at 360px width: start, stop, checks.
- Not tested on a real phone yet. Test the tab switch, the timer, the sound, and the tab icon.
- Not finished: nothing is planned now. See "Ideas" below.

## Files

![Files and how they connect](diagram-files.svg)

| File | Job |
| --- | --- |
| `index.html` | The page. The main control and the More info block. |
| `app.js` | Connects the page to the other files. Keeps the settings and the "Turn off after" timer. |
| `lock.js` | The `WakeLock` class. It requests and releases the lock, and it keeps the state. |
| `sound.js` | Makes the on and off tones with the Web Audio API. |
| `favicon.js` | Draws the tab icon. Sets the tab title. |
| `checks.js` | The "Will it work here?" checks. |
| `log.js` | The event log. |
| `time.js` | Formats milliseconds as `m:ss`. |
| `wake-lock.css` | Styles for this page only. |
| `about.md`, `about.html` | This file, and the page that shows it. |
| `diagram-*.svg` | The diagrams in this file. |

Shared files:
- `site/style.css`: colors and base styles for the whole site.
- `site/web-apis/demo.css`: styles for all Web API demos.
- `site/lib/md.js`, `site/lib/about.css`: show an `about.md` file as a web page.

## Lock states

![Lock states](diagram-states.svg)

`lock.js` has four states:
- **Off**: you do not want the lock.
- **On**: the browser holds the lock. The screen stays on.
- **Paused**: you want the lock, but the tab is hidden. The browser always releases the lock when the tab is hidden. When the tab is visible again, `lock.js` requests the lock again.
- **Error**: the request failed. The usual error is `NotAllowedError`, for example because of battery saver.

The API does not tell why it released a lock. `lock.js` guesses the reason:
- You pressed **Stop**, or the timer ended: the page set the reason before the release.
- The tab is hidden: "tab is hidden".
- Other: "the browser or system released it".

## Important details

- **Sound needs a tap first.** Browsers play audio only after a user action. `sound.js` creates the `AudioContext` in the click handler (`unlock()`).
- **No sound on pause and resume.** These happen on each tab switch. A sound each time is annoying.
- **The tab title also shows the state** (🟢, 🟡, ⚪, 🔴). Some browsers, for example Safari, do not always redraw a changed favicon.
- **Settings stay in this browser.** `localStorage` key: `wake-lock-demo`. The page works if `localStorage` is blocked.
- **No checks for HTTPS or Permissions Policy.** This page always uses HTTPS and is never in an iframe. Those checks always pass here, so they only add noise.

## Web APIs used

| API | How the page uses it |
| --- | --- |
| [`navigator.wakeLock.request()`](https://developer.mozilla.org/en-US/docs/Web/API/WakeLock/request) | Asks the browser to keep the screen on. |
| [`WakeLockSentinel`](https://developer.mozilla.org/en-US/docs/Web/API/WakeLockSentinel) | The object that `request()` gives back. It is the handle to one lock. |
| [`sentinel.release()`](https://developer.mozilla.org/en-US/docs/Web/API/WakeLockSentinel/release) | Turns the lock off. |
| [`release` event](https://developer.mozilla.org/en-US/docs/Web/API/WakeLockSentinel/release_event) | Fires when the lock turns off, for any reason. |
| [`visibilitychange` event](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) | Fires when you leave or return to the tab. The page uses it to request the lock again. |
| [`document.hidden`](https://developer.mozilla.org/en-US/docs/Web/API/Document/hidden) | True when the tab is not visible. |
| [`<link rel="icon">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel#icon) with a [`data:` URL](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/data) | Draws the colored tab icon. |
| [`document.title`](https://developer.mozilla.org/en-US/docs/Web/API/Document/title) | Shows the state in the tab title. |
| [`navigator.permissions.query()`](https://developer.mozilla.org/en-US/docs/Web/API/Permissions/query) | Reads the permission state. Not all browsers support the `screen-wake-lock` name. |
| [`navigator.getBattery()`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/getBattery) | Reads the battery level. Only Chrome and Edge have it. |
| [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) | `AudioContext`, `OscillatorNode`, and `GainNode` make the tones. |
| [`localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) | Keeps the settings. |
| [`navigator.clipboard.writeText()`](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText) | Copies the report. |
| [`EventTarget`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget), [`CustomEvent`](https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent) | `lock.js` tells `app.js` about state changes. |
| [`<details>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details) | The closed "More info" block. |
| [`role="switch"`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role) | The Sound checkbox looks and reads as an on/off switch. |
| [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) | Styles the selected "Turn off after" button. |

## Decisions

- **One job.** The page only keeps the screen on. Other information is in **More info**. Good UX must make the features clear, not text.
- **The lock always turns on again** when you come back to the tab. There is no setting for this.
- **No video fallback** (the old NoSleep.js trick). All current browsers have the API.
- **Removed: "Prove it works" test** (2026-12-04). It measured the screen sleep time. It added noise to the page. The code is in git history: `proof.js` and `heartbeat.js` before commit "Simplify Keep Screen On page".

## Ideas

- A "Lab" for developers: two locks at once, and a blocked iframe. Put it on a separate page, not on this page.
- A code panel with a short, copyable example.
