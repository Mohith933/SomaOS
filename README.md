# 🌙 Soma OS

Soma OS is a simple web-based desktop operating system made with HTML, CSS, and JavaScript. It runs directly in your browser and saves your files, notes, and media locally.

## ✨ Features

- 🪟 **Desktop & Windows**: Move windows freely around the screen, resize them from the bottom-right corner, and minimize, maximize, or close any app. Windows slide behind the bottom taskbar.
- 🌓 **Themes & Wallpapers**: Switch between Light and Dark mode. Pick a wallpaper in Settings and it updates both the Home Screen and Lock Screen.
- 🔒 **First-Time Setup & Lock Screen**: Set your username, avatar, and region on first launch, then use the Lock Screen to sign in.
- 🔋 **Live Status Bar**: Shows real battery percentage/charging status and online/offline network status (in supported browsers like Chrome or Edge).
- 🖱️ **Right-Click Menu**: Right-click the desktop or file window for Refresh, New Folder, Switch Theme, Open, and Delete.
- 🗑️ **Recycle Bin**: Deleted files and folders remember where they came from (including the Desktop) and restore back to the same spot.
- 💾 **Local Storage**: Notes, settings, calendar events, and chat history are saved in `localStorage`. Photos, videos, drawings, and audio recordings are saved in `IndexedDB`.

## 🧰 Built-in Apps

- 📂 **My Space**: File explorer with Documents, Pictures, Music, Videos, Computer, and Recycle Bin.
- 🌙 **Soma AI**: Chat app that creates text/essays, simple 2D canvas diagrams, 2D looping animations, and downloadable `.txt` files. Includes a History sidebar, New Chat, Clear Chat, and a live voice button (shows a 🌙 Moon icon when empty and a ➔ Send icon when typing).
- 📝 **Notepad**: Top title bar, Save button, word/character count, and a right-side list of saved notes with a New button.
- 📸 **Camera**: Take photos or record videos with a timer. Everything saves directly to Photos, Video Player, and My Space.
- 🖼️ **Photos**: View recent and all saved photos, zoom, rotate, or delete.
- 🎬 **Video Player**: Browse recent videos with previews, play/pause, seek, mute, and restart.
- 🎵 **Audio Studio**: Record audio from your microphone, view your playlist, control volume, and delete clips.
- 🎨 **Paint**: Draw with custom colors and brush sizes, clear the canvas, and save drawings to Photos.
- 📅 **Calendar**: Monthly calendar where you can click any date to add or remove reminders and events.
- ⏱️ **World Clock**: Shows local time, day/night status, other time zones (New York, London, Tokyo, Beijing), and a simple stopwatch.
- 🕊️ **Terminal**: Command line for managing folders and files (`help` lists all commands).
- ⚙️ **Settings**: Change wallpapers, switch themes, and view app/system info.
- 🧮 **Calculator**: Basic calculator.
- 📋 **Tasks**: Simple to-do list.
- 🌐 **Browser**: Built-in web view with search and quick links.
- 🕹️ **Mini-Game**: Snake game with saved high score.
- 🛍️ **Soma Store**: Install or uninstall extra apps (📝 **Soma Word Pro**, ⏱️ **Focus Timer**, 🧘 **Soma Breathe**, and ♟️ **2D Neon Chess**).

## ▶️ How to Run

1. Download or clone this repository:
   ```bash
   git clone https://github.com/Mohith933/SomaOS.git
   ```
2. Open `index.html` in Chrome, Edge, or another modern browser.

## 📁 Files

- `index.html` – Layout and app windows
- `style.css` – Styles, themes, and animations
- `script.js` – Window controls, storage, and app logic

## ℹ️ Note

Because Soma OS runs inside a web browser, all files and folders stay inside your browser's local storage and do not access your computer's real Desktop or folders.

## 👤 Author

Built by [Mohith933](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FMohith933).
