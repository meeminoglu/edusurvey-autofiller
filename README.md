# Survey Auto-Filler

A lightweight browser extension designed to automate form filling and survey evaluation pipelines within ASP.NET-based Student Information Systems (`oibs/std/index.aspx`). It dynamically scans pages, resolves nested frame structures, and automates input progression.

![Survey Auto-Filler Screenshot](screenshot.png)

## Download & Install

You can install the extension directly from the official web stores:

- [![Chrome](https://img.shields.io/badge/Chrome-Web__Store-blue?logo=google-chrome&logoColor=white)](https://chrome.google.com/webstore/detail/YOUR_CHROME_EXTENSION_ID)
- [![Firefox](https://img.shields.io/badge/Firefox-Add--ons-red?logo=firefox-browser&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/YOUR_FIREFOX_ADDON_SLUG)

---

## Key Features

- **Nested IFrame Traversal:** Recursively scans and accesses document bodies within nested `iframe` and `frame` hierarchies.
- **Postback Handling:** Intercepts and waits for ASP.NET `__doPostBack` and `WebForm_PostBackOptions` triggers.
- **Selector-Based Input Targeting:** Automatically identifies target matrix tables (like `RadioButtonList` layouts) and text areas to populate them with pre-configured parameters.
- **State Control:** Pause, resume, and customize auto-fill selections on-the-fly.

---

## How to Use

1. Navigate to the survey evaluation page on your institution's student information system.
2. Click **"Cevapları Kişiselleştir"** (Customize Answers) in the control panel to set your automated answer scheme.
3. Click **"Otomatik Doldurmayı Başlat"** (Start Auto-fill) to initialize the automation pipeline.
4. The extension will automatically process all active forms, submit them sequentially, and transition to the next available survey page.

---

## Manual Installation (Development)

### Developer Mode (Chrome / Edge / Chromium Browsers)
1. Clone or download this repository.
2. Open your browser and navigate to `chrome://extensions/`.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the extension directory.

### Firefox Temporary Load
1. Navigate to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select the `manifest.json` from the extension directory.
