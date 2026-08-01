# Advanced Level Chemistry Results Portal

A simple, modern, self-contained results portal for an Advanced Level
Chemistry class. Students can register themselves, then look up their
results with their 5-digit exam Index Number OR their 12-digit NIC Number;
teachers manage results from a hidden admin dashboard. No server or
database to set up — it runs by opening the files directly, and can also
be hosted for free on GitHub Pages (see section 6).

---

## 1. Quick Start

1. Unzip / copy the whole `Chemistry-Results` folder anywhere on your computer.
2. Double-click **`index.html`** to open the student portal in your browser.
3. Try searching one of the sample index numbers already loaded, e.g. `10001`.
4. Try **`register.html`** to see the student self-registration form.
5. Go to **`admin.html`** (or click the "Admin" link in the footer) to manage results.
   - Username: `admin`
   - Password: `admin123`

That's it — everything runs locally in the browser, offline, with no build step.

---

## 2. Folder Structure

```
Chemistry-Results/
├── index.html          Student homepage + result page — fully self-contained
├── register.html        Student self-registration page — fully self-contained
├── admin.html           Admin login + dashboard — fully self-contained
├── style.css            Reference copy of the shared design system
├── admin.css            Reference copy of the admin-only styles
├── script.js             Reference copy of the student portal logic
├── register.js           Reference copy of the self-registration logic
├── admin.js              Reference copy of the admin dashboard logic
├── data-layer.js         Reference copy of the shared storage + grading engine
├── config.js             Reference copy of academy name / admin login / grade scale
├── students-data.js       Reference copy of the seed "database" (JS array)
├── students.json          Human-readable reference copy / export format
├── assets/
│   └── logo.png          Placeholder academy logo (source file for the logo)
├── .nojekyll             Tells GitHub Pages to serve files as-is (see section 6)
└── README.md
```

**Important:** `index.html`, `register.html`, and `admin.html` are each a
**single, self-contained file** — all CSS, JavaScript, and the logo image
are embedded directly inside them. This means each page works correctly no
matter how it's opened (double-clicked, dragged into a browser tab, sent as
a single file, hosted on GitHub Pages, previewed by a tool, etc.) with zero
dependency on the other files sitting next to it.

The separate `style.css`, `admin.css`, `script.js`, `register.js`,
`admin.js`, `data-layer.js`, `config.js`, and `students-data.js` files are
kept in the folder as **readable reference copies** of what's embedded in
the HTML — handy for browsing the code or reusing pieces elsewhere — but
editing them will not change the live site. To change anything, edit it
**inside the three HTML files directly** (see below).

---

## 3. Finding the part you want to edit inside the HTML files

Open `index.html`, `register.html`, or `admin.html` in a text editor and
search (Ctrl+F) for these markers:

| To change...                          | Search for...              | Found in                          |
|----------------------------------------|-----------------------------|-------------------------------------|
| Academy name, admin login, grade scale, batches | `window.APP_CONFIG` | all three files                     |
| Student results                        | `window.STUDENTS_DATA`      | all three files (keep in sync)      |
| Colors, fonts, layout                  | `:root {`                   | all three files (inside `<style>`)  |
| Search/result page behaviour           | `document.addEventListener` | `index.html`                        |
| Registration form behaviour            | `document.addEventListener` | `register.html`                     |
| Admin dashboard behaviour               | `document.addEventListener` | `admin.html`                        |

Because `config.js` and `students-data.js` are duplicated inline in all
three files, **update all three** when you change the academy name, admin
password, grade scale, batch list, or the starting list of students, so the
pages stay consistent. (Day-to-day result changes made through the Admin
Dashboard itself, or a student registering themselves, don't need this —
they're saved automatically, see sections 4 and 5.)

---

## 4. Everyday Maintenance (for a non-technical teacher)

### Adding / editing / removing results — recommended way
Use the **Admin Dashboard** (`admin.html`):
- **+ Add Student** — opens a form for name, Index Number, NIC Number (optional), batch, exam, date, and marks.
  Grade and PASS/FAIL are calculated automatically — you never enter them by hand.
- **✏️ Edit** / **🗑️ Delete** — on any row of the results table.
- **Search box** — instantly filters the table by name, ID, batch, or exam.
- **⬇️ Export Data** — downloads a `students.json` file with everything currently in the system.
- **⬆️ Upload Results** — upload a `.json` file (in the same format) to add or replace results in bulk.

### Important: how data is stored (please read)
This project has **no backend server**, so the admin dashboard saves changes
into the browser's local storage on the computer/browser you're using. That means:

- Changes made in Admin on **this computer** show up immediately on this
  computer's student portal.
- They will **not** automatically appear on a different computer or browser.

**To publish updated results everywhere (e.g. before sharing the folder with
students, or hosting it online):**
1. In the Admin Dashboard, click **⬇️ Export Data**. This downloads `students.json`.
2. Open the downloaded file, copy its contents (the `[ ... ]` array).
3. Open `index.html` in a text editor, search (Ctrl+F) for `window.STUDENTS_DATA`,
   and replace the array after the `=` sign with the copied data (keep the
   `window.STUDENTS_DATA = ... ;` wrapper).
4. Do the same inside `admin.html` and `register.html` (search for
   `window.STUDENTS_DATA` in each), so all three pages start from the same list.
5. Optionally also replace the contents of the reference `students.json` and
   `students-data.js` files with the same data, purely for your own records.
6. Re-share/re-upload the folder. Every visitor now sees the updated results as their starting data.

### Editing results directly in a text file (no admin panel needed)
You can also skip the admin panel entirely and edit the seed data by hand.
Open `index.html` (and `admin.html` / `register.html`, to keep them
matching) in any text editor, search for `window.STUDENTS_DATA`, and edit
the array directly. Each student is one `{ ... }` entry — copy an existing
one, change the values, keep the commas. Only enter `index_number`, `nic`,
`name`, `batch`, `exam`, `date`, and `marks` — percentage, grade, and
PASS/FAIL are always calculated automatically. Leave `marks` as `null` for
a student who hasn't received results yet; the portal will show "Result
Pending" for them.

**`index_number` and `nic` are what students type in to look up their
result — either one works.** `index_number` must be a unique 5-digit string
(e.g. `"10006"`) for every student. `nic` is optional; if you provide one it
must be a unique 12-digit string (e.g. `"200145612345"`) — leave it as `""`
for students who don't have an NIC yet.

---

## 5. Student Self-Registration

Students can add themselves to the system ahead of results being released,
so the admin doesn't have to type in every student by hand.

- Students open **`register.html`** (linked from the footer of `index.html`)
  and enter their Full Name, NIC Number (required), Index Number (optional),
  and Batch.
- The page checks that the NIC Number (and Index Number, if given) isn't
  already registered, to prevent accidental duplicates or someone
  overwriting another student's entry.
- The new entry is saved with no marks yet, so it shows up as **Pending**
  everywhere: on the results portal (a friendly "your result isn't out yet"
  message instead of a grade), and in the admin dashboard's results table
  and stats (a dedicated "Pending Results" count).
- When results are ready, the admin opens that student's row in
  `admin.html`, clicks **Edit**, and fills in the Examination Name, Date,
  and Marks. The record instantly becomes a normal graded result — nothing
  else needs to change.

This uses the exact same shared storage as the rest of the portal (local
browser storage by default, or the shared Cloud Sync store described next),
so self-registrations show up for the admin the same way admin-entered
results show up for students.

---

## 6. Cloud Sync — making results visible on every device

By default, this project saves results only in the browser it's used on
(`localStorage`). That's why admin edits made on one computer don't show up
when a student opens the portal on their own phone — the two browsers have
no way to talk to each other without a server.

**Cloud Sync** fixes this using [jsonbin.io](https://jsonbin.io), a JSON
storage API. Unlike some free "anonymous" storage services, every request
is authenticated with your own personal API key rather than being
anonymous, which avoids a whole class of hidden anti-abuse restrictions
that can otherwise silently block a project like this one.

### One-time setup
1. Go to [jsonbin.io](https://jsonbin.io) and create a free account (just
   an email + password, no credit card).
2. Open the **"API Keys"** page in your jsonbin.io dashboard and copy your
   **Master Key** (also called `X-MASTER-KEY`).
3. Open `admin.html` and log in.
4. Click **"Enable Cloud Sync"** near the top of the dashboard.
5. Confirm the prompt, then paste your API key when asked.
6. This creates a small online store pre-loaded with your current results,
   and shows you two lines like:
   ```
   cloudSyncApiKey: "$2a$10$abc...your-key...xyz",
   cloudSyncBinId: "64f1a2b3c4d5e6f7a8b9c0d1"
   ```
7. Copy those two lines.
8. Open `index.html`, search for `cloudSyncApiKey`, and replace the two
   blank lines (`cloudSyncApiKey: ""` and `cloudSyncBinId: ""`) with the
   two lines you copied.
9. Do the same in `admin.html` and `register.html`.
10. Save all three files and re-share the whole folder with everyone
    (students and any other admin computer) — or push them to GitHub
    Pages, see section 12.

From then on:
- Every admin add/edit/delete/upload is pushed to that shared store.
- Every student registration (via `register.html`) is pushed there too.
- Every student search pulls the latest results from the same store.
- No more manual re-exporting or re-sharing needed after this one-time step.

### Important notes
- **Requires internet.** Cloud Sync needs a working connection on both the
  admin's device and the student's device. If the connection drops, the
  portal falls back to the last copy it saw, so results don't disappear,
  but they also won't update again until the connection is back.
- **The API key is like a password — and it's public if you host this on
  GitHub Pages.** Anyone who has your API key and Bin ID can read *and
  change* the results, and anyone who can view your site's page source
  (which is everyone, on a public site) can see the key. Because
  `register.html` needs to be able to *write* new registrations, this
  project can't avoid embedding a working key in public code — but you can
  limit the damage a leaked key could do:
  - On jsonbin.io's **API Keys** page, create a separate **Access Key**
    (not your main Master Key) scoped to only **Bins: Create + Update**
    (leave Delete and Read of other bins turned off), and use *that* as
    `cloudSyncApiKey` instead. This way, even if someone extracts it from
    your page source, the worst they can do is add or edit entries in this
    one bin — not delete it or touch anything else in your account.
  - If you ever suspect the key has been misused, delete it on the API
    Keys page and create a new one (you'll need to redo the setup with the
    new key and re-publish the files).
- **Free tier limits.** jsonbin.io's free plan is generous for a single
  class's worth of results, but has a monthly request cap. If you outgrow
  it, jsonbin.io offers paid tiers, or you can switch to a different
  provider by editing the `JSONBIN_BASE` constant and the three cloud
  functions near the top of `data-layer.js`.
- **To turn Cloud Sync off again**, clear both `cloudSyncApiKey` and
  `cloudSyncBinId` back to `""` in all three files. The portal will go back
  to saving locally only (and `register.html` submissions will only be
  visible on that same browser).
- **If something seems out of sync**, open your browser's developer
  console (F12) while using the portal — any Cloud Sync problems are
  logged there with a clear message (e.g. a network error, an invalid API
  key, or a missing Bin ID).

---

## 7. Changing the Admin Login

Open **`admin.html`** in a text editor, search for `window.APP_CONFIG`, and edit these two lines:

```js
adminUsername: "admin",
adminPassword: "admin123",
```

(Also update the same lines inside `index.html` if you want them to match, though `index.html` doesn't use them for anything.)

> ⚠️ This is a simple client-side login meant to keep the admin screen out
> of casual view — it is **not real security**, since anyone who opens the
> file's source code can see the password. If you plan to publish sensitive
> student data online, put this behind a proper server-side login instead.

---

## 8. Changing the Grade Scale

Search for `window.APP_CONFIG` inside **both** `index.html` and `admin.html`:

```js
gradeScale: [
  { min: 75, grade: "A" },
  { min: 65, grade: "B" },
  { min: 55, grade: "C" },
  { min: 40, grade: "S" },
  { min: 0,  grade: "F" }
],
passMark: 40
```

Change the numbers to match your school's grading policy in both files, so
the student portal and the admin dashboard always agree.

---

## 9. Branding

- **Academy name / portal titles**: search for `window.APP_CONFIG` in
  `index.html` (and `admin.html` to match) and edit `academyName`,
  `portalTitle`, and `portalSubtitle`.
- **Logo**: the logo is embedded directly in both HTML files as a small
  encoded image, so there's no separate file to swap in. To replace it,
  convert your new logo to a Base64 data URI (many free online converters
  do this, or ask a developer to run one command), then in `index.html` and
  `admin.html` search for `data:image/png;base64,` and replace the long
  string that follows it with your new one (do this in both places each
  file uses it). A copy of the original placeholder logo is kept at
  `assets/logo.png` for reference.

---

## 10. Features Included

- Responsive, mobile-friendly, blue/white academic design with original
  chemistry-themed illustrations (flasks, molecules, test tubes)
- Student self-registration page, with duplicate Index/NIC protection
- Search by 5-digit Index Number or 12-digit NIC Number, with Enter-key support and a loading animation
- Clear "not found" message for unmatched index numbers
- Graceful "Result Pending" state for students who've registered but don't
  have marks yet
- Result card with student info, marks table, and a periodic-table-style
  grade tile as the visual highlight
- Automatic percentage, grade, and PASS/FAIL calculation
- Dark mode toggle (remembers your preference)
- Print Result and Download as PDF (via the browser's print dialog — choose
  "Save as PDF" as the destination; works fully offline, no extra libraries)
- Hidden admin dashboard: add/edit/delete students, bulk upload, export,
  live search, and summary stats (total / pending / passed / failed / average)
- Optional Cloud Sync so results and registrations are visible from every
  device, not just the one they were entered on (see section 6)
- Ready to host for free on GitHub Pages (see section 12)
- Clean, commented, modular code so new features are easy to add

---

## 11. Planned / Easy Future Expansions

The code is intentionally modular so these can be added without a rewrite:

- Multiple exam types per student (Unit Tests, Monthly Tests, Trials) — extend
  each student record into a `results: [ ... ]` array instead of one `marks` value
- Separate theory / practical mark columns
- A rank list (sort all students by marks for one exam)
- Student performance charts over time (e.g. using Chart.js)
- Attendance tracking
- Parent access / student login via a separate parent PIN
- Swapping `data-layer.js`'s storage functions for real API calls once a
  backend/database is introduced — the rest of the app doesn't need to change

---

## 12. Hosting on GitHub Pages

GitHub Pages serves plain HTML/CSS/JS files for free, which is exactly what
this project is — no build step or server needed.

### One-time setup
1. Create a free GitHub account if you don't have one, and create a new
   **public** repository (e.g. `chemistry-results`).
2. Upload every file from this folder into that repository — either by
   dragging them into the GitHub web UI ("Add file" → "Upload files"), or
   with `git` if you're comfortable with it. Make sure `.nojekyll` uploads
   too (it has no visible content, so some drag-and-drop uploads skip
   hidden files — if that happens, add it afterwards via "Add file" →
   "Create new file", name it `.nojekyll`, and leave it empty).
3. In the repository, go to **Settings → Pages**.
4. Under "Build and deployment", set **Source** to "Deploy from a branch",
   choose your main branch and the **/ (root)** folder, then save.
5. GitHub will give you a URL like
   `https://your-username.github.io/chemistry-results/` within a minute or two.
6. Share `https://your-username.github.io/chemistry-results/index.html` with
   students, and `.../register.html` and `.../admin.html` as needed (or just
   the folder URL — students can use the "Register" / "Admin" footer links
   to get to the other pages).

### Before you publish
- **Set up Cloud Sync first** (section 6) — otherwise every visitor's
  browser has its own separate, disconnected copy of the results, which
  defeats the point of a shared public site.
- **Use a scoped jsonbin.io Access Key**, not your Master Key, since the
  site (and the key embedded in it) will be publicly visible — see the
  security note in section 6.
- **Change the admin password** (section 7) from the default before going
  live, since `admin.html` will be reachable by anyone who guesses or finds
  its URL.
- Remember: a GitHub Pages site is public to anyone with the link (and can
  be found by search engines) even if the repository itself is private,
  unless you're on a paid GitHub plan that supports private Pages access
  control. Don't publish real student data with default credentials.

---

## 13. Browser Compatibility

Works in any modern browser (Chrome, Edge, Firefox, Safari) released in the
last few years. No installation, no internet connection required after the
first load (Google Fonts are loaded from a CDN for nicer typography — the
site still works offline, just falls back to system fonts).
