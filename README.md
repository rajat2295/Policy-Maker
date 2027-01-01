# Policy-Maker

# 📊 Survey Analysis Dashboard

A professional tool for exploring and analyzing policymaker research engagement patterns. This guide is designed to help anyone—regardless of technical background—get the application running on a local machine.

## ⏳ Still to Do

- [ ] **Test sign-up with a new Google account.** Use a Google account that has never been on the site and an unused 8-character reference ID. Google sign-in was changed on 29 December 2026 so that the server checks Google's signed token. Signing up uses the same check as logging in, but has not been tried on the live site yet. Test it before inviting any economists.

---

## 🛠 Preliminary Setup

Before running the dashboard, you must prepare your computer by installing the necessary "foundation" tools.

### 1. Install Node.js & NPM

**Node.js** is the engine that runs the dashboard, and **NPM** is the tool that gathers all the required software components.

- **Download:** Visit [nodejs.org](https://nodejs.org/) and download the **LTS** version (Recommended for most users).
- **Installation:** Run the downloaded installer. It will install both Node and NPM.
- **Verification:** Open your **Terminal** (Mac) or **Command Prompt** (Windows) and type the following to ensure they are ready:
  - `node -v` (Should return a version like `v20.11.0`)
  - `npm -v` (Should return a version like `10.2.4`)

### 2. Configure GitHub Credentials

To download the code securely, you need to identify yourself to GitHub.

1.  **Set your Identity:** Open your terminal and run these two commands (replace the text inside the quotes with your actual details):
    - `git config --global user.name "Your Name"`
    - `git config --global user.email "your_email@example.com"`
2.  **Authentication:** When you perform the "Clone" step below, a pop-up window may appear. Select **"Sign in with your browser"** to quickly authorize your access.

---

## 🚀 Getting Started

Follow these steps in order to launch the application.

### Step 1: Clone the Repository

Navigate to the folder where you want the project to live (e.g., your Desktop) and run:

```bash
git clone https://github.com/rajat2295/Policy-Maker.git
```

### Step 2: Enter the Project Folder

```bash
cd Policy-Maker
```

### Step 3: Setup Environment Settings

1.  **Setup env file** Create a file named .env in both the frontend and backend folders within Policy-Makers folder
2.  **Fill in the env values** to run the project on local
    - Signing in with Google needs `GOOGLE_CLIENT_ID` in the backend, with the same value as `VITE_GOOGLE_CLIENT_ID` in the frontend. The live site reads both from the Environment pages on Render.

# 📊 Dashboard Content Editing Guide

## 📝 The Basics: How to Edit in GitHub

To make changes to this dashboard directly on GitHub:
1. Navigate to the specific file you want to change (e.g., `Tabs.js` or `BubbleGraph.js`).
2. Click the **✏️ (pencil icon)** in the top right corner of the file view.
3. Make your text changes.
4. Click the green **Commit changes...** button in the top right to save and deploy your updates.

---

## 🔍 The "Cheat Codes": Finding What to Edit

We use specific markers in the code to help you find exactly what can be safely changed without breaking the application.

When viewing a file, press **Ctrl+F** (or **Cmd+F** on Mac) to search for these tags:

* `[EDITABLE_VALUE]`: Marks settings like colors, data columns, chart sizes, or tab names.
* `[CONFIGURABLE_TEXT]`: Marks labels and text that appear on the screen.

> **⚠️ Important:** When you find one of these tags, look at the code on that exact line. You will usually see text inside quotation marks (like `"text here"`). **Only change the text inside the quotation marks.**

---

## 🗂️ Adding or Changing Tabs (`constants.js`)

All tabs are in one list, `ALL_TABS`, at the bottom of `frontend/src/helpers/constants.js`. The tab bar, the menu and the page addresses all use it.

* **To rename a tab:** change its `label`.
* **To put a hidden tab on the live site:** change `published: false` to `published: true`. Hidden tabs still show when you run the site on your own computer.
* **To add a tab:** copy a line and give it a new `id` and `path`. Then add graphs with that `tab` number to `ALL_GRAPHS` in `HomePage.jsx`, and to `GRAPHS_MAP` in `Navbar.jsx` for the menu.

---

## 📈 Changing Which Data a Graph Shows & Axis Labels

Go into the specific graph file (e.g., `BubbleGraph.js`, `StackedGraph.js`) and use your **Ctrl+F** search for the tags. 

* **To change the data (Filters):** Find `[EDITABLE_VALUE]` or `[CONFIGURABLE_TEXT]` next to things like `column=`, `xKey=`, `yKey=`, or `graphType=`. Replace the text inside the quotes with your exact spreadsheet column name. 
  * *Example:* Change `xKey="how_often_learn"` to `xKey="new_spreadsheet_column"`.
* **To change Axis Labels (text on the sides of the graph):** Find `[CONFIGURABLE_TEXT]` next to a `value:`.
  * *Example:* Change `value: "Proportion ranking topic in top 5",` to your new label. Keep the quotation marks and the comma!
* **To change Bubble Colors/Sizes:** Find `[EDITABLE_VALUE]` in `BubbleGraph.js` to change the `fill="#2d6cdf"` (hex color) or the `range={[60, 400]}` (minimum and maximum bubble sizes).

---

## ✍️ Changing Graph Headings and Subtext

The main paragraph text and bold titles above the graphs **do not** live in the graph files themselves. They live in the page files (usually named things like `Highlights.js`, `Evidence.js`, or `Dashboard.js`).

1. Open the page file where the graph lives.
2. Search for the current title you see on the website.
3. You will see the text wrapped in brackets, like `<h2>Old Title</h2>` or `<p>Old subtext</p>`. 
4. Replace the text between the brackets with your new wording. Do not delete the `< >` brackets.

---

## 🏗️ Adding a New Graph from the Survey

Graphs are listed in `ALL_GRAPHS` in `frontend/src/pages/HomePage.jsx`. Copy an existing entry and change its `id`, `tab`, `title`, `caption` and `column`.

If a survey graph needs a column that no other graph uses, also add it to the lists in `backend/src/services/surveySummary.js` and `data-build/upload_survey.py`. The server only sends grouped counts, never individual responses, so please keep it that way.

---

## 🌍 Adding a New Graph from Overton, Speeches or ARIs/LAs

These graphs are made in two stages. A Python script in `data-build/` turns the master dataset into a small file of percentages, and the website draws that file.

| Source | Script | File it writes | Tab number |
|---|---|---|---|
| ARIs and Learning Agendas | `build_ari.py` | `backend/data/ari.json` | 4 |
| Overton policy citations | `build_overton.py` | `backend/data/overton.json` | 5 |
| Speeches | `build_speeches.py` | `backend/data/speeches.json` | 6 |

The steps below add a real example: a graph of what policymakers are *doing* in their statements (announcing action, calling on others, and so on), using the `intention` column of the speeches data.

### Step 1: Work out the numbers in the script

Open `data-build/build_speeches.py`. Just above the last line (the one starting `write(`), add:

```python
# "Commits to action: announces decision" -> "Commits to action"
df["kind"] = df.intention.str.split(":").str[0]
intentions = {}
for label, part in df.groupby("group"):
    counts = part.kind.value_counts()
    intentions[label] = {
        "n": len(part),
        "bars": [
            {"name": name, "count": int(count), "percentage": round(100 * count / len(part), 1)}
            for name, count in counts.items()
        ],
    }
```

Every graph needs this same shape:

* **Groups**, here "UK ministers" and "US agency heads". Each one becomes a button above the graph. With only one group, no buttons are shown.
* **`n`**: the number of items in the group.
* **`bars`**: the bars from top to bottom, each with a `name`, a `count` and a `percentage`. If each bar has its own total (like papers per journal), give the bar its own `n` too.

**Shortcuts:**

* *Graphs by JEL field or topic:* `share_bars(...)` does all of this for you. See how `fields` and `topics` are made in `build_ari.py` and `build_speeches.py`.
* *Overton graphs of the share of papers cited:* `cited_share(...)` does it. To compare open-access papers with others, for example, add `"is_oa"` to the `usecols` list and use `cited_share(recent, "is_oa", c, True)`.

### Step 2: Add it to the file that the script writes

Change the last line of the script to include the new graph, under a short name of your choice (here `intentions`):

```python
write("speeches", INPUT, {"fields": {"groups": fields}, "topics": {"groups": topics}, "intentions": {"groups": intentions}})
```

### Step 3: Run the script

```bash
cd data-build
python build_speeches.py
```

It lists each graph with its number of items and bars. Check that these look right.

### Step 4: Put the graph on a tab

Open `frontend/src/pages/HomePage.jsx` and find the entry with `id: "speeches-topics"`. Add this straight after it (after its closing `},`):

```jsx
  {
    id: "speeches-intentions",
    tab: 6,
    title: "What policymakers do in their public statements", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <SummaryBarGraph
        chart={data.charts.intentions}
        unit="statements"
        axisLabel="Share of statements"
      />
    ),
    caption: "Statements on economic policy, July 2026.", // [CONFIGURABLE_TEXT]
  },
```

* `id` must be different from every other graph's.
* `tab` is the tab number from the table above. It also decides which data file is used.
* `data.charts.intentions` must end with the name you chose in Step 2.
* `unit` is what is being counted. It appears next to "n =".

### Step 5: Add it to the "Graphs" menu

Open `frontend/src/components/Navbar.jsx`, find `GRAPHS_MAP`, and add a line to the list for that tab number. The `id` must match Step 4:

```jsx
    { id: "speeches-intentions", title: "Types of Statement" },
```

### Step 6: Look at it on your own computer

See [Previewing on Your Own Computer](#-previewing-on-your-own-computer) below. Check the numbers against the master dataset.

### Step 7: Publish

1. Commit and push the changed files, **including the `.json` file in `backend/data/`**.
2. If the tab is still hidden, the graph will be hidden too. To show the tab, change `published: false` to `published: true` in `frontend/src/helpers/constants.js`.

### If something goes wrong

| What you see | Likely cause |
|---|---|
| "No data available" | The name after `data.charts.` doesn't match the one in Step 2, or Step 3 was not run |
| The graph is missing | The tab number is wrong, or the tab is hidden on the live site |
| The script can't find a file | The master dataset has moved. Paths are at the top of each script and in `common.py` |
| It works on your computer but not on the live site | The `.json` file was not pushed, or Render has not finished redeploying |

Before comparing topics *between* sources, read the warnings at the end of [`data-build/README.md`](data-build/README.md).

---

## 👀 Previewing on Your Own Computer

You need Node.js (see Preliminary Setup) and two files with settings. **Never commit these files**: Git is set to ignore them.

**`backend/.env`** (copy the first three from the backend's Environment page on Render)

```
MONGO_URI=...
JWT_SECRET=...
GOOGLE_CLIENT_ID=...
VITE_REACT_APP_FRONTEND_BASEURL=http://localhost:5173
```

**`frontend/.env`** (the made-up values keep your visits out of the real analytics)

```
VITE_REACT_APP_BACKEND_BASEURL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=...same as GOOGLE_CLIENT_ID above...
VITE_GA_MEASUREMENT_ID=G-TEST
VITE_POSTHOG_KEY=test
VITE_POSTHOG_HOST=http://localhost
```

Then open two terminals in the `Policy-Maker` folder:

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

Go to <http://localhost:5173> and log in as usual. If Google refuses because the address is `localhost`, use an email and password account instead. Tabs that are hidden on the live site do show here.

> **⚠️ Important:** this uses the **live** database. Don't sign up from here, because it would use up a real reference ID.

---

## 🔄 Updating the Data

See [`data-build/README.md`](data-build/README.md).
