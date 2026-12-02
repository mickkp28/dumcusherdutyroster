# DUMC Usher Roster Generator — Vercel setup (about 10 minutes)

Files: `index.html` (the app), `api/state.js` (shared storage), `package.json`.

## 1. Put it on GitHub
1. Make a free account at github.com, click **New repository** (any name, e.g. `usher-roster`), then **uploading an existing file**.
2. Drag in `index.html`, `package.json`, and the `api` folder (with `state.js` inside). Commit.

## 2. Deploy on Vercel
1. Go to vercel.com, sign up with GitHub, **Add New… → Project**, choose the repo, press **Deploy**.
2. You get a link like `https://usher-roster.vercel.app`. The app opens, but is not shared yet (the green "● Live" tag will not appear).

## 3. Turn on live sharing
1. In your Vercel project open **Storage** (top menu) → **Create Database** → choose **Upstash Redis** (free plan) → connect it to this project (all environments).
2. Go to **Deployments** → the latest one → **⋯ → Redeploy**.
3. Open the link on two phones. The tag next to the church name shows "● Live", and a change on one phone appears on the other within about 8 seconds.

## 4. Optional: PIN to edit
Project **Settings → Environment Variables** → add `TEAM_PIN` = a number you choose (e.g. `2468`), then Redeploy.
People without the PIN can read the roster but cannot save changes (tag shows "● View only"). Coordinators enter the PIN once per phone.

## Notes
- Shared: Members list, both sessions' names, Communion switch, the generated roster (including hand edits) and the logo.
- Not shared: which tab you are on, and dialogs you have open.
- If two people save at the same moment, the last save wins.
- To update the app later, replace `index.html` on GitHub; Vercel redeploys automatically.
- If Upstash is not connected the app still works; each phone just keeps its own copy.
