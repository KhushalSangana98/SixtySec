# SixtySec: cybersecurity news in 60 words

One story per screen. Swipe up and down for stories, left and right for topics, and pull down on the first story to check for news. Readers can also pick topics, save, share and open the original source.

## Put it online free (about 10 minutes)

1. Create a new **public** GitHub repository, for example `sixtysec`. Upload everything in this folder, including the hidden `.github` folder.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Open **Actions > Update news and publish app > Run workflow**.
4. Your app is at `https://YOUR-NAME.github.io/sixtysec/`. On Android, open it in Chrome and choose **Add to Home screen**.

The news then refreshes about every 30 minutes. GitHub can delay scheduled runs when it is busy.

If your upload skipped `.github`, use **Add file > Create new file**, name it `.github/workflows/news.yml` and paste the contents in.

## Android app

`SixtySec.apk` works by itself and does not need GitHub. The phone fetches the feeds each time the app opens, or when it is reopened after 15 minutes. The CISA, NVD and ransomware lists are fetched at most every 6 hours to save data, or every 30 minutes if you pull down to refresh.

- Needs Android 8 or newer. If the colours look wrong, update **Android System WebView** in the Play Store.
- To rebuild: `android/build.sh` (Ubuntu or Debian, setup is at the top of the file). Raise `versionCode` in `AndroidManifest.xml` each time.
- To install an update over the old app, it must be signed with the same key. Put your saved `signing` folder inside `android/` before building. **Never upload that folder to GitHub.**
- If you add a news site to `FEEDS`, also add its host to `HOSTS` in `Net.java`.

## Run it on your computer

    npm install
    npm run collect
    npm start

Then open http://localhost:5173. `npm test` runs the collector's tests.

## Where the news comes from

| Topic | Source |
|---|---|
| News, breaches, hacker groups | The Hacker News, BleepingComputer, SecurityWeek, The Record, Security Affairs |
| Exploited CVEs | CISA Known Exploited Vulnerabilities list |
| New critical CVEs | NVD, top 10 scored in the last day |
| New ransomware groups | Ransomware.live |

Only these sources can appear. Edit `FEEDS` in `app/core.js` to change the sites, and `RULES` to change how stories are sorted. If one source is down, the others still update.
The first run learns the ransomware group names that already exist. Cards for new ones start after that.

## Optional keys (Settings > Secrets and variables > Actions)

- `ANTHROPIC_API_KEY`: writes an original summary of each story from the text in its feed. This costs money per story. A summary is rejected if it has a number that is not in the source, or runs past 60 words. Without a key, cards show a shortened version of the site's own feed text.
- `NVD_API_KEY`: free from NVD, gives a higher request limit.

## Before a public or paid launch

- Check each source's terms on reusing feed text and on commercial use, including Ransomware.live.
- Use original summaries rather than the sites' own feed text.
- Check that the name SixtySec is free to use.
- Topic sorting is done with keyword rules, so expect an occasional story in the wrong topic.
