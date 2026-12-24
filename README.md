<p align="center"><img src="icon-512.png" width="120" alt="Exponentra icon"></p>

<h1 align="center">Exponentra</h1>
<p align="center"><b>Your mantra to success!</b></p>
<p align="center">A free study companion for JEE and NEET aspirants. Track questions, plan your day, follow your syllabus, take mocks and analyse your results, in one place.<br>Works on phone, Windows and Linux. Installable as an app. Works offline.</p>

**Live site:** add your Vercel address here after you rename the project.

---

## What you can do

| Section | What it does |
| --- | --- |
| **Question Tracker** | Log questions per subject per day, set a daily goal and build a streak, see weekly and monthly charts, a calendar, and a deadline countdown. Tap a person's card or any graph to zoom in. |
| **Planner** | Plan each day by chapter, task type and priority. Mark tasks not started, partly done or done, and move any task to tomorrow or a date you pick. |
| **Syllabus Tracker** | Chapter-wise progress for JEE, NEET or your own list. Chapters are weighted by priority, with Backlog and Practice counters. |
| **Revision Planner** | Every JEE chapter and topic with Revision 1, 2, 3, PYQ and Weak ticks, sortable by yield and effort. |
| **Exam Analytics** | Save every mock with marks, rank and percentile. See progress, percentile trend, subject strength, chapter analytics and a percentile predictor. |
| **Paper In-Depth Breakdown** | Upload a pdf2cbt result for a deep analysis of where marks were lost. |
| **Mocks** | Download free mocks added by the developer and solve them in the pdf2cbt test interface. |
| **Study Tracker** | Stopwatch, timer and Pomodoro (currently paused while bugs are fixed). |
| **Sessions and Leaderboard** | Share a Session ID so friends see the same board live. Anonymous mode hides your numbers. An optional global leaderboard is off by default. |

Light and dark themes, each with its own design.

---

## Install it as an app

Exponentra is a Progressive Web App, so there is nothing to download from a store. Open the site, then:

| Device | Steps |
| --- | --- |
| **Android (Chrome)** | Tap the ⋮ menu, then **Install app** (or **Add to Home screen**). |
| **iPhone and iPad (Safari)** | Tap **Share**, then **Add to Home Screen**. |
| **Windows (Chrome or Edge)** | Click the install icon at the right end of the address bar, or open the menu and choose **Install Exponentra**. |
| **Linux and Mac (Chrome or Edge)** | Same as Windows. |

You can also open **Settings** inside the app and tap **Install Exponentra as an app**.

### Android APK from GitHub
If an APK is attached to a [release](../../releases), download it on your phone, open it, and allow **Install unknown apps** when Android asks. The developer steps to make an APK are further down.

---

## Offline mode

After you have opened Exponentra once with internet, it opens without any connection.

- **Works offline:** Tracker, Planner, Syllabus, Revision Planner, Exam Analytics, Paper Breakdown (with an already-loaded paper), calendar, charts and zoom.
- **Pauses offline:** live updates from friends in a session, the global leaderboard, joining a session, feedback and bug reports, the Mocks download and the pdf2cbt link.
- **Your changes are safe:** anything you add offline is saved on your device and sent automatically, in order, when you are back online. A banner shows when you are offline.

---

## For the developer

### Add a mock
1. Name the file the way students should see it, for example `JEE_Main_Mock_3.zip`. Underscores become spaces.
2. On GitHub open the `mocks` folder, then **Add file**, **Upload files**, drag the file in and **Commit changes**.
3. Wait about a minute and check the **Mocks** page.

Only people who can commit to this repository can add mocks. Keep your GitHub account protected with two-factor login.

### Update the app
Upload the changed files to the repository root with **Add file**, **Upload files**, then **Commit changes**. Vercel rebuilds automatically. When you ship an update, also change the version in `sw.js` (the line starting `const V =`) so phones fetch the new files.

### Versioning pattern
Major releases are `1.3.0`. Small updates are patches listed **under** their major release in the Update Log (`1.3.1`, `1.3.2`). Do not start a new top-level entry for a patch.

### Build an Android APK (free)
1. Go to [pwabuilder.com](https://www.pwabuilder.com) and enter your Exponentra site address.
2. Wait for the checks, then choose **Package for stores**, then **Android**.
3. Set a package ID such as `app.exponentra.twa`, then **Download**.
4. Unzip it. The `.apk` file is the one to share. Keep the signing key file safe, because every future update needs it.
5. On GitHub open **Releases**, **Draft a new release**, add a tag like `v1.3.2`, attach the `.apk`, and **Publish**.
6. For a full-screen app with no address bar, PWABuilder also gives you an `assetlinks.json`. Put it in a `.well-known` folder at the root of the site.

### Rename the site
In Vercel open the project, then **Settings**, **General**, change the project name. Everyone has to paste their Session ID once on the new address. Their data is not lost because it lives online under the Session ID. If you also rename the GitHub repository, update the `API` address near the top of `mocks.js`.

---

## Project files

```text
index.html          main page and all pages' markup
app.js              data, saving (instant and offline-safe), charts, sessions
planner.js          Planner, week strip, light-mode pages
dark.js, dark.css   dark theme and dark About page
light.css           light theme
style.css           shared styles
exam.js, chapter-analytics.js, breakdown*.js, question-view.js   exams and paper analysis
syllabus*.js, revision*.js, study.js, deadline.js, mocks.js      other sections
pwa.js, sw.js, manifest.json    install and offline support
chart.umd.js        chart library, stored locally so it works offline
mocks/              mock files that students download
LICENSE             license and third-party notices
```

## Technology
Plain HTML, CSS and JavaScript, Firebase Realtime Database for sync, hosted on Vercel. No account or login is needed.

## Author
Built by **Arnav Anand**, independently, with the help of AI tools.

## Licence
Copyright (c) 2026 Arnav Anand. All rights reserved. Exponentra is viewable but not open source: you may use the website for your own studying, but copying, reusing or redistributing the code, name or logo needs written permission. See [LICENSE](LICENSE) for the full terms and third-party notices.
