<p align="center">
  <a href="https://khushalsangana98.github.io/SixtySec/"><img src="docs/banner.png" alt="SixtySec: cybersecurity news in 60 words" width="100%"></a>
</p>

<p align="center">
  <a href="https://github.com/KhushalSangana98/SixtySec/actions/workflows/news.yml"><img src="https://github.com/KhushalSangana98/SixtySec/actions/workflows/news.yml/badge.svg" alt="News update status"></a>
  <img src="https://img.shields.io/badge/Android-8%2B-e2231a" alt="Android 8 or newer">
  <img src="https://img.shields.io/badge/stories-60_words_max-ffc21a" alt="60 words maximum">
  <img src="https://img.shields.io/badge/JavaScript-no_framework-1652f0" alt="JavaScript, no framework">
</p>

<h3 align="center"><a href="https://khushalsangana98.github.io/SixtySec/">Open the live app</a></h3>

Security news moves fast, and reading ten sites a day is a job in itself. SixtySec puts it on one card per story: what happened, who is affected and where to read more. Swipe, and you're on to the next one.

## See it in action

<img src="docs/demo.gif" alt="Swiping between stories and topics" width="270" align="right">

- **Swipe up or down** for the next story
- **Swipe left or right** to change topic
- **Pull down** on the first story to check for news
- **Pick your topics** and see only those in My feed
- **Save** stories and read them offline
- **Share** a story, or open the original source
- **Light and dark mode**, following your device
- **No account, no ads, no analytics**

Claims made by criminals on leak sites are marked **"Includes unverified claims"**, because a listing is not proof of a breach.

<br clear="right">

## Six topics

<img src="docs/screens.png" alt="Vulnerabilities, CVE alerts, the topic picker and dark mode" width="100%">

| Topic | What you get |
|---|---|
| Data breaches | Who was hacked and what leaked |
| Ransomware groups | New gangs, rebrands and their victims |
| Hacker groups | State-backed spies and hacktivists |
| New vulnerabilities | Fresh flaws in software and devices |
| CVE alerts | Critical and actively exploited CVEs |
| Attacks and malware | Campaigns, malware and arrests |

## How it works

```mermaid
flowchart LR
  A[5 security news sites] --> C
  B[CISA KEV and NVD] --> C
  R[Ransomware.live] --> C
  C[Collect] --> D[Sort by topic]
  D --> E[Merge duplicates]
  E --> F[Trim to 60 words]
  F --> G[Website, about every 30 min]
  F --> H[Android app, when opened]
```

The website and the Android app share the same collector code in [`app/core.js`](app/core.js). GitHub Actions runs it for the website. The Android app runs it on the phone, so it needs no server.

### Sources

| Source | Used for |
|---|---|
| The Hacker News, BleepingComputer, SecurityWeek, The Record, Security Affairs | News, breaches and hacker groups |
| CISA Known Exploited Vulnerabilities | CVEs under active attack |
| NVD | The 10 highest-scored critical CVEs from the last day |
| Ransomware.live | Newly tracked ransomware names |

If one source is down, the others still update.

### Built with security in mind

- **Fixed source list:** only the sources above can add stories automatically.
- **Locked-down network access:** the Android app can fetch only from approved hosts, over HTTPS, and checks this again after every redirect.
- **Feeds are treated as untrusted:** markup is stripped, text is escaped before display, and only HTTPS links are accepted.
- **Summaries are checked:** an optional AI summary is rejected if it contains a number that isn't in the source.

## Run it yourself

```bash
git clone https://github.com/KhushalSangana98/SixtySec.git
cd SixtySec
npm install
npm run collect   # get the latest news
npm start         # open http://localhost:5173
npm test          # run the collector tests
```

<details>
<summary><b>Host your own copy on GitHub Pages</b></summary>

1. Fork this repository and enable workflows in the **Actions** tab.
2. Set **Settings > Pages > Source** to **GitHub Actions**.
3. Run **Actions > Update news and publish app**.

Optional secrets, under **Settings > Secrets and variables > Actions**:

- `ANTHROPIC_API_KEY` writes an original summary of each story. This costs money per story. Without it, cards show a shortened version of the site's own feed text.
- `NVD_API_KEY` is free and gives a higher request limit.

</details>

<details>
<summary><b>Build the Android app</b></summary>

On Ubuntu or Debian, install the tools listed at the top of [`android/build.sh`](android/build.sh), then run:

```bash
android/build.sh
```

- Raise `versionCode` in `android/AndroidManifest.xml` for each new version.
- Updates must be signed with the same key. The build creates one in `android/signing/`. Back it up, and never commit it.
- If you add a site to `FEEDS` in `app/core.js`, add its host to `HOSTS` in `Net.java` too.
- If colours look wrong on a phone, update **Android System WebView** in the Play Store.

</details>

<details>
<summary><b>Project layout</b></summary>

```
app/         The app: page, shared collector code and latest news
collector/   Runs the collector on GitHub, plus its tests
android/     Android app and build script
docs/        Images for this page
.github/     The scheduled update
```

</details>

## Good to know

- Topics are sorted by keyword rules, so a story can occasionally land in the wrong place.
- Stories belong to their publishers. Every card names its source and links to it.
- This product uses the NVD API but is not endorsed or certified by the NVD.
