# Policy-Maker

# 📊 Survey Analysis Dashboard

A professional tool for exploring and analyzing policymaker research engagement patterns. This guide is designed to help anyone—regardless of technical background—get the application running on a local machine.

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

## 🗂️ Adding or Changing Tabs (`Tabs.js`)

To change the main navigation tabs at the top of the dashboard:

1. Open the file named `Tabs.js`.
2. Search for `[EDITABLE_VALUE]` to find the list of tabs, which looks like this:

```javascript
[
  { label: "Highlights", id: 0 }, // [EDITABLE_VALUE]: Tab labels and indices
  { label: "Evidence", id: 1 },
  { label: "Communication", id: 2 },
  { label: "Type", id: 3 },
]
```

* **To rename a tab:** Change the text inside the quotes (e.g., change `"Type"` to `"Categories"`).
* **To add a new tab:** Add a new line right below the last one, following the exact same format and increasing the `id` number by 1: `{ label: "New Tab Name", id: 4 },`
* **Updating Keyboard Navigation:** If you add a 5th tab, scroll down slightly to find the keyboard arrow logic: `(activeTab + 1) % 4` and `(activeTab + 3) % 4`. Change those `4`s to a `5` so the keyboard arrow keys know there are now 5 tabs.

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

## 🏗️ Adding a Completely New Graph

To add a new graph to a page, go to the parent page file (like `Highlights.js`), find where you want the graph to appear, and copy-paste this template block. Fill in your own title, text, and data column:

```jsx
<div className="w-full mb-8">
  <h2 className="text-xl font-bold">Type Your New Graph Title Here</h2>
  <p className="text-gray-600 mb-4">Type a short description of what this graph shows.</p>
  
  <BarGraph column="type_your_exact_spreadsheet_column_name_here" data="{data}" orientation="horizontal"/>
</div>
```

*(To change the graph type, simply swap out the word `BarGraph` in both spots for `Histogram`, `BubbleGraph`, `StackedGraph`, or `AverageRankBarGraph`, and make sure the settings inside match the `[EDITABLE_VALUE]` props that specific graph expects).*
