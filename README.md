# Pretty Desk

Aesthetic desktop widgets for Windows. A clock, calendar, to-do list, focus timer, notes, affirmations and a photo box sit on your desktop, in soft colour themes that can follow your wallpaper.

<p align="center"><img src="web/icons/icon-512.png" alt="Pretty Desk icon" width="128"></p>

## Features

- **Clock and calendar** with events, holidays for your country, and reminders
- **To-do list** with a focus timer (25 minutes by default, with start and reset)
- **My notes**: write a note for any day, saved to that date
- **Affirmations**: a new positive message whenever you want one
- **Photo box**: add your favourite pictures and click to see the next one
- **Wallpaper and colours**: upload a wallpaper and the colours match it. Choose from Rose, Cherry, Matcha, Lavender, Navy or Apple Glass
- **Widget styles and fonts**: pick a box style (Frosted, No box, Bold, Paper, Bubbles and more) and a font style (Elegant, Script, Classic, Round, Handwritten)
- **Arrange your desk**: drag widgets to move them, drag the corner to resize, or use Tidy desk to line them up
- **Backup and restore**: save your whole desk to a file and restore it on another computer

## Install (Windows)

1. Go to the [Releases page](https://github.com/Radun111/pretty-desk/releases).
2. Download `PrettyDesk-Setup.exe` from the latest release and run it.
3. Pretty Desk opens on your desktop. Use the tray icon to show, hide or quit the widgets, and to turn on **Start with Windows**.

The app checks GitHub Releases for updates in the background and installs them when you are not editing your desk.

## Use the web version

The same app runs in a browser. Open the web version and use **Install app** to add it to your computer. The web version keeps your settings in the browser, so use the Backup feature if you want to move your desk.

## Run from source

You need [Node.js](https://nodejs.org) 22 or later.

```bash
git clone https://github.com/Radun111/pretty-desk.git
cd pretty-desk
npm install
npm start
```

To build the Windows installer:

```bash
npm run dist
```

The installer is written to `dist/PrettyDesk-Setup.exe`.

## How it works

- `main.js` is the Electron main process. It creates a transparent, frameless window that covers the work area, keeps a single running copy, adds the tray menu and handles automatic updates.
- `web/index.html` holds the whole interface: the widgets, the settings panel and the styles. It is plain HTML, CSS and JavaScript with no framework.
- `web/sw.js` and `web/manifest.webmanifest` let the web version be installed as an app.
- A GitHub Actions workflow in `.github/workflows/build.yml` builds the installer on Windows and publishes it as a release on every push to `main`.

## Releases

Every push to `main` builds a new version (1.0.N, where N is the workflow run number) and publishes `PrettyDesk-Setup.exe` to GitHub Releases. Installed copies pick up the new version automatically.

## Privacy

Your notes, tasks and settings stay on your computer. The app goes online to fetch holiday dates for your country and to check for updates, and loads its fonts from Google Fonts.

## Author

Made by [Raduni Thesanya](https://github.com/Radun111).
