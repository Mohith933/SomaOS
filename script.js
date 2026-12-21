// ⏳ GLOBAL OPERATING SYSTEM INITIALIZATION DATA STRUCTURES
let activeRunningApps = {};
let topZIndexCounter = 100;
let dragElementTarget = null;
let offX = 0, offY = 0;
let explorerPreMaximizeBounds = { top: '', left: '', width: '', height: '' };
// 🌐 GLOBAL CONTEXT MENU STATE
let targetedItemName = null;
let targetedItemIndex = null;

// mock placeholder sound engine tool to prevent script failure checks
function playSound(type) {
    console.log(`[Audio Event Triggered]: ${type}`);
    
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    // ✨ FIX: If the browser suspended the audio, wake it up immediately
    if (ctx.state === 'suspended') {
        ctx.resume();
    }
    
    const gainNode = ctx.createGain();
    gainNode.connect(ctx.destination);

    switch (type) {
        case 'click':
            const clickOsc = ctx.createOscillator();
            clickOsc.type = 'sine';
            clickOsc.frequency.setValueAtTime(800, ctx.currentTime);
            clickOsc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.04);
            
            gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
            
            clickOsc.connect(gainNode);
            clickOsc.start();
            clickOsc.stop(ctx.currentTime + 0.05);
            break;

        case 'clear':
            [440, 554].forEach((freq, index) => {
                const osc = ctx.createOscillator();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, ctx.currentTime + (index * 0.03));
                
                gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
                
                osc.connect(gainNode);
                osc.start(ctx.currentTime + (index * 0.03));
                osc.stop(ctx.currentTime + 0.15);
            });
            break;

        case 'startup':
            const now = ctx.currentTime;
            const chords = [261.63, 329.63, 392.00, 523.25];
            
            chords.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now);
                
                const lfo = ctx.createOscillator();
                const lfoGain = ctx.createGain();
                lfo.frequency.value = 5;
                lfoGain.gain.value = 2;
                lfo.connect(lfoGain);
                lfoGain.connect(osc.frequency);
                
                gainNode.gain.setValueAtTime(0, now);
                gainNode.gain.linearRampToValueAtTime(0.04, now + 0.2);
                gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
                
                osc.connect(gainNode);
                lfo.start(now);
                osc.start(now);
                lfo.stop(now + 1.2);
                osc.stop(now + 1.2);
            });
            break;
    }
}



const bootScreen = document.getElementById('boot-screen');
const authLayer = document.getElementById('system-auth-layer');

// Step 1: Initialize BIOS Loader Sequences
setTimeout(() => {
    if (bootScreen) bootScreen.style.opacity = '0';
    if (authLayer) authLayer.classList.remove('hidden-auth');
    
    setTimeout(() => {
        if (bootScreen) bootScreen.style.visibility = 'hidden';
    }, 800);
}, 2500);

// Step 2: Kick off Core Interface Chronometer
updateSystemClocks();
setInterval(updateSystemClocks, 1000);

// Step 3: Global System Authentication Workspace Interceptors
document.addEventListener('keydown', (e) => {
    const lockScreen = document.getElementById('lock-screen');
    if (lockScreen && !lockScreen.classList.contains('screen-hidden')) {
        liftLockScreen();
    }
});

const lockScreenEl = document.getElementById('lock-screen');
if (lockScreenEl) {
    lockScreenEl.addEventListener('click', () => {
        liftLockScreen();
    });
}

// ⏱️ HIGH FREQUENCY HARDWARE SYNC ENGINES
function updateSystemClocks() {
    const now = new Date();
    let hours = now.getHours().toString().padStart(2, '0');
    let minutes = now.getMinutes().toString().padStart(2, '0');
    let seconds = now.getSeconds().toString().padStart(2, '0');
    const timeString = `${hours}:${minutes}`;
    
    const digitalClock = document.getElementById('digital-clock');
    if (digitalClock) digitalClock.innerText = timeString;
    
    const lockTimeEl = document.getElementById('lock-time');
    if (lockTimeEl) lockTimeEl.innerText = timeString;

    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    const lockDateEl = document.getElementById('lock-date');
    if (lockDateEl) lockDateEl.innerText = now.toLocaleDateString('en-US', options);

    // Clock App Synchronizers
    const appClockDisp = document.getElementById('app-clock-display');
    if (appClockDisp) {
        appClockDisp.innerText = `${hours}:${minutes}:${seconds}`;
        document.getElementById('app-clock-date').innerText = now.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
    }
}
/* --- ⏱️ SOMA WORLD CLOCK + STOPWATCH ENGINE --- */
function getZoneHourOffset(now, timeZone) {
    const localStr = now.toLocaleString('en-US');
    const zoneStr = now.toLocaleString('en-US', { timeZone });
    const diffHrs = Math.round(((new Date(zoneStr) - new Date(localStr)) / 3600000) * 2) / 2;
    if (diffHrs === 0) return 'Same';
    return diffHrs > 0 ? `+${diffHrs}h` : `${diffHrs}h`;
}

function getZoneDayNight(now, timeZone) {
    const hr = parseInt(now.toLocaleTimeString('en-US', { timeZone, hour: '2-digit', hour12: false }), 10);
    return (hr >= 6 && hr < 18) ? '☀️' : '🌙';
}

function updateSomaWorldClock() {
    const now = new Date();
    const localTimeStr = now.toLocaleTimeString('en-US', { hour12: false });
    const localDateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

    const localDisplay = document.getElementById('app-clock-display');
    const localDate = document.getElementById('app-clock-date');
    const localDn = document.getElementById('clock-local-daynight');

    if (localDisplay) localDisplay.innerText = localTimeStr;
    if (localDate) localDate.innerText = localDateStr;
    if (localDn) {
        const h = now.getHours();
        localDn.innerText = (h >= 6 && h < 18) ? '☀️ Day' : '🌙 Night';
    }

    const zones = [
        { key: 'usa', tz: 'America/New_York' },
        { key: 'uk', tz: 'Europe/London' },
        { key: 'japan', tz: 'Asia/Tokyo' },
        { key: 'china', tz: 'Asia/Shanghai' }
    ];

    zones.forEach(z => {
        const tEl = document.getElementById(`clock-${z.key}`);
        const dEl = document.getElementById(`date-${z.key}`);
        const oEl = document.getElementById(`off-${z.key}`);
        const dnEl = document.getElementById(`dn-${z.key}`);
        if (tEl) tEl.innerText = now.toLocaleTimeString('en-US', { timeZone: z.tz, hour: '2-digit', minute: '2-digit', hour12: false });
        if (dEl) dEl.innerText = now.toLocaleDateString('en-US', { timeZone: z.tz, weekday: 'short', day: 'numeric', month: 'short' });
        if (oEl) oEl.innerText = getZoneHourOffset(now, z.tz);
        if (dnEl) dnEl.innerText = getZoneDayNight(now, z.tz);
    });
}

function switchClockTab(tab) {
    const worldBtn = document.getElementById('clock-tab-btn-world');
    const swBtn = document.getElementById('clock-tab-btn-stopwatch');
    const worldPanel = document.getElementById('clock-panel-world');
    const swPanel = document.getElementById('clock-panel-stopwatch');

    if (worldBtn) worldBtn.classList.toggle('active', tab === 'world');
    if (swBtn) swBtn.classList.toggle('active', tab === 'stopwatch');
    if (worldPanel) worldPanel.classList.toggle('hidden', tab !== 'world');
    if (swPanel) swPanel.classList.toggle('hidden', tab !== 'stopwatch');
}

let swTimerId = null;
let swTenths = 0;

function renderSomaStopwatch() {
    const el = document.getElementById('soma-sw-display');
    if (!el) return;
    const mins = Math.floor(swTenths / 600);
    const secs = Math.floor((swTenths % 600) / 10);
    const tenths = swTenths % 10;
    el.innerText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function toggleSomaStopwatch() {
    const btn = document.getElementById('soma-sw-toggle');
    if (swTimerId) {
        clearInterval(swTimerId);
        swTimerId = null;
        if (btn) btn.innerText = '▶ Resume';
    } else {
        swTimerId = setInterval(() => {
            swTenths++;
            renderSomaStopwatch();
        }, 100);
        if (btn) btn.innerText = '⏸ Pause';
    }
}

function resetSomaStopwatch() {
    if (swTimerId) {
        clearInterval(swTimerId);
        swTimerId = null;
    }
    swTenths = 0;
    renderSomaStopwatch();
    const btn = document.getElementById('soma-sw-toggle');
    if (btn) btn.innerText = '▶ Start';
}

// Start World Clock interval (updates every 1 second)
setInterval(updateSomaWorldClock, 1000);
document.addEventListener('DOMContentLoaded', updateSomaWorldClock);

// 🔒 SECURITY GATE AND SESSION CONTROLLERS
function liftLockScreen() {
    const lockScreen = document.getElementById('lock-screen');
    const loginScreen = document.getElementById('login-screen');
    
    if (lockScreen && loginScreen) {
        lockScreen.style.transform = 'translateY(-100%)';
        lockScreen.style.opacity = '0';
        
        setTimeout(() => {
            lockScreen.classList.add('screen-hidden');
            loginScreen.classList.remove('screen-hidden');
            const inputField = document.getElementById('user-pass-input');
            if (inputField) inputField.focus();
        }, 400);
    }
}

function handleLoginKeyPress(event) {
    if (event.key === 'Enter') authenticateUser();
}

function authenticateUser() {
    const authLayer = document.getElementById('system-auth-layer');
    playSound('startup'); 
    
    if (authLayer) {
        authLayer.style.opacity = '0';
        authLayer.style.transform = 'scale(1.02)';
        
        setTimeout(() => {
            authLayer.classList.add('hidden-auth');
        }, 600);
    }
}

// 🎛️ UNIVERSAL WORKSPACE DRAG MANAGER ARCHITECTURE
function focusAppWindow(windowId) {
    topZIndexCounter++;
    const targetWin = document.getElementById(windowId);
    if(targetWin) targetWin.style.zIndex = topZIndexCounter;
}

// ============================================================================
// 🪐 SOMA 2.0 ADVANCED GPU-ACCELERATED TRANSFORMATION ENGINE
// ============================================================================

let somaDragMatrix = {
    targetElement: null,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    isDragging: false
};

/**
 * 🛰️ Universal Hardware Intercept Hook
 * Use exactly as before: onmousedown="dragStart(event, 'app-calendar')"
 */
function dragStart(e, windowId) {
    // Elevate layer context focus stack instantly
    if (typeof focusAppWindow === 'function') {
        focusAppWindow(windowId);
    }

    const targetWin = document.getElementById(windowId);
    if (!targetWin) return;

    somaDragMatrix.targetElement = targetWin;
    somaDragMatrix.isDragging = true;

    // Fetch existing position translation coordinates from memory properties if they exist
    const storedX = parseFloat(targetWin.getAttribute('data-soma-x')) || 0;
    const storedY = parseFloat(targetWin.getAttribute('data-soma-y')) || 0;

    // Calibrate start tracking baselines
    somaDragMatrix.startX = e.clientX - storedX;
    somaDragMatrix.startY = e.clientY - storedY;

    // Suppress hardware highlight text selections completely during tracking phase
    document.body.style.userSelect = 'none';
    document.body.style.webkitUserSelect = 'none';

    // Establish dynamic event tracking loops directly on global document scope
    document.addEventListener('mousemove', dragPerform, { passive: true });
    document.addEventListener('mouseup', dragEnd);
}

/**
 * 🏎️ Ultra-Smooth GPU Compositor Delta Translation
 */
function dragPerform(e) {
    if (!somaDragMatrix.isDragging || !somaDragMatrix.targetElement) return;

    // Calculate precision vector movement
    somaDragMatrix.currentX = e.clientX - somaDragMatrix.startX;
    somaDragMatrix.currentY = e.clientY - somaDragMatrix.startY;

    // Store attributes onto the DOM node as a fast persistent state cache
    somaDragMatrix.targetElement.setAttribute('data-soma-x', somaDragMatrix.currentX);
    somaDragMatrix.targetElement.setAttribute('data-soma-y', somaDragMatrix.currentY);

    // Force hardware execution layer via translate3d
    requestAnimationFrame(() => {
        if (somaDragMatrix.isDragging && somaDragMatrix.targetElement) {
            somaDragMatrix.targetElement.style.transform = 
                `translate3d(${somaDragMatrix.currentX}px, ${somaDragMatrix.currentY}px, 0px)`;
        }
    });
}

/**
 * 🛑 Structural Vector Disconnect Route
 */
function dragEnd() {
    if (!somaDragMatrix.isDragging) return;

    somaDragMatrix.isDragging = false;
    somaDragMatrix.targetElement = null;

    // Restore text and selection parameters seamlessly
    document.body.style.userSelect = '';
    document.body.style.webkitUserSelect = '';

    document.removeEventListener('mousemove', dragPerform);
    document.removeEventListener('mouseup', dragEnd);
}

// 📝 INDEPENDENT FLOATING APP ARCHITECTURE MANAGEMENT LOGIC
function openApp(windowId) {
    const winEl = document.getElementById(windowId);
    if (!winEl) return;
    const wasHidden = winEl.classList.contains('hidden');
    winEl.classList.remove('hidden');
    winEl.classList.remove('minimized');
    if (wasHidden) {
        winEl.classList.remove('maximized', 'snap-left', 'snap-right');
    }
    focusAppWindow(windowId);
    playSound('click');
    
    const titleSpan = winEl.querySelector('.window-header span:nth-child(2)');
    activeRunningApps[windowId] = titleSpan ? titleSpan.innerText : windowId;
    renderTaskbarTrays();

    if (windowId === 'app-notepad') {
        if (typeof renderNotepadFilesList === 'function') renderNotepadFilesList();
        if (typeof updateNotepadMetrics === 'function') updateNotepadMetrics();
    } else if (windowId === 'app-pictures') {
        if (typeof resetPhotoViewer === 'function') resetPhotoViewer();
        else if (typeof renderSomaPhotosGallery === 'function') renderSomaPhotosGallery();
    } else if (windowId === 'app-paint') {
        setTimeout(() => { if (typeof initPaint === 'function') initPaint(); }, 60);
    } else if (windowId === 'app-music') {
        if (typeof renderMusicPlaylist === 'function') renderMusicPlaylist();
    } else if (windowId === 'app-video') {
        const recentsView = document.getElementById('soma-video-recents-view');
        const playerView = document.getElementById('soma-video-player-view');
        if (playerView) playerView.style.display = 'none';
        if (recentsView) recentsView.style.display = 'block';
        if (typeof renderSomaVideoRecents === 'function') renderSomaVideoRecents();
    }
}

function closeApp(windowId) {
    const winEl = document.getElementById(windowId);
    if (!winEl) return;
    playSound('click');
    winEl.classList.add('hidden');
    delete activeRunningApps[windowId];

    if (windowId === 'app-video') {
        const videoEl = document.getElementById('video-player-render-target');
        if (videoEl) {
            videoEl.pause();
        }
        if (typeof isVideoPlaying !== 'undefined') isVideoPlaying = false;
        const playIcon = document.getElementById('video-play-icon');
        if (playIcon) playIcon.className = 'fas fa-play';
    } else if (windowId === 'app-music') {
        if (typeof globalAudioPlayerElement !== 'undefined' && globalAudioPlayerElement) {
            globalAudioPlayerElement.pause();
        }
        if (typeof isMusicPlaying !== 'undefined') isMusicPlaying = false;
        const playBtn = document.getElementById('music-play-trigger');
        const vinyl = document.getElementById('music-vinyl');
        if (playBtn) playBtn.innerText = '▶';
        if (vinyl) vinyl.classList.remove('vinyl-spin-animation');
    }
    
    renderTaskbarTrays();
}

function minimizeApp(windowId) {
    const winEl = document.getElementById(windowId);
    if (!winEl) return;
    playSound('click');
    winEl.classList.add('minimized');
    renderTaskbarTrays();
}

function clearWindowSnapClasses(winEl) {
    if (!winEl) return;
    winEl.classList.remove('maximized', 'snap-left', 'snap-right');
}

function resetWindowDragOffset(winEl) {
    if (!winEl) return;
    winEl.setAttribute('data-soma-x', '0');
    winEl.setAttribute('data-soma-y', '0');
    winEl.style.transform = 'translate3d(0px, 0px, 0px)';
}

function snapWindowLeft(windowId) {
    const winEl = document.getElementById(windowId);
    if (!winEl) return;
    winEl.classList.remove('hidden', 'minimized', 'minimized-state', 'maximized', 'snap-right');
    winEl.classList.add('snap-left');
    resetWindowDragOffset(winEl);
    focusAppWindow(windowId);
    playSound('click');
    if (windowId === 'app-paint') {
        setTimeout(() => { if (typeof initPaint === 'function') initPaint(); }, 340);
    }
    renderTaskbarTrays();
}

function snapWindowRight(windowId) {
    const winEl = document.getElementById(windowId);
    if (!winEl) return;
    winEl.classList.remove('hidden', 'minimized', 'minimized-state', 'maximized', 'snap-left');
    winEl.classList.add('snap-right');
    resetWindowDragOffset(winEl);
    focusAppWindow(windowId);
    playSound('click');
    if (windowId === 'app-paint') {
        setTimeout(() => { if (typeof initPaint === 'function') initPaint(); }, 340);
    }
    renderTaskbarTrays();
}

function maximizeApp(windowId){
    const winEl = document.getElementById(windowId);
    if (!winEl) return;
    playSound('click');
    winEl.classList.remove('snap-left', 'snap-right');
    if (winEl.classList.contains('maximized')) {
        winEl.classList.remove('maximized');
    } else {
        winEl.classList.add('maximized');
        resetWindowDragOffset(winEl);
    }
    focusAppWindow(windowId);
    if (windowId === 'app-paint') {
        setTimeout(() => { if (typeof initPaint === 'function') initPaint(); }, 340);
    }
    renderTaskbarTrays();
}

function restoreApp(windowId) {
    const winEl = document.getElementById(windowId);
    if (!winEl) return;
    playSound('clear');
    winEl.classList.remove('minimized');
    focusAppWindow(windowId);
    renderTaskbarTrays();
}

function restoreItem(index) {
    const bin = somaFileSystem['recycle-bin'];
    const item = bin.items.splice(index, 1)[0];
    if (!item) return;

    const targetKey = (item.originalLocation && somaFileSystem[item.originalLocation])
        ? item.originalLocation
        : 'my-space';
    delete item.originalLocation;

    somaFileSystem[targetKey].items.push(item);
    commitFileSystem();

    if (targetKey === 'desktop' && typeof renderDesktopUserFolders === 'function') {
        renderDesktopUserFolders();
    }
    openWindow('recycle-bin');
}

function permanentDelete(index) {
    const bin = somaFileSystem['recycle-bin'];
    bin.items.splice(index, 1); // Permanently remove from array
    commitFileSystem();
    openWindow('recycle-bin'); // Refresh view
}

const SYSTEM_PATHS = {
    RECYCLE_BIN: 'recycle-bin',
    ROOT: 'root'
};


// ============================================================================
// 📁 EXTENDED FILESYSTEM MATRIX ENGINE TRACKER WITH LOCALSTORAGE PERSISTENCE
// ============================================================================
let currentActiveDirectoryKey = 'my-space'; 
let activeNotepadFileRef = null; // Tracks the name of the file open in Notepad

let somaFileSystem = JSON.parse(localStorage.getItem('soma_vfs')) || {
    'my-space': {
        title: 'My Space',
        items: [
            { icon: '📁', name: 'Documents', type: 'folder', target: 'my-space/documents', meta: 'User written records' },
            { icon: '🖼️', name: 'Pictures', type: 'folder', target: 'my-space/pictures', meta: 'Photos and wallpapers' },
            { icon: '🎵', name: 'Music', type: 'folder', target: 'my-space/music', meta: 'Audio recordings and tracks' },
            { icon: '🎬', name: 'Videos', type: 'folder', target: 'my-space/videos', meta: 'Saved video files' }
        ]
    },
    'my-space/documents': {
        title: 'Documents',
        items: [
            { icon: '📝', name: 'Soma Architecture.txt', type: 'file', content: 'Soma OS Framework has uncoupled individual applications natively from file navigation trees successfully.', meta: 'Plain Text' }
        ]
    },
    'my-space/pictures': {
        title: 'Pictures',
        items: []
    },
    'my-space/music': {
        title: 'Music',
        items: []
    },
    'my-space/videos': {
        title: 'Videos',
        items: []
    },
    'computer': {
    title: 'Computer Disk Root',
    items: [
        { icon: '💽', name: 'System Partition C:', type: 'folder', target: 'my-space', meta: 'Active OS System Drive' },
        { icon: '⚙️', name: 'System Core & Notes', type: 'folder', target: 'computer/system-files', meta: 'OS Configuration & Dev Notes' }
    ]
},
'computer/system-files': {
    title: 'System Core & Notes',
    items: [
        { 
            icon: '📝', 
            name: 'soma_version_log.txt', 
            type: 'file', 
            content: 'Soma OS v2.1 (Build 2026)\n\nDeveloper Notes:\n- Added GPU-accelerated drawing canvas.\n- Updated glassmorphic UI components.\n- System state: Clean & Stable.', 
            meta: 'Release Notes' 
        },
        { 
            icon: '🎵', 
            name: 'audio_setup_guide.txt', 
            type: 'file', 
            content: 'Web Audio Engine Settings:\n- Output: Web Audio API Synthesizer\n- Default Volume: 80%\n- Status: Active\n\nIf sound stops working, restart the browser audio context.', 
            meta: 'User Configuration' 
        },
        { 
            icon: '💡', 
            name: 'about_soma_os.txt', 
            type: 'file', 
            content: 'Welcome to Soma OS 2.1!\n\nDesigned to be a simple, fast, and calm web desktop environment. Focus on your work without complex toolbars or clutter.', 
            meta: 'System Info' 
        }
    ]
},
    'recycle-bin': { title: 'Recycle Bin', items: [] }
};

// Helper function to save file modifications safely
function commitFileSystem() {
    localStorage.setItem('soma_vfs', JSON.stringify(somaFileSystem));
}

// ============================================================================
// 🗄️ SOMA INDEXEDDB MEDIA ENGINE (PHOTOS, VIDEOS, AUDIO, WALLPAPERS)
// ============================================================================
const SOMA_IDB_NAME = 'SomaOS_MediaDB';
const SOMA_IDB_VERSION = 1;
const SOMA_IDB_STORE = 'media_files';
let somaDbPromise = null;
const somaObjectUrlCache = {};

function openSomaMediaDB() {
    if (somaDbPromise) return somaDbPromise;
    somaDbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(SOMA_IDB_NAME, SOMA_IDB_VERSION);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(SOMA_IDB_STORE)) {
                const store = db.createObjectStore(SOMA_IDB_STORE, { keyPath: 'id' });
                store.createIndex('type', 'type', { unique: false });
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
    return somaDbPromise;
}

async function idbSaveMedia(record) {
    const db = await openSomaMediaDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(SOMA_IDB_STORE, 'readwrite');
        tx.objectStore(SOMA_IDB_STORE).put(record);
        tx.oncomplete = () => resolve(record);
        tx.onerror = () => reject(tx.error);
    });
}

async function idbGetAllMedia() {
    const db = await openSomaMediaDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(SOMA_IDB_STORE, 'readonly');
        const req = tx.objectStore(SOMA_IDB_STORE).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
    });
}

async function idbDeleteMedia(id) {
    const db = await openSomaMediaDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(SOMA_IDB_STORE, 'readwrite');
        tx.objectStore(SOMA_IDB_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

function getMediaObjectUrl(record) {
    if (somaObjectUrlCache[record.id]) return somaObjectUrlCache[record.id];
    const url = URL.createObjectURL(record.blob);
    somaObjectUrlCache[record.id] = url;
    return url;
}

function cleanExternalDemoUrlsFromVfs() {
    ['my-space/pictures', 'my-space/music', 'my-space/videos'].forEach(folderKey => {
        if (!somaFileSystem[folderKey]?.items) return;
        somaFileSystem[folderKey].items = somaFileSystem[folderKey].items.filter(item => {
            if (typeof item.content === 'string' && /^https?:\/\//i.test(item.content)) return false;
            if (typeof item.content === 'string' && item.content.startsWith('blob:')) return false;
            return true;
        });
    });
    commitFileSystem();
}

async function hydrateMediaFromIndexedDB() {
    cleanExternalDemoUrlsFromVfs();
    try {
        const records = await idbGetAllMedia();
        records.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

        // Reset runtime audio list & VFS media folders before hydrating
        musicTracksData.length = 0;

        for (const rec of records) {
            if (rec.type === 'wallpaper') {
                const wpUrl = getMediaObjectUrl(rec);
                const desktopEl = document.getElementById('desktop');
                if (desktopEl && localStorage.getItem('soma-wallpaper-mode') === 'custom') {
                    desktopEl.style.backgroundImage = `url("${wpUrl}")`;
                }
                continue;
            }

            const objUrl = getMediaObjectUrl(rec);
            if (rec.type === 'image' && somaFileSystem['my-space/pictures']) {
                if (!somaFileSystem['my-space/pictures'].items.some(i => i.idbId === rec.id)) {
                    somaFileSystem['my-space/pictures'].items.push({
                        idbId: rec.id,
                        icon: rec.icon || '🖼️',
                        name: rec.name,
                        type: 'image',
                        content: objUrl,
                        meta: rec.meta || 'Saved Photo'
                    });
                }
            } else if (rec.type === 'video' && somaFileSystem['my-space/videos']) {
                if (!somaFileSystem['my-space/videos'].items.some(i => i.idbId === rec.id)) {
                    somaFileSystem['my-space/videos'].items.push({
                        idbId: rec.id,
                        icon: '🎬',
                        name: rec.name,
                        type: 'video',
                        content: objUrl,
                        meta: rec.meta || 'Saved Video'
                    });
                }
            } else if (rec.type === 'audio') {
                musicTracksData.push({
                    idbId: rec.id,
                    title: rec.name,
                    icon: rec.icon || '🎵',
                    url: objUrl
                });
                if (somaFileSystem['my-space/music'] && !somaFileSystem['my-space/music'].items.some(i => i.idbId === rec.id)) {
                    somaFileSystem['my-space/music'].items.push({
                        idbId: rec.id,
                        icon: rec.icon || '🎵',
                        name: rec.name,
                        type: 'audio',
                        content: objUrl,
                        meta: rec.meta || 'Saved Audio'
                    });
                }
            }
        }

        if (typeof renderSomaPhotosGallery === 'function') renderSomaPhotosGallery();
        if (typeof renderSomaVideoRecents === 'function') renderSomaVideoRecents();
        if (typeof renderMusicPlaylist === 'function') renderMusicPlaylist();
        if (typeof openWindow === 'function' && !document.getElementById('system-window')?.classList.contains('hidden')) {
            openWindow(currentActiveDirectoryKey);
        }
    } catch (err) {
        console.error('IndexedDB hydration error:', err);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    hydrateMediaFromIndexedDB();
});



/**
 * 🪟 REWRITTEN OPEN WINDOW CONTROLLER (WITH MULTI-MEDIA ROUTING SUPPORT)
 */
function openWindow(spaceKey) {
    currentActiveDirectoryKey = spaceKey; 
    playSound('click');
    
    const windowEl = document.getElementById('system-window');
    if (!windowEl) return;
    windowEl.classList.remove('hidden');
    windowEl.classList.remove('minimized-state');
    windowEl.classList.remove('minimized');
    focusAppWindow('system-window');
    
    const activeData = somaFileSystem[spaceKey];
    if (!activeData) return;

    document.getElementById('window-title').innerText = activeData.title;
    document.getElementById('window-breadcrumbs').innerText = `Root → ${activeData.title.replace('Disk Root', 'Computer')}`;
    
    const gridEl = document.getElementById('explorer-grid');
    gridEl.innerHTML = '';

    if (activeData.items.length === 0) {
        gridEl.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--text-muted); font-size:0.9rem;">✨ This directory workspace folder is empty.</div>`;
    }

    const isBin = spaceKey === 'recycle-bin';

    activeData.items.forEach((item, index) => {
        let action = item.type === 'folder' 
            ? `openWindow('${item.target}')` 
            : `handleFileDoubleClick('${item.name}')`;

        if (isBin) {
            // 🌟 Special Recycle Bin Card Layout with Action Buttons
            gridEl.insertAdjacentHTML('beforeend', `
                <div class="file-card" data-name="${item.name}" data-index="${index}" style="cursor: default;">
                    <div class="card-icon">${item.icon}</div>
                    <div class="card-name">${item.name}</div>
                    <div class="card-meta">${item.meta || 'Deleted Item'}</div>
                    <div style="display: flex; gap: 6px; margin-top: 8px;">
                        <button onclick="event.stopPropagation(); restoreItem(${index})" style="background: rgba(0,206,201,0.2); border: 1px solid #00cec9; color: #00cec9; padding: 3px 8px; border-radius: 4px; font-size: 0.7rem; cursor: pointer;">Restore</button>
                        <button onclick="event.stopPropagation(); permanentDelete(${index})" style="background: rgba(255,118,117,0.2); border: 1px solid #ff7675; color: #ff7675; padding: 3px 8px; border-radius: 4px; font-size: 0.7rem; cursor: pointer;">Delete</button>
                    </div>
                </div>
            `);
        } else {
            // Standard File Explorer Card
            gridEl.insertAdjacentHTML('beforeend', `
                <div class="file-card" data-name="${item.name}" data-index="${index}" onclick="${action}">
                    <div class="card-icon">${item.icon}</div>
                    <div class="card-name">${item.name}</div>
                    <div class="card-meta">${item.meta || 'System Data Document'}</div>
                </div>
            `);
        }
    });

    document.querySelectorAll('.explorer-sidebar .sidebar-item').forEach(el => el.classList.remove('active'));
    if (spaceKey === 'my-space') document.getElementById('sb-my-space')?.classList.add('active');
    if (spaceKey === 'computer' || spaceKey === 'computer/disk-d') document.getElementById('sb-computer')?.classList.add('active');
    if (spaceKey === 'recycle-bin') document.getElementById('sb-recycle-bin')?.classList.add('active');

    activeRunningApps['system-window'] = `Files: ${activeData.title}`;
    renderTaskbarTrays();
}

/**
 * SMART FILE AND MEDIA TYPE ALLOCATOR
 */
function guiCreateNewElement(type) {
    const elementName = prompt(`Enter new ${type} name:`, type === 'folder' ? 'New Folder' : 'New Note');
    if (!elementName || !elementName.trim()) return;

    const sanitizedName = elementName.trim();

    if (type === 'folder') {
        const targetPathKey = `${currentActiveDirectoryKey}/${sanitizedName.toLowerCase().replace(/\s+/g, '-')}`;
        somaFileSystem[currentActiveDirectoryKey].items.push({
            icon: '📁',
            name: sanitizedName,
            type: 'folder',
            target: targetPathKey,
            meta: 'User Workspace Folder'
        });
        somaFileSystem[targetPathKey] = {
            title: sanitizedName,
            items: []
        };
    } else {
        const finalName = sanitizedName.endsWith('.txt') ? sanitizedName : `${sanitizedName}.txt`;
        somaFileSystem[currentActiveDirectoryKey].items.push({
            icon: '📝',
            name: finalName,
            type: 'file',
            content: '',
            meta: 'Plain Text Document'
        });
        commitFileSystem();
        openWindow(currentActiveDirectoryKey);
        handleFileDoubleClick(finalName);
        return;
    }

    commitFileSystem();
    openWindow(currentActiveDirectoryKey);
}




// ==========================================
// 📝 NOTEPAD CONTROLLERS WITH STORAGE CONFIRMATIONS
// ==========================================
let activeNotepadFolderKey = 'my-space/documents';

function renderNotepadFilesList() {
    const listEl = document.getElementById('notepad-files-list');
    if (!listEl) return;

    const docs = somaFileSystem['my-space/documents']?.items?.filter(i => i.type === 'file') || [];
    if (docs.length === 0) {
        listEl.innerHTML = `<div style="font-size:0.75rem;color:var(--text-muted);padding:10px 4px;text-align:center;">No saved notes yet</div>`;
        return;
    }

    listEl.innerHTML = docs.map(item => {
        const isActive = activeNotepadFileRef === item.name;
        const safeName = encodeURIComponent(item.name);
        return `
            <div class="notepad-file-item ${isActive ? 'active-note' : ''}" onclick="openNoteInNotepad(decodeURIComponent('${safeName}'), 'my-space/documents')">
                <span class="notepad-file-name">📝 ${item.name}</span>
                <button class="notepad-file-del" title="Delete" onclick="event.stopPropagation(); deleteNotepadFile(decodeURIComponent('${safeName}'))">✕</button>
            </div>
        `;
    }).join('');
}

function openNoteInNotepad(fileName, folderKey = 'my-space/documents') {
    activeNotepadFileRef = fileName;
    activeNotepadFolderKey = folderKey;
    openApp('app-notepad');

    const titleInput = document.getElementById('notepad-title-input');
    const textBox = document.getElementById('notepad-text-editor');
    const headerTitle = document.getElementById('notepad-window-title');
    const items = somaFileSystem[folderKey]?.items || [];
    const fileObj = items.find(i => i.name === fileName);

    if (titleInput) titleInput.value = fileName.replace(/\.txt$/i, '');
    if (textBox) textBox.value = fileObj ? (fileObj.content || '') : '';
    if (headerTitle) headerTitle.innerText = `Notepad · ${fileName}`;

    renderNotepadFilesList();
    updateNotepadMetrics();
}

function createNewNotepadNote() {
    activeNotepadFileRef = null;
    activeNotepadFolderKey = 'my-space/documents';
    const titleInput = document.getElementById('notepad-title-input');
    const textBox = document.getElementById('notepad-text-editor');
    const headerTitle = document.getElementById('notepad-window-title');

    if (titleInput) {
        titleInput.value = '';
        titleInput.focus();
    }
    if (textBox) textBox.value = '';
    if (headerTitle) headerTitle.innerText = 'Notepad';

    renderNotepadFilesList();
    updateNotepadMetrics();
    if (typeof playSound === 'function') playSound('click');
}

function saveCurrentNotepadFile() {
    const titleInput = document.getElementById('notepad-title-input');
    const textBox = document.getElementById('notepad-text-editor');
    if (!textBox) return;

    let rawTitle = titleInput ? titleInput.value.trim() : '';
    if (!rawTitle) rawTitle = `Note_${Date.now().toString().slice(-4)}`;
    const fileName = rawTitle.endsWith('.txt') ? rawTitle : `${rawTitle}.txt`;
    const content = textBox.value;

    const targetFolder = somaFileSystem[activeNotepadFolderKey] || somaFileSystem['my-space/documents'];
    const existing = targetFolder.items.find(i => i.name === activeNotepadFileRef) || targetFolder.items.find(i => i.name === fileName);

    if (existing) {
        existing.name = fileName;
        existing.content = content;
    } else {
        targetFolder.items.unshift({
            icon: '📝',
            name: fileName,
            type: 'file',
            content: content,
            meta: 'Plain Text'
        });
    }

    activeNotepadFileRef = fileName;
    const headerTitle = document.getElementById('notepad-window-title');
    if (headerTitle) headerTitle.innerText = `Notepad · ${fileName}`;

    commitFileSystem();
    renderNotepadFilesList();
    updateNotepadMetrics();
    const statusLabel = document.getElementById('notepad-file-status');
    if (statusLabel) statusLabel.innerText = `Saved: ${fileName}`;
    if (typeof openWindow === 'function' && !document.getElementById('system-window')?.classList.contains('hidden')) {
        openWindow(currentActiveDirectoryKey);
    }
    if (typeof playSound === 'function') playSound('click');
}

function deleteNotepadFile(fileName) {
    const docs = somaFileSystem['my-space/documents'];
    if (!docs) return;
    docs.items = docs.items.filter(i => i.name !== fileName);
    commitFileSystem();
    if (activeNotepadFileRef === fileName) {
        createNewNotepadNote();
    } else {
        renderNotepadFilesList();
    }
    if (typeof openWindow === 'function' && !document.getElementById('system-window')?.classList.contains('hidden')) {
        openWindow(currentActiveDirectoryKey);
    }
}

function launchAppTextContent(fileName) {
    openNoteInNotepad(fileName, currentActiveDirectoryKey);
}

function updateNotepadMetrics() {
    const notepadTextBox = document.getElementById('notepad-text-editor');
    const charCounter = document.getElementById('notepad-char-count');
    const statusLabel = document.getElementById('notepad-file-status');

    if (notepadTextBox && charCounter) {
        const chars = notepadTextBox.value.length;
        const words = notepadTextBox.value.trim() ? notepadTextBox.value.trim().split(/\s+/).length : 0;
        charCounter.innerText = `${chars} chars | ${words} words`;
    }

    if (statusLabel) {
        statusLabel.innerText = activeNotepadFileRef ? `File: ${activeNotepadFileRef}` : 'New Note';
    }
}


document.addEventListener('DOMContentLoaded', () => {
    const notepadTextBox = document.getElementById('notepad-text-editor');
    if (notepadTextBox) {
        notepadTextBox.addEventListener('input', updateNotepadMetrics);
    }
});
// ============================================================================
// 🔀 MULTI-APP INTELLIGENT FILE ROUTER
// ============================================================================
function handleFileDoubleClick(fileName) {
    const activeItems = somaFileSystem[currentActiveDirectoryKey]?.items || [];
    const targetFile = activeItems.find(item => item.name === fileName);
    
    if (!targetFile) return;

    switch (targetFile.type) {
        case 'file':
            openNoteInNotepad(fileName, currentActiveDirectoryKey);
            break;

        case 'image':
            openApp('app-pictures');
            loadSelectedPhotoAsset(targetFile.content, fileName);
            break;

        case 'audio':
            openApp('app-music');
            if (typeof playCustomAudioFile === 'function') {
                playCustomAudioFile(fileName, targetFile.content);
            }
            break;

        case 'video':
            openApp('app-video');
            playSomaRecentVideo(encodeURIComponent(targetFile.content), encodeURIComponent(fileName));
            break;
            
        default:
            console.log("Unknown file type:", targetFile.type);
            break;
    }
}

/**
 * ✕ CLICK INTERCEPTOR: Asks to save changes inside localStorage or discards
 */
function closeNotepadWithSaveCheck() {
    const notepadTextBox = document.querySelector('#app-notepad textarea');
    const updatedContent = notepadTextBox ? notepadTextBox.value : '';

    if (activeNotepadFileRef) {
        const activeItems = somaFileSystem[activeNotepadFolderKey]?.items || [];
        const currentFile = activeItems.find(i => i.name === activeNotepadFileRef);

        if (currentFile && currentFile.content !== updatedContent) {
            const saveConfirm = confirm(`Save changes to "${activeNotepadFileRef}" before closing?`);
            if (saveConfirm) {
                saveCurrentNotepadFile();
            }
        }
    }
    
    activeNotepadFileRef = null;
    closeApp('app-notepad');
}

// FIXED FUNCTION MAPPING: This now processes individual document logs into the external Notepad frame

function minimizeFileExplorerWindow() {
    const windowEl = document.getElementById('system-window');
    windowEl.classList.add('minimized-state');
    minimizeApp('system-window');
    playSound('click');
    renderTaskbarTrays();
}


function restoreFileExplorerFromTray() {
    const windowEl = document.getElementById('system-window');
    windowEl.classList.remove('minimized-state');
    restoreApp('system-window');
    playSound('click');
    renderTaskbarTrays();
}

function closeFileExplorerWindow() {
    document.getElementById('system-window').classList.add('hidden');
    document.getElementById('system-window').classList.remove('minimized-state');
    delete activeRunningApps['system-window'];
    renderTaskbarTrays();
    closeApp('system-window');
    playSound('clear');
}

function maximizeFileExplorerWindow() {
    const windowEl = document.getElementById('system-window');
    playSound('click');
    if (!windowEl) return;

    if (windowEl.classList.contains('maximized')) {
        windowEl.classList.remove('maximized');
        windowEl.style.top = explorerPreMaximizeBounds.top;
        windowEl.style.left = explorerPreMaximizeBounds.left;
        windowEl.style.width = explorerPreMaximizeBounds.width;
        windowEl.style.height = explorerPreMaximizeBounds.height;
    } else {
        explorerPreMaximizeBounds.top = windowEl.style.top;
        explorerPreMaximizeBounds.left = windowEl.style.left;
        explorerPreMaximizeBounds.width = windowEl.style.width;
        explorerPreMaximizeBounds.height = windowEl.style.height;
        
        windowEl.style.top = '';
        windowEl.style.left = '';
        windowEl.style.width = '';
        windowEl.style.height = '';
        windowEl.classList.add('maximized');
    }
}



// 🎛️ CROSS SYSTEM MULTITASKING APPMANAGER TRAY RENDERING ENGINE
function renderTaskbarTrays() {
    const container = document.getElementById('taskbar-apps');
    container.innerHTML = '';
    
    // Explicit dictionary mapping application window IDs to unique visual icons
    const appIconMap = {
        'system-window': '📂',
        'app-notepad': '📝',
        'app-terminal': '🕊️',
        'app-calculator': '🧮',
        'app-clock': '⏱️',
        'app-music': '🎵',
        'app-video': '🎬',
        'app-game': '🕹️',
        'app-calendar' : '📅',
        'app-pictures' : '🖼️',
        'app-camera' : '📸',
        'app-paint'  : '🎨',
        'app-kanban' : '📋',
        'app-chess'  : '♟️',
        'app-word'   :'📝',
        'app-soma-store' : '🛍️',
        'app-soma-ai': '🌙',
        'app-browser':'🌐',
    };
    
    Object.keys(activeRunningApps).forEach(id => {
        const winEl = document.getElementById(id);
        if (!winEl) return;
        
        const isMin = winEl.classList.contains('minimized') || winEl.classList.contains('minimized-state');
        
        // Fallback to generic gear icon if an unrecognized app ID gets created
        const appIcon = appIconMap[id] || '⚙️';
        
        // Replaced structural label text layout entirely with clean visual icon pills
        container.insertAdjacentHTML('beforeend', `
            <div class="app-pill ${isMin ? 'pill-is-minimized' : ''}" 
                 onclick="toggleWindowFromTray('${id}')" 
                 title="${activeRunningApps[id]}">
                <span class="pill-icon">${appIcon}</span>
            </div>
        `);
    });
}

function loadPhotoIntoViewer(src) {
    const img = document.getElementById('pic-viewer-render-target');
    const msg = document.getElementById('photo-status-msg');
    
    img.src = src;
    img.style.display = 'block'; // Show the image
    msg.style.display = 'none';  // Hide the attraction message
}

function toggleWindowFromTray(windowId) {
    const winEl = document.getElementById(windowId);
    if (!winEl) return;

    // Standardized window visibility state inspector bounds checks
    const isCurrentlyMin = winEl.classList.contains('minimized');

    if (isCurrentlyMin) {
        restoreApp(windowId);
    } else {
        minimizeApp(windowId);
    }
}


// 🧮 CALCULATOR DRIVER ENGINE UTILITIES
let calcCurrentValue = '0';
function calcInput(char) {
    if (calcCurrentValue === '0' && char !== '.') calcCurrentValue = '';
    calcCurrentValue += char;
    document.getElementById('calc-screen').value = calcCurrentValue;
}
function calcClear() {
    calcCurrentValue = '0';
    document.getElementById('calc-screen').value = '0';
}
function calcEvaluate() {
    try {
        calcCurrentValue = eval(calcCurrentValue).toString();
    } catch {
        calcCurrentValue = 'Error';
    }
    document.getElementById('calc-screen').value = calcCurrentValue;
}

// 🕊️ CORE HRIYADA INTERACTIVE TERMINAL EMULATION
// Virtual runtime memory mapping parameters tracking
let openVfsDirectories = ["documents", "downloads", "desktop", "system32"];

/**
 * 💡 Real-time input listener updating interactive guide hints
 */
function updateTerminalSuggestions(currentValue) {
    const suggBox = document.getElementById('term-suggestions');
    const query = currentValue.trim().toLowerCase();

    if (!query) {
        suggBox.innerHTML = "💡 Tip: Start typing a parameter like 'disk', 'mem', 'create', or 'npm' to see human guide shortcuts...";
        return;
    }

    if (query.startsWith('crea') || query.startsWith('mkdir') || query.startsWith('fold')) {
        suggBox.innerHTML = "📝 <b>Human Command Guide:</b> Type <code>create folder [name]</code> to provision directories in your current environment path.";
    } 
    else if (query.startsWith('me') || query.startsWith('ram')) {
        // Compute active RAM allocation usage values
        let visibleWindows = document.querySelectorAll('.window:not(.hidden)').length;
        let activeRamUsage = 4112 + (visibleWindows * 512);
        let usagePercentage = Math.round((activeRamUsage / 16384) * 100);

        if (usagePercentage >= 80) {
            suggBox.innerHTML = `⚠️ <b>SYSTEM CRITICAL WARNING:</b> RAM usage is at <b>${usagePercentage}%</b>! Close background panels to prevent application pipeline termination down-cycles.`;
        } else {
            suggBox.innerHTML = `🧠 <b>Memory Matrix Tip:</b> Type <code>mem</code> to inspect volatile execution stacks. (Current Footprint: ${usagePercentage}% loaded).`;
        }
    } 
    else if (query.startsWith('dis') || query.startsWith('part')) {
        suggBox.innerHTML = "💽 <b>Storage Utility Guide:</b> Type <code>disk</code> to examine mounts, or <code>disk-create</code> to allocate unallocated sectors into Local Disk D.";
    } 
    else if (query.startsWith('fil') || query.startsWith('ls') || query.startsWith('dir')) {
        suggBox.innerHTML = "📂 <b>VFS Directory Trees Explorer:</b> Type <code>files</code> to reveal all folder indices inside mapped mounting points.";
    } 
    else if (query.startsWith('npm') || query.startsWith('hrid')) {
        suggBox.innerHTML = "📦 <b>NPM Interface Matrix:</b> Type <code>npm install hridaya-os</code> to bind core cross-thread operating dependencies into active project builds.";
    } 
    else {
        suggBox.innerHTML = "🎯 Press <code>Enter</code> to push execution codes directly to the active Soma Kernel module registers.";
    }
}

/**
 * Updated Terminal Commands processing routing tree core
 */
/**
 * 💡 Real-time input listener updating interactive guide hints using Hridaya CLI Format
 */
function updateTerminalSuggestions(currentValue) {
    const suggBox = document.getElementById('term-suggestions');
    if (!suggBox) return;
    const query = currentValue.trim().toLowerCase();

    if (!query) {
        suggBox.innerHTML = "💡 <b>Soma Core:</b> Type a manual command rule or use <code>help</code> to inspect schema schematics...";
        return;
    }

    if (query.startsWith('crea') || query.startsWith('mk')) {
        suggBox.innerHTML = "📝 <b>VFS Provisioner:</b> Type <code>create folder [name]</code> or <code>create file [name.ext]</code>";
    } else if (query.startsWith('del') || query.startsWith('rm')) {
        suggBox.innerHTML = "🗑️ <b>Destructive Clean:</b> Type <code>delete folder [name]</code> or <code>delete file [name.ext]</code>";
    } else if (query.startsWith('ren') || query.startsWith('mv')) {
        suggBox.innerHTML = "✏️ <b>Cluster Mod:</b> Type <code>rename folder [old] to [new]</code> or <code>rename file [old.ext] to [new.ext]</code>";
    } else if (query.startsWith('read') || query.startsWith('cat')) {
        suggBox.innerHTML = "📖 <b>Buffer Reader:</b> Type <code>read file [name.txt]</code> to print text sequences.";
    } else if (query.startsWith('writ')) {
        suggBox.innerHTML = "✍️ <b>Buffer Writer:</b> Type <code>write [text] to [name.txt]</code> to commit records.";
    } else if (query.startsWith('bulk')) {
        suggBox.innerHTML = "📦 <b>Bulk Stack:</b> Type <code>bulk create</code> to provision work, study, and games segments.";
    } else if (query.startsWith('cop')) {
        suggBox.innerHTML = "📋 <b>Replication:</b> Type <code>copy file [src.txt] to [dest.txt]</code> or <code>copy folder [src] to [dest]</code>";
    } else if (query.startsWith('mov')) {
        suggBox.innerHTML = "🚚 <b>Relocation:</b> Type <code>move file [src.txt] to [folder/src.txt]</code>";
    } else if (query.startsWith('aut') || query.startsWith('arr') || query.startsWith('sor')) {
        suggBox.innerHTML = "🧹 <b>Auto-Arrange:</b> Type <code>arrange my files</code> or <code>auto sort files</code> to organize types.";
    } else if (query.startsWith('dis') || query.startsWith('part')) {
        suggBox.innerHTML = "💽 <b>Storage Controller:</b> Type <code>disk-create</code> or <code>disk-delete</code> to map sectors.";
    } else {
        suggBox.innerHTML = "🎯 Press <code>Enter</code> to push operations directly to the active Soma Kernel.";
    }
}

function handleTerminalCommand(e) {
    if (e.key !== 'Enter') return;
    
    const inputEl = e.target;
    const rawInput = inputEl.value.trim();
    const out = document.getElementById('term-out');
    
    if (!rawInput) return;

    const args = rawInput.split(' ');
    const cmd = args[0].toLowerCase();
    
    let res = `\nCommand '${cmd}' unrecognized. Type 'help' to review configuration schema guidelines.`;
    const activeDirectory = somaFileSystem[currentActiveDirectoryKey];

    

    // ==========================================
    // 📖 HELP ROUTING SYSTEM
    // ==========================================
    if (cmd === 'help') {
        res = `\n=== SOMA OS 1.3/1.4 HRIDAYA CLI OPERATOR SCHEMATICS ===
 📁 create folder [name]       -> Provision new workspace node
 📄 create file [name.ext]     -> Write an asset document string
 🗑️ delete folder [name]       -> Strip target directory entry
 🗑️ delete file [name.ext]     -> Erase targeted text track index
 ✏️ rename folder [old] to [new]-> Morph directory descriptor metadata
 ✏️ rename file [old] to [new] -> Change target document layout name
 👁️ files / show me everything -> List directory cluster elements
 📖 read file [name.txt]       -> Print volatile file sequence strings
 ✍️ write [text] to [name.txt] -> Force overwrite context values
 📦 bulk create                -> Batch allocate 'work', 'study', and 'games'
 📋 copy file/folder [S] to [D]-> Replicate structural asset clusters
 🚚 move file/folder [S] to [D]-> Reallocate paths into foreign workspaces
 🧹 arrange my files / auto sort files -> Group entries by media definitions
 💽 disk / disk-create / disk-delete  -> Drive cluster array provisioning
 🧹 clear                      -> Flush visual console stream logs`;
    } 
    // ==========================================
    // 🧹 CLEAR TERMINAL VIEWSTREAM
    // ==========================================
    else if (cmd === 'clear') { 
        out.innerText = ''; 
        inputEl.value = ''; 
        updateTerminalSuggestions('');
        return; 
    } 
    // ==========================================
    // 👁️ LIST FILES & DISCOVERY PIPELINES
    // ==========================================
    else if (cmd === 'files' || cmd === 'ls' || cmd === 'dir' || rawInput.toLowerCase() === 'show me everything') {
        res = `\n=== INDEX PATH DIRECTORY: (${activeDirectory.title}) ===`;
        if (!activeDirectory.items || activeDirectory.items.length === 0) {
            res += `\n  (Target cluster workspace is completely empty)`;
        } else {
            activeDirectory.items.forEach(item => {
                res += `\n  ${item.icon}  [${item.type.toUpperCase()}]  ${item.name} (${item.meta || 'System Resource'})`;
            });
        }
    }
    // ==========================================
    // 📁 📄 ITEM PROVISIONING DRIVERS (CREATE)
    // ==========================================
    else if (cmd === 'create' || cmd === 'mkdir') {
        const subType = args[1] ? args[1].toLowerCase() : '';
        const nameParam = args.slice(2).join(' ');

        if (!nameParam) {
            res = `\nAllocation Error: Undefined name modifier array target parameters.`;
        } else if (subType === 'folder') {
            const targetPath = `${currentActiveDirectoryKey}/${nameParam.toLowerCase().replace(/\s+/g, '-')}`;
            activeDirectory.items.push({
                icon: '📁', name: nameParam, type: 'folder', target: targetPath, meta: 'File Folder'
            });
            somaFileSystem[targetPath] = { title: nameParam, items: [] };
            commitFileSystem();
            res = `\n📁 Success: Allocated folder workspace entry '${nameParam}'.`;
        } else if (subType === 'file') {
            const finalTxtName = nameParam.includes('.') ? nameParam : `${nameParam}.txt`;
            activeDirectory.items.push({
                icon: '📝', name: finalTxtName, type: 'file', content: `Initialized via Hridaya CLI parameters on ${new Date().toLocaleDateString()}`, meta: 'Plain Text'
            });
            commitFileSystem();
            res = `\n📄 Success: Allocated file sector map entry '${finalTxtName}'.`;
        }
    }
else if (cmd === 'delete' || cmd === 'rm') {
    const isForce = args.includes('-f');
    const nameParam = args.filter(a => a !== 'delete' && a !== 'rm' && a !== '-f').join(' ');
    
    const targetIndex = activeDirectory.items.findIndex(i => i.name.toLowerCase() === nameParam.toLowerCase());

    if (targetIndex === -1) {
        res = `\nSearch Error: Target entity '${nameParam}' not found.`;
    } else {
        const removedItem = activeDirectory.items.splice(targetIndex, 1)[0];

        if (isForce) {
            res = `\n💥 PERMANENT DELETE: Scoured ${removedItem.type} '${nameParam}' from registers.`;
        } else {
            const binKey = 'recycle-bin';
            if (somaFileSystem[binKey]) {
                removedItem.originalLocation = currentActiveDirectoryKey;
                somaFileSystem[binKey].items.push(removedItem);
                res = `\n🗑️ RECYCLE BIN: Relocated '${nameParam}' to Recycle Bin.`;
            }
        }
        commitFileSystem();
    }
}
    // ==========================================
    // ✏️ METADATA MUTATION ENGINES (RENAME)
    // ==========================================
    else if (cmd === 'rename') {
        const subType = args[1] ? args[1].toLowerCase() : '';
        const remainingStr = args.slice(2).join(' ');
        const cleanParts = remainingStr.split(/\s+to\s+/i);

        if (cleanParts.length < 2) {
            res = `\nSyntax Error: Expected schema template configuration sequence 'rename [type] [old] to [new]'`;
        } else {
            const oldName = cleanParts[0].trim();
            const newName = cleanParts[1].trim();
            const item = activeDirectory.items.find(i => i.name.toLowerCase() === oldName.toLowerCase());

            if (!item) {
                res = `\nSearch Error: File/Folder resource entry tracking token '${oldName}' is missing.`;
            } else {
                item.name = newName;
                if (subType === 'folder' && somaFileSystem[item.target]) {
                    somaFileSystem[item.target].title = newName;
                }
                commitFileSystem();
                res = `\n✏️ Success: Remapped configuration descriptor key '${oldName}' into context record values '${newName}'.`;
            }
        }
    }
    // ==========================================
    // 📖 STREAM CONTENT ACCESSORS (READ FILE)
    // ==========================================
    else if (cmd === 'read') {
        const nameParam = args[1] === 'file' ? args.slice(2).join(' ') : args.slice(1).join(' ');
        const item = activeDirectory.items.find(i => i.name.toLowerCase() === nameParam.toLowerCase() && i.type === 'file');

        if (!item) {
            res = `\nRead Error: Target document context stack tracking map reference '${nameParam}' missing or unreadable.`;
        } else {
            res = `\n=== READ TRANSLATION BUFFER OUTPUT [${item.name}] ===\n${item.content || '(File has no internal buffer tracks)'}`;
        }
    }
    // ==========================================
    // ✍️ MATRIX CONTENT WRITERS (WRITE TO FILE)
    // ==========================================
    else if (cmd === 'write') {
        const rawStr = args.slice(1).join(' ');
        const matchPattern = rawStr.match(/(.*)\s+to\s+(.*)/i);

        if (!matchPattern) {
            res = `\nSyntax Error: Correct usage parameters state: 'write [Text Strings] to [TargetFile.txt]'`;
        } else {
            const textContent = matchPattern[1].trim();
            const filename = matchPattern[2].trim();
            const item = activeDirectory.items.find(i => i.name.toLowerCase() === filename.toLowerCase() && i.type === 'file');

            if (!item) {
                res = `\nBuffer Write Failure: Mapped index token targets match definitions missing for file name '${filename}'.`;
            } else {
                item.content = textContent;
                commitFileSystem();
                res = `\n✍️ Success: Flushed update string contents directly onto target disk space indices allocation blocks.`;
            }
        }
    }
    // ==========================================
    // 📦 MASSIVE PIPELINE OPERATIONS (BULK CREATE)
    // ==========================================
    else if (cmd === 'bulk' && args[1]?.toLowerCase() === 'create') {
        const batchAllocations = ['work', 'study', 'games'];
        batchAllocations.forEach(name => {
            if (!activeDirectory.items.some(i => i.name.toLowerCase() === name)) {
                const newPath = `${currentActiveDirectoryKey}/${name}`;
                activeDirectory.items.push({ icon: '📁', name: name, type: 'folder', target: newPath, meta: 'Bulk Generated Folder' });
                somaFileSystem[newPath] = { title: name, items: [] };
            }
        });
        commitFileSystem();
        res = `\n📦 Bulk Success: Bulk provisioned clusters ['work', 'study', 'games'] safely within active space pathways.`;
    }
    // ==========================================
    // 📋 CLUSTER REPLICATION SYSTEMS (COPY)
    // ==========================================
    else if (cmd === 'copy') {
        const type = args[1]?.toLowerCase();
        const rem = args.slice(2).join(' ').split(/\s+to\s+/i);
        
        if (rem.length < 2) {
            res = `\nSyntax Error: Parameters format template error. Specify: 'copy [file/folder] [src] to [dest]'`;
        } else {
            const src = rem[0].trim();
            const dest = rem[1].trim();
            const sourceItem = activeDirectory.items.find(i => i.name.toLowerCase() === src.toLowerCase());

            if (!sourceItem) {
                res = `\nReplication Failure: Source identifier '${src}' not resolved.`;
            } else {
                // Perform copy clone parsing operations natively
                const duplicateItem = JSON.parse(JSON.stringify(sourceItem));
                duplicateItem.name = dest;
                if (type === 'folder') {
                    duplicateItem.target = `${currentActiveDirectoryKey}/${dest.toLowerCase().replace(/\s+/g, '-')}`;
                    somaFileSystem[duplicateItem.target] = { title: dest, items: [] };
                }
                activeDirectory.items.push(duplicateItem);
                commitFileSystem();
                res = `\n📋 Copy Success: Replicated resource data into destination descriptor frame '${dest}'.`;
            }
        }
    }
    // ==========================================
    // 🚚 VECTOR RELOCATION SYSTEMS (MOVE)
    // ==========================================
    else if (cmd === 'move') {
        const type = args[1]?.toLowerCase();
        const rem = args.slice(2).join(' ').split(/\s+to\s+/i);

        if (rem.length < 2) {
            res = `\nSyntax Error: Expected parameters mapping format structural query: 'move [file/folder] [src] to [destFolder]'`;
        } else {
            const srcName = rem[0].trim();
            const destFolder = rem[1].trim();
            
            const srcIndex = activeDirectory.items.findIndex(i => i.name.toLowerCase() === srcName.toLowerCase());
            // Lookup matching target folder structural objects in storage keys
            const targetDirKey = Object.keys(somaFileSystem).find(k => somaFileSystem[k].title.toLowerCase() === destFolder.toLowerCase());

            if (srcIndex === -1 || !targetDirKey) {
                res = `\nTransport Error: Handshake structural match failed. Verify file components exist before operation execution.`;
            } else {
                const pulledItem = activeDirectory.items.splice(srcIndex, 1)[0];
                somaFileSystem[targetDirKey].items.push(pulledItem);
                commitFileSystem();
                res = `\n🚚 Move Success: Relocated element data frame references successfully over to directory tree parameter path [${destFolder}].`;
            }
        }
    }
    // ==========================================
    // 🧹 AUTO SORT CLASSIFIER MATRIX (ARRANGE)
    // ==========================================
    else if (cmd === 'arrange' || cmd === 'auto' || cmd === 'sort') {
        if (rawInput.toLowerCase().includes('arrange') || rawInput.toLowerCase().includes('sort')) {
            activeDirectory.items.sort((a, b) => {
                if (a.type === b.type) return a.name.localeCompare(b.name);
                return a.type === 'folder' ? -1 : 1; // Bubble directory sets to top index rows always
            });
            commitFileSystem();
            res = `\n🧹 Auto Sort Matrix Complete: Structured content trees mapped optimally inside memory blocks.`;
        }
    }
    // ==========================================
    // 💽 SYSTEM MEMORY VOLATILE HARDWARE METRICS
    // ==========================================
    else if (cmd === 'mem') {
        let openWindowsCount = document.querySelectorAll('.window:not(.hidden)').length;
        let dynamicAppUsage = openWindowsCount * 512; 
        let currentFree = 16384 - (4112 + dynamicAppUsage);
        let percentage = Math.round(((16384 - currentFree) / 16384) * 100);

        res = `\n=== VOLATILE MEMORY REGISTERS ENGINE ===
 Allocation Profile   : 16384 MB Virtual RAM
 Core OS Framework    : 4112 MB Reserved Heap Space
 Active App Overheads : ${dynamicAppUsage} MB Layered Allocations
 Current Free Sector  : ${currentFree} MB Free space registers remaining
 Execution State      : ${percentage}% Loaded.`;
    }
    // ==========================================
    // 💽 PARTITION DRIVE CONTROLLERS (DISK MANAGEMENT)
    // ==========================================
    else if (cmd === 'disk') {
        res = `\n=== VIRTUAL DISK ARRANGEMENT CONTROLLER ===
 [Volume C:] Label: SomaSystem  | 42GB / 100GB Allocation Clusters Used`;
        if (somaFileSystem['computer/disk-d']) {
            res += `\n [Volume D:] Label: Local Disk D | 0GB / 150GB Allocation Clusters Used`;
        } else {
            res += `\n [Unallocated Space Register] Found 150GB raw block clusters available for allocation.`;
        }
    } 
    else if (cmd === 'disk-create') {
        if (somaFileSystem['computer/disk-d']) {
            res = `\nDisk Allocation Aborted: Partition configuration volume tracker block [Volume D:] already mounted.`;
        } else {
            somaFileSystem['computer/disk-d'] = { title: 'Local Disk D', items: [] };
            // Append mount link tracking directly onto the local root Computer node structure
            if (somaFileSystem['computer']) {
                somaFileSystem['computer'].items.push({
                    icon: '💽', name: 'Local Disk D:', type: 'folder', target: 'computer/disk-d', meta: 'User Allocated Storage Volume Partition Space'
                });
            }
            commitFileSystem();
            res = `\n💽 Success: Partition block allocated! mapped raw cluster blocks safely to volume root mount path 'Local Disk D:'.`;
        }
    } 
    else if (cmd === 'disk-delete') {
        if (!somaFileSystem['computer/disk-d']) {
            res = `\nPartition Error: No secondary storage tracks discovered matching volume structure keys.`;
        } else {
            delete somaFileSystem['computer/disk-d'];
            if (somaFileSystem['computer']) {
                somaFileSystem['computer'].items = somaFileSystem['computer'].items.filter(i => i.target !== 'computer/disk-d');
            }
            commitFileSystem();
            res = `\n💥 Partition Wiped: Scoured Volume D sectors! Reverted target data tracks into unallocated RAW layout spaces.`;
        }
    }

     if (typeof openWindow === 'function') {
        openWindow(currentActiveDirectoryKey);
    }

    const line = document.createElement('div');
    line.innerHTML = `<span style="color:#ffb3c6">soma ~ $</span> ${rawInput}\n${res.replace(/\n/g, '<br>')}`;
    out.appendChild(line);

    inputEl.value = '';
    updateTerminalSuggestions('');
    
    // Instantly force GUI visual re-renders to sync changes seamlessly across window layers
   

    requestAnimationFrame(() => {
        out.scrollTop = out.scrollHeight;
    });
}

function renderFileItem(item) {
    const isBin = currentActiveDirectoryKey === 'recycle-bin';
    
    // Create the item element
    const el = document.createElement('div');
    el.className = 'file-item';
    
    // 🟢 CRITICAL: Only allow opening if NOT in the bin
    if (!isBin) {
        el.onclick = () => openFile(item); 
    } else {
        el.style.cursor = 'default'; // Visual hint that it's not "openable"
    }
    
    el.innerHTML = `<span>${item.icon} ${item.name}</span>`;
    return el;
}

const savedTheme = localStorage.getItem('soma-theme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
} else {
    document.body.classList.remove('dark-theme');
}

// 🌙 RUNTIME CORE UTILITY SYSTEMS
function toggleStartMenu() {
    document.getElementById('start-menu').classList.toggle('hidden');
}

document.addEventListener('click', (e) => {
    const startMenu = document.getElementById('start-menu');
    const startBtn = document.querySelector('.start-menu-btn');
    if (startMenu && !startMenu.classList.contains('hidden') && !startMenu.contains(e.target) && !startBtn.contains(e.target)) {
        startMenu.classList.add('hidden');
    }
});

function lockSystemAuth() {
    toggleStartMenu();
    const authLayer = document.getElementById('system-auth-layer');
    const lockScreen = document.getElementById('lock-screen');
    const loginScreen = document.getElementById('login-screen');
    
    
    authLayer.classList.remove('hidden-auth');
    authLayer.style.opacity = '1';
    authLayer.style.transform = 'scale(1)';
    
    lockScreen.classList.remove('screen-hidden');
    lockScreen.style.transform = 'translateY(0)';
    lockScreen.style.opacity = '1';
    
    loginScreen.classList.add('screen-hidden');
}

function toggleTheme() {
    // Toggle the class on the body
    const isDark = document.body.classList.toggle('dark-theme');
    
    // Save the current state to localStorage based on the toggle result
    if (isDark) {
        localStorage.setItem('soma-theme', 'dark');
    } else {
        localStorage.setItem('soma-theme', 'light');
    }
}
// ==========================================
// 🎵 AUDIO STUDIO ENGINE (INDEXEDDB + RECORDER)
// ==========================================
let musicTracksData = [];
let currentMusicIndex = 0;
let isMusicPlaying = false;
const globalAudioPlayerElement = new Audio();
globalAudioPlayerElement.volume = 0.9;

let audioMediaRecorder = null;
let audioRecChunks = [];
let audioRecInterval = null;
let audioRecSeconds = 0;

function setMusicVolume(val) {
    globalAudioPlayerElement.volume = parseFloat(val);
}

function toggleMusicPlayback() {
    const playBtn = document.getElementById('music-play-trigger');
    const vinyl = document.getElementById('music-vinyl');
    const eq = document.getElementById('audio-eq-bars');

    if (musicTracksData.length === 0) {
        somaAlert('No Recordings Yet', 'Press Record to capture your first audio clip.', '🎙️');
        return;
    }

    if (!globalAudioPlayerElement.src && musicTracksData[currentMusicIndex]) {
        globalAudioPlayerElement.src = musicTracksData[currentMusicIndex].url;
        const nameEl = document.getElementById('music-track-name');
        const subEl = document.getElementById('music-track-subtitle');
        if (nameEl) nameEl.innerText = musicTracksData[currentMusicIndex].title;
        if (subEl) subEl.innerText = 'Stored in IndexedDB';
        if (vinyl) vinyl.innerText = musicTracksData[currentMusicIndex].icon;
    }

    if (!isMusicPlaying) {
        globalAudioPlayerElement.play()
            .then(() => {
                isMusicPlaying = true;
                if (playBtn) playBtn.innerText = "⏸";
                if (vinyl) vinyl.classList.add('vinyl-spin-animation');
                if (eq) eq.classList.add('playing');
                renderMusicPlaylist();
                startMusicTimelineTracker();
            })
            .catch(error => console.log("Audio playback warning:", error));
    } else {
        globalAudioPlayerElement.pause();
        isMusicPlaying = false;
        if (playBtn) playBtn.innerText = "▶";
        if (vinyl) vinyl.classList.remove('vinyl-spin-animation');
        if (eq) eq.classList.remove('playing');
        renderMusicPlaylist();
    }
}

async function toggleAudioRecording() {
    const recBtn = document.getElementById('audio-record-btn');
    const recTimer = document.getElementById('audio-rec-timer');

    if (audioMediaRecorder && audioMediaRecorder.state === 'recording') {
        audioMediaRecorder.stop();
        clearInterval(audioRecInterval);
        if (recBtn) recBtn.innerText = '🎙️ Record';
        if (recTimer) recTimer.style.display = 'none';
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioRecChunks = [];
        audioMediaRecorder = new MediaRecorder(stream);

        audioMediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) audioRecChunks.push(e.data);
        };

        audioMediaRecorder.onstop = async () => {
            stream.getTracks().forEach(t => t.stop());
            const blob = new Blob(audioRecChunks, { type: 'audio/webm' });
            const fileName = `Voice_Memo_${Date.now().toString().slice(-5)}.webm`;
            const rec = {
                id: `aud_${Date.now()}`,
                name: fileName,
                type: 'audio',
                icon: '🎙️',
                meta: 'Recorded Audio',
                blob,
                createdAt: Date.now()
            };
            await idbSaveMedia(rec);
            const url = getMediaObjectUrl(rec);
            musicTracksData.unshift({ idbId: rec.id, title: fileName, icon: '🎙️', url });
            if (somaFileSystem['my-space/music']) {
                somaFileSystem['my-space/music'].items.unshift({
                    idbId: rec.id,
                    icon: '🎙️',
                    name: fileName,
                    type: 'audio',
                    content: url,
                    meta: 'Recorded Audio'
                });
                commitFileSystem();
            }
            selectMusicTrack(0);
        };

        audioMediaRecorder.start();
        audioRecSeconds = 0;
        if (recBtn) recBtn.innerText = '⏹ Stop';
        if (recTimer) {
            recTimer.style.display = 'inline';
            recTimer.innerText = '● 00:00';
        }
        audioRecInterval = setInterval(() => {
            audioRecSeconds++;
            if (recTimer) recTimer.innerText = `● ${formatMusicTime(audioRecSeconds)}`;
        }, 1000);
    } catch (err) {
        somaAlert('Microphone Unavailable', 'Please allow microphone access in your browser to record audio.', '🎙️');
    }
}

async function deleteCurrentAudioTrack() {
    if (!musicTracksData.length) return;
    const track = musicTracksData[currentMusicIndex];
    globalAudioPlayerElement.pause();
    globalAudioPlayerElement.removeAttribute('src');
    isMusicPlaying = false;
    const eq = document.getElementById('audio-eq-bars');
    const vinyl = document.getElementById('music-vinyl');
    const playBtn = document.getElementById('music-play-trigger');
    if (eq) eq.classList.remove('playing');
    if (vinyl) vinyl.classList.remove('vinyl-spin-animation');
    if (playBtn) playBtn.innerText = '▶';

    if (track.idbId) await idbDeleteMedia(track.idbId);
    musicTracksData.splice(currentMusicIndex, 1);
    if (somaFileSystem['my-space/music']?.items) {
        somaFileSystem['my-space/music'].items = somaFileSystem['my-space/music'].items.filter(
            i => i.idbId !== track.idbId && i.name !== track.title
        );
        commitFileSystem();
    }
    currentMusicIndex = 0;
    renderMusicPlaylist();
}

function changeMusicTrack(dir) {
    const musicSlider = document.getElementById('music-progress-slider');
    const timeCurrent = document.getElementById('music-time-current');
    const timeDuration = document.getElementById('music-time-duration');

    if (musicSlider) musicSlider.value = 0;
    if (timeCurrent) timeCurrent.innerText = "00:00";
    if (timeDuration) timeDuration.innerText = "00:00";

    currentMusicIndex += dir;
    if (currentMusicIndex >= musicTracksData.length) currentMusicIndex = 0;
    if (currentMusicIndex < 0) currentMusicIndex = musicTracksData.length - 1;

    globalAudioPlayerElement.src = musicTracksData[currentMusicIndex].url;

    const trackNameEl = document.getElementById('music-track-name');
    const vinylEl = document.getElementById('music-vinyl');
    if (trackNameEl) trackNameEl.innerText = musicTracksData[currentMusicIndex].title;
    if (vinylEl) vinylEl.innerText = musicTracksData[currentMusicIndex].icon;

    isMusicPlaying = false;
    renderMusicPlaylist();
    toggleMusicPlayback();
}

function renderMusicPlaylist() {
    const listEl = document.getElementById('soma-music-playlist');
    if (!listEl) return;

    if (musicTracksData.length === 0) {
        listEl.innerHTML = `<div style="text-align:center;padding:14px;font-size:0.78rem;color:var(--text-muted);">No audio clips yet. Press Record above to create one.</div>`;
        const nameEl = document.getElementById('music-track-name');
        const subEl = document.getElementById('music-track-subtitle');
        if (nameEl) nameEl.innerText = 'No Audio Selected';
        if (subEl) subEl.innerText = 'Add or record audio to play';
        return;
    }

    listEl.innerHTML = musicTracksData.map((track, idx) => `
        <div class="soma-music-track-row ${idx === currentMusicIndex ? 'active-track' : ''}" onclick="selectMusicTrack(${idx})">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${track.icon} ${track.title}</span>
            <span style="font-size:0.7rem;opacity:0.8;">${idx === currentMusicIndex && isMusicPlaying ? 'Playing' : '▶'}</span>
        </div>
    `).join('');
}

function selectMusicTrack(idx) {
    if (idx < 0 || idx >= musicTracksData.length) return;
    currentMusicIndex = idx;
    globalAudioPlayerElement.src = musicTracksData[idx].url;
    const trackNameEl = document.getElementById('music-track-name');
    const vinylEl = document.getElementById('music-vinyl');
    if (trackNameEl) trackNameEl.innerText = musicTracksData[idx].title;
    if (vinylEl) vinylEl.innerText = musicTracksData[idx].icon;
    isMusicPlaying = false;
    renderMusicPlaylist();
    toggleMusicPlayback();
}

function playCustomAudioFile(title, srcUrl) {
    const existingIdx = musicTracksData.findIndex(t => t.url === srcUrl || t.title === title);
    if (existingIdx !== -1) {
        selectMusicTrack(existingIdx);
        return;
    }
    musicTracksData.unshift({ title: title, icon: '🎵', url: srcUrl });
    selectMusicTrack(0);
}


/**
 * 📈 LIVE TIMELINE SYNC FOR THE MUSIC PROGRESS SLIDER & SPLIT TIMERS
 */
function startMusicTimelineTracker() {
    const musicSlider = document.getElementById('music-progress-slider');
    const timeCurrent = document.getElementById('music-time-current');
    const timeDuration = document.getElementById('music-time-duration');

    globalAudioPlayerElement.ontimeupdate = () => {
        if (!globalAudioPlayerElement.duration) return;
        
        // 1. Calculate and update slider track position handle
        const percentage = (globalAudioPlayerElement.currentTime / globalAudioPlayerElement.duration) * 100;
        if (musicSlider) musicSlider.value = percentage;

        // 2. Break down and update independent timestamps
        if (timeCurrent) timeCurrent.innerText = formatMusicTime(globalAudioPlayerElement.currentTime);
        if (timeDuration) timeDuration.innerText = formatMusicTime(globalAudioPlayerElement.duration);
    };

    globalAudioPlayerElement.onended = () => {
        changeMusicTrack(1);
    };
}

function musicSliderUserSeek(sliderValue) {
    if (!globalAudioPlayerElement || !globalAudioPlayerElement.duration) return;

    // Convert slider position percentage cleanly back into seconds
    const targetSeconds = (sliderValue / 100) * globalAudioPlayerElement.duration;
    globalAudioPlayerElement.currentTime = targetSeconds;
}

function formatMusicTime(seconds) {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
/**
 * Call this when an audio track file item is clicked inside your File Explorer windows
 */
function launchMusicTrackFromExplorer(trackTitle) {
    // Check if the file clicked matches one of our 4 tracks
    const targetIdx = musicTracksData.findIndex(t => t.title.toLowerCase().includes(trackTitle.toLowerCase()) || trackTitle.toLowerCase().includes(t.title.toLowerCase()));
    
    if (targetIdx !== -1) {
        currentMusicIndex = targetIdx;
    }
    
    // Open the music player app layout container frame
    openApp('app-music'); 
    
    // Force a fresh reload of the track file stream and start playing!
    isMusicPlaying = false;
    if (globalAudioPlayerElement.src !== musicTracksData[currentMusicIndex].url) {
        globalAudioPlayerElement.src = musicTracksData[currentMusicIndex].url;
    }
    toggleMusicPlayback();
}
/* ===================================================
   🎬 SOMA CINEMA RECENTS & ON-CLICK PLAYER
   =================================================== */
function getSomaVideoList() {
    if (typeof somaFileSystem === 'undefined' || !somaFileSystem['my-space/videos']?.items) return [];
    return somaFileSystem['my-space/videos'].items
        .filter(i => i.type === 'video' && i.content)
        .map(i => ({
            idbId: i.idbId || null,
            name: i.name,
            sizeLabel: i.meta || 'Local Video',
            url: i.content
        }));
}

function renderSomaVideoRecents() {
    const grid = document.getElementById('soma-video-recents-grid');
    if (!grid) return;

    const videos = getSomaVideoList();
    if (videos.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:42px 20px;color:var(--text-muted);font-size:0.88rem;">🎬 No videos yet. Record one using <b>Camera</b> in Video mode!</div>`;
        return;
    }

    grid.innerHTML = videos.map(v => {
        const encUrl = encodeURIComponent(v.url);
        const encName = encodeURIComponent(v.name);
        return `
            <div class="soma-video-card" onclick="playSomaRecentVideo('${encUrl}', '${encName}')">
                <div class="soma-video-thumb">
                    <video src="${v.url}#t=0.2" muted preload="metadata" playsinline></video>
                    <div class="soma-video-play-circle">▶</div>
                </div>
                <div class="soma-video-card-name">${v.name}</div>
                <div class="soma-video-card-meta">${v.sizeLabel}</div>
            </div>
        `;
    }).join('');
}

function playSomaRecentVideo(encodedUrl, encodedName) {
    const url = decodeURIComponent(encodedUrl);
    const name = decodeURIComponent(encodedName);

    const recentsView = document.getElementById('soma-video-recents-view');
    const playerView = document.getElementById('soma-video-player-view');
    const videoEl = document.getElementById('video-player-render-target');
    const titleEl = document.getElementById('soma-video-playing-name');
    const headerEl = document.getElementById('video-header-title');
    const playIcon = document.getElementById('video-play-icon');

    if (recentsView) recentsView.style.display = 'none';
    if (playerView) playerView.style.display = 'flex';
    if (titleEl) titleEl.innerText = name;
    if (headerEl) headerEl.innerText = `Soma Cinema · ${name}`;

    if (videoEl) {
        videoEl.src = url;
        videoEl.style.display = 'block';
        if (typeof attachVideoProgressTracker === 'function') {
            attachVideoProgressTracker(videoEl);
        }
        videoEl.play().then(() => {
            isVideoPlaying = true;
            if (playIcon) playIcon.className = 'fas fa-pause';
        }).catch(() => {
            isVideoPlaying = false;
            if (playIcon) playIcon.className = 'fas fa-play';
        });
    }
    if (typeof playSound === 'function') playSound('click');
}

function backToVideoRecents() {
    const recentsView = document.getElementById('soma-video-recents-view');
    const playerView = document.getElementById('soma-video-player-view');
    const videoEl = document.getElementById('video-player-render-target');
    const headerEl = document.getElementById('video-header-title');
    const playIcon = document.getElementById('video-play-icon');

    if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
        videoEl.style.display = 'none';
    }
    isVideoPlaying = false;
    if (playIcon) playIcon.className = 'fas fa-play';
    if (headerEl) headerEl.innerText = 'Soma Cinema';

    if (playerView) playerView.style.display = 'none';
    if (recentsView) recentsView.style.display = 'block';
    renderSomaVideoRecents();
    if (typeof playSound === 'function') playSound('click');
}

let isVideoPlaying = false;



function toggleSomaVideoMute() {
    const video = document.getElementById('video-player-render-target');
    const icon = document.getElementById('video-mute-icon');
    if (!video) return;
    video.muted = !video.muted;
    if (icon) icon.className = video.muted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
}

document.addEventListener('DOMContentLoaded', () => {
    renderSomaVideoRecents();
});

function toggleVideoPlayback() {
    const videoEl = document.getElementById('video-player-render-target');
    const playIcon = document.getElementById('video-play-icon');

    if (!videoEl) return;

    if (!videoEl.src) {
        const list = getSomaVideoList();
        if (list.length > 0) {
            videoEl.src = list[0].url;
            videoEl.style.display = 'block';
            attachVideoProgressTracker(videoEl);
        } else {
            return;
        }
    }

    if (videoEl.paused) {
        videoEl.play()
            .then(() => {
                isVideoPlaying = true;
                if (playIcon) playIcon.className = "fas fa-pause";
                videoEl.style.display = 'block';
            })
            .catch(err => console.log("Video playback warning:", err));
    } else {
        videoEl.pause();
        isVideoPlaying = false;
        if (playIcon) playIcon.className = "fas fa-play";
    }
}

function resetVideoPlayer() {
    const slider = document.getElementById('video-progress-slider');
    const timeCurrent = document.getElementById('video-time-current');
    const timeDuration = document.getElementById('video-time-duration');
    if (slider) slider.value = 0;
    if (timeCurrent) timeCurrent.innerText = "00:00";

    const videoEl = document.getElementById('video-player-render-target');
    if (!videoEl) return;

    videoEl.pause();
    videoEl.currentTime = 0;
    isVideoPlaying = false;
    if (timeDuration && videoEl.duration) timeDuration.innerText = formatTimeSeconds(videoEl.duration);
    const playIcon = document.getElementById('video-play-icon');
    if (playIcon) playIcon.className = "fas fa-play";
}

/**
 * ⚡ REAL TIME TIMELINE TRACKER FOR VIDEO LAYOUT
 */
function attachVideoProgressTracker(videoEl) {
    const slider = document.getElementById('video-progress-slider');
    const timeCurrent = document.getElementById('video-time-current');
    const timeDuration = document.getElementById('video-time-duration');

    videoEl.ontimeupdate = () => {
        if (!videoEl.duration) return;
        
        // 1. Calculate live mathematical percentage completed for slider knob position
        const pct = (videoEl.currentTime / videoEl.duration) * 100;
        if (slider) slider.value = pct;

        // 2. Format running time numbers (MM:SS) into independent containers
        if (timeCurrent) timeCurrent.innerText = formatTimeSeconds(videoEl.currentTime);
        if (timeDuration) timeDuration.innerText = formatTimeSeconds(videoEl.duration);
    };

    videoEl.onended = () => {
        resetVideoPlayer();
    };
}

function videoSliderUserSeek(sliderValue) {
    const videoEl = document.getElementById('video-player-render-target');
    if (!videoEl || !videoEl.duration) return;

    // Convert percentage slider value directly back into track seconds
    const targetSeconds = (sliderValue / 100) * videoEl.duration;
    videoEl.currentTime = targetSeconds;
}


function formatTimeSeconds(seconds) {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// ==========================================
// 🕹️ RETRO SNAKE ARCADE GAME ENGINE V1.3 (DOPAMINE UPDATE)
// ==========================================
let snakeCanvas, snakeCtx;
let snakeGameTimer = null;
let snakeGridSize = 15;
let snakeBody = [];
let snakeDirection = { x: 0, y: 0 };
let snakeTargetFood = { x: 0, y: 0 };
let snakeCurrentScore = 0;
let isSnakeGameActive = false;

// New Dopamine Engine Variables
let snakeBaseSpeed = 130;        // Start speed (ms per tick)
let snakeCurrentSpeed = 130;     // Active tracking speed
let foodEatenCount = 0;          // Tracks combos for speed steps
let specialFood = null;          // Holds coordinates for Golden Food
let specialFoodTimer = 0;        // Countdown lifetime ticks for critical items
let screenShakeTicks = 0;        // Screen rumble offset frame ticker

// Load Highscore immediately on system startup
let snakeHighScore = parseInt(localStorage.getItem('soma-snake-highscore')) || 0;

function updateHighScoreDisplay() {
    document.getElementById('snake-highscore').innerText = snakeHighScore;
}

// Run this during window boot configuration to display saved scores
setTimeout(updateHighScoreDisplay, 100);

function initializeSnakeGame() {
    snakeCanvas = document.getElementById('snakeCanvas');
    snakeCtx = snakeCanvas.getContext('2d');
    
    // Reset core states
    clearInterval(snakeGameTimer);
    snakeBody = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
    snakeDirection = { x: 0, y: -1 }; 
    snakeCurrentScore = 0;
    foodEatenCount = 0;
    snakeCurrentSpeed = snakeBaseSpeed;
    specialFood = null;
    specialFoodTimer = 0;
    screenShakeTicks = 0;
    
    document.getElementById('snake-score').innerText = snakeCurrentScore;
    updateHighScoreDisplay();
    isSnakeGameActive = true;
    
    spawnSnakeFood();
    
    document.removeEventListener('keydown', captureSnakeKeyControls);
    document.addEventListener('keydown', captureSnakeKeyControls);
    
    document.getElementById('snake-start-btn').innerText = "🔄 Reboot Simulation";
    
    // Start standard engine loop
    runNextEngineTick();
}

function runNextEngineTick() {
    if (!isSnakeGameActive) return;
    clearInterval(snakeGameTimer);
    snakeGameTimer = setTimeout(() => {
        processSnakeEngineTick();
        runNextEngineTick();
    }, snakeCurrentSpeed);
}

function captureSnakeKeyControls(e) {
    if (!isSnakeGameActive) return;
    switch(e.key) {
        case 'ArrowUp':    if (snakeDirection.y === 0) snakeDirection = { x: 0, y: -1 };  e.preventDefault(); break;
        case 'ArrowDown':  if (snakeDirection.y === 0) snakeDirection = { x: 0, y: 1 };   e.preventDefault(); break;
        case 'ArrowLeft':  if (snakeDirection.x === 0) snakeDirection = { x: -1, y: 0 };  e.preventDefault(); break;
        case 'ArrowRight': if (snakeDirection.x === 0) snakeDirection = { x: 1, y: 0 };   e.preventDefault(); break;
    }
}

function spawnSnakeFood() {
    const cellsInRow = snakeCanvas.width / snakeGridSize;
    snakeTargetFood = {
        x: Math.floor(Math.random() * cellsInRow),
        y: Math.floor(Math.random() * cellsInRow)
    };
    
    // Safety check against spawning inside snake body
    for (let segment of snakeBody) {
        if (segment.x === snakeTargetFood.x && segment.y === snakeTargetFood.y) {
            spawnSnakeFood();
            return;
        }
    }

    // Dopamine Rule: 25% chance to trigger a Golden Critical Item drop
    if (Math.random() < 0.25 && !specialFood) {
        triggerGoldenDrop(cellsInRow);
    }
}

function triggerGoldenDrop(maxCells) {
    specialFood = {
        x: Math.floor(Math.random() * maxCells),
        y: Math.floor(Math.random() * maxCells)
    };
    specialFoodTimer = 40; // Spawns with 40 frame ticks to catch it
}

function processSnakeEngineTick() {
    const newHead = { x: snakeBody[0].x + snakeDirection.x, y: snakeBody[0].y + snakeDirection.y };
    const maxIndex = snakeCanvas.width / snakeGridSize;
    
    // Check boundaries & self-collision
    if (newHead.x < 0 || newHead.x >= maxIndex || newHead.y < 0 || newHead.y >= maxIndex) {
        triggerSnakeGameOver(); return;
    }
    for (let cell of snakeBody) {
        if (newHead.x === cell.x && newHead.y === cell.y) {
            triggerSnakeGameOver(); return;
        }
    }
    
    snakeBody.unshift(newHead);
    let scoreGained = 0;

    // Check Special Golden Food collision
    if (specialFood && newHead.x === specialFood.x && newHead.y === specialFood.y) {
        scoreGained = 50; // Big point payout!
        specialFood = null;
        screenShakeTicks = 10; // Intense screen shake
    } 
    // Check normal food collision
    else if (newHead.x === snakeTargetFood.x && newHead.y === snakeTargetFood.y) {
        scoreGained = 10;
        foodEatenCount++;
        screenShakeTicks = 4; // Mini pop bounce shake
        spawnSnakeFood();

        // Speed ramp logic: Make it harder every 3 points
        if (foodEatenCount % 3 === 0 && snakeCurrentSpeed > 50) {
            snakeCurrentSpeed -= 12; 
        }
    } else {
        snakeBody.pop();
    }

    if (scoreGained > 0) {
        snakeCurrentScore += scoreGained;
        document.getElementById('snake-score').innerText = snakeCurrentScore;
        
        if (snakeCurrentScore > snakeHighScore) {
            snakeHighScore = snakeCurrentScore;
            localStorage.setItem('soma-snake-highscore', snakeHighScore);
            updateHighScoreDisplay();
        }
    }

    // Tick down special item expiration timers
    if (specialFood) {
        specialFoodTimer--;
        if (specialFoodTimer <= 0) specialFood = null;
    }

    renderCanvasGraphics();
}

function renderCanvasGraphics() {
    snakeCtx.save();
    
    // Apply screen rumble offsets if active
    if (screenShakeTicks > 0) {
        let dx = (Math.random() - 0.5) * 4;
        let dy = (Math.random() - 0.5) * 4;
        snakeCtx.translate(dx, dy);
        screenShakeTicks--;
    }

    snakeCtx.clearRect(0, 0, snakeCanvas.width, snakeCanvas.height);
    
    // Draw Base Grid Background lines for clean retro visual structure
    snakeCtx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    for(let i=0; i<snakeCanvas.width; i+=snakeGridSize) {
        snakeCtx.beginPath(); snakeCtx.moveTo(i, 0); snakeCtx.lineTo(i, snakeCanvas.height); snakeCtx.stroke();
        snakeCtx.beginPath(); snakeCtx.moveTo(0, i); snakeCtx.lineTo(snakeCanvas.width, i); snakeCtx.stroke();
    }

    // Draw Special Golden Critical Target
    if (specialFood) {
        let pulseFactor = Math.abs(Math.sin(Date.now() / 100)) * 4;
        snakeCtx.fillStyle = '#f1c40f';
        snakeCtx.shadowColor = '#f1c40f';
        snakeCtx.shadowBlur = 12;
        snakeCtx.beginPath();
        let r = (snakeGridSize / 2) + (pulseFactor / 2);
        snakeCtx.arc(specialFood.x * snakeGridSize + (snakeGridSize/2), specialFood.y * snakeGridSize + (snakeGridSize/2), Math.max(2, r - 1), 0, Math.PI * 2);
        snakeCtx.fill();
        snakeCtx.shadowBlur = 0; // Clear blur layer
    }
    
    // Draw Normal Apple Core
    snakeCtx.fillStyle = '#ff7675';
    snakeCtx.beginPath();
    let radius = snakeGridSize / 2;
    snakeCtx.arc(snakeTargetFood.x * snakeGridSize + radius, snakeTargetFood.y * snakeGridSize + radius, radius - 1, 0, Math.PI * 2);
    snakeCtx.fill();
    
    // Draw Neon Matrix Snake
    snakeBody.forEach((cell, idx) => {
        if (idx === 0) {
            snakeCtx.fillStyle = '#00cec9'; // Head glow
            snakeCtx.shadowColor = '#00cec9';
            snakeCtx.shadowBlur = 6;
        } else {
            snakeCtx.fillStyle = '#00b894'; // Tail segment
            snakeCtx.shadowBlur = 0;
        }
        snakeCtx.fillRect(cell.x * snakeGridSize + 1, cell.y * snakeGridSize + 1, snakeGridSize - 2, snakeGridSize - 2);
    });
    
    snakeCtx.restore();
}

function triggerSnakeGameOver() {
    clearInterval(snakeGameTimer);
    isSnakeGameActive = false;
    document.removeEventListener('keydown', captureSnakeKeyControls);
    
    snakeCtx.fillStyle = 'rgba(10, 10, 14, 0.85)';
    snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
    
    snakeCtx.shadowColor = '#ff7675';
    snakeCtx.shadowBlur = 15;
    snakeCtx.fillStyle = '#ff7675';
    snakeCtx.font = 'bold 18px Courier New';
    snakeCtx.textAlign = 'center';
    snakeCtx.fillText('CORE SYSTEM CRASH', snakeCanvas.width / 2, snakeCanvas.height / 2 - 10);
    
    snakeCtx.shadowBlur = 0;
    snakeCtx.fillStyle = '#ffffff';
    snakeCtx.font = '11px Courier New';
    snakeCtx.fillText(`Final Score Matrix: ${snakeCurrentScore}`, snakeCanvas.width / 2, snakeCanvas.height / 2 + 15);
    snakeCtx.fillText('Click Below to Patch System', snakeCanvas.width / 2, snakeCanvas.height / 2 + 35);
    
    document.getElementById('snake-start-btn').innerText = "🎮 Boot Next Cycle";
}
// ==========================================
// ⚙️ SETTINGS WINDOW TAB & HARDWARE HARDLINK DRIVERS
// ==========================================
function loadSavedSettings() {
    // Restore Saved Wallpaper
    const savedBg = localStorage.getItem('soma-wallpaper');
    if (savedBg) {
        applyWallpaperToScreens(savedBg);
    }

    // Live Wi-Fi & Battery are driven by browser hardware APIs
    if (typeof initRealWifiMonitor === 'function') initRealWifiMonitor();
    if (typeof initRealBatteryMonitor === 'function') initRealBatteryMonitor();
}

// Automatically schedule setting hydration
setTimeout(loadSavedSettings, 50);


// 2. SAFE TAB NAVIGATION (Accepts explicit event target argument)
function switchSettingsTab(tabName, element) {
    // Toggle active state buttons visual design cleanly
    document.querySelectorAll('.settings-nav-btn').forEach(btn => btn.classList.remove('active'));
    
    if (element) {
        element.classList.add('active');
    } else if (window.event && window.event.currentTarget) {
        window.event.currentTarget.classList.add('active');
    }
    
    // Switch panels visibility grids securely
    document.querySelectorAll('.settings-pane').forEach(pane => pane.style.display = 'none');
    
    const targetPane = document.getElementById(`set-tab-${tabName}`);
    if (targetPane) targetPane.style.display = 'block';
}


// 3. HIGH-RES WALLPAPER SELECTION DRIVER (With IndexedDB custom wallpaper)
const SOMA_HD_WALLPAPERS = {
    'hd-aurora': 'radial-gradient(at 15% 20%, #00cec9 0px, transparent 55%), radial-gradient(at 85% 30%, #6c5ce7 0px, transparent 55%), radial-gradient(at 50% 90%, #0984e3 0px, transparent 60%), #0b1021',
    'hd-nebula': 'radial-gradient(at 20% 25%, #fd79a8 0px, transparent 55%), radial-gradient(at 80% 70%, #6c5ce7 0px, transparent 55%), radial-gradient(at 50% 50%, #2d1b69 0px, transparent 70%), #090617',
    'hd-kyoto': 'radial-gradient(at 20% 20%, #ffdde1 0px, transparent 60%), radial-gradient(at 85% 25%, #ffb3c6 0px, transparent 55%), radial-gradient(at 45% 85%, #a1c4fd 0px, transparent 65%), #fff0f5',
    'hd-ocean': 'radial-gradient(at 15% 80%, #00b894 0px, transparent 55%), radial-gradient(at 80% 20%, #0984e3 0px, transparent 55%), linear-gradient(135deg, #0f2027, #203a43, #2c5364)',
    'hd-sunset': 'radial-gradient(at 25% 25%, #ff9a9e 0px, transparent 55%), radial-gradient(at 80% 75%, #fad0c4 0px, transparent 55%), linear-gradient(135deg, #ff758c 0%, #ff7eb3 100%)',
    'hd-obsidian': 'radial-gradient(at 75% 20%, rgba(162, 155, 254, 0.28) 0px, transparent 50%), radial-gradient(at 20% 80%, rgba(0, 206, 201, 0.22) 0px, transparent 50%), linear-gradient(135deg, #111827 0%, #030712 100%)'
};

function applyWallpaperToScreens(cssBackgroundValue) {
    const desktopEl = document.getElementById('desktop');
    const lockOverlay = document.getElementById('system-auth-layer');
    [desktopEl, lockOverlay].forEach(el => {
        if (!el) return;
        el.style.backgroundImage = '';
        el.style.background = cssBackgroundValue;
    });
}

function changeWallpaper(cssBackgroundValue) {
    applyWallpaperToScreens(cssBackgroundValue);
    localStorage.setItem('soma-wallpaper', cssBackgroundValue);
    localStorage.setItem('soma-wallpaper-mode', 'preset');
}

function selectPresetWallpaper(presetKey, cardEl) {
    const bg = SOMA_HD_WALLPAPERS[presetKey];
    if (!bg) return;
    changeWallpaper(bg);
    document.querySelectorAll('.wp-card').forEach(c => c.classList.remove('active-wp'));
    if (cardEl) cardEl.classList.add('active-wp');
}

function switchSettingsTab(tabName, element) {
    // 1. Remove active state safely from all navigation buttons
    document.querySelectorAll('.settings-nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 2. Attach active highlight to the clicked target element securely
    if (element) {
        element.classList.add('active');
    }
    
    // 3. Hide all settings panes instantly
    document.querySelectorAll('.settings-pane').forEach(pane => {
        pane.style.display = 'none';
    });
    
    // 4. Reveal the selected target option pane area
    const targetPane = document.getElementById(`set-tab-${tabName}`);
    if (targetPane) {
        targetPane.style.display = 'block';
    }
}


// 4. REAL HARDWARE STATUS MONITORS (Live Battery & Live Network)
function initRealWifiMonitor() {
    function updateWifiUI() {
        const taskbarWifi = document.getElementById('sys-wifi');
        const lockWifi = document.getElementById('lock-wifi-icon');
        const online = navigator.onLine;
        const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

        let details = online ? 'Online' : 'Offline';
        if (online && conn) {
            const parts = [];
            if (conn.type && conn.type !== 'unknown') parts.push(conn.type.toUpperCase());
            if (conn.effectiveType) parts.push(conn.effectiveType.toUpperCase());
            if (typeof conn.downlink === 'number' && conn.downlink > 0) parts.push(`${conn.downlink} Mbps`);
            if (parts.length) details = `Connected (${parts.join(' • ')})`;
        }

        const applyEl = (el) => {
            if (!el) return;
            el.className = 'fas fa-wifi';
            el.title = details;
            if (online) {
                el.style.color = '';
                el.style.opacity = '1';
            } else {
                el.style.color = '#ff7675';
                el.style.opacity = '0.55';
            }
        };

        applyEl(taskbarWifi);
        applyEl(lockWifi);
    }

    updateWifiUI();
    window.addEventListener('online', updateWifiUI);
    window.addEventListener('offline', updateWifiUI);
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && typeof conn.addEventListener === 'function') {
        conn.addEventListener('change', updateWifiUI);
    }
}

function initRealBatteryMonitor() {
    const taskbarBattery = document.getElementById('sys-battery');
    const taskbarPct = document.getElementById('sys-battery-pct');
    const lockBattery = document.getElementById('lock-battery-icon');
    const lockPct = document.getElementById('lock-battery-pct');

    function renderBattery(levelPct, charging, supported) {
        let iconClass = 'fas fa-battery-three-quarters';
        if (levelPct >= 85) iconClass = 'fas fa-battery-full';
        else if (levelPct >= 60) iconClass = 'fas fa-battery-three-quarters';
        else if (levelPct >= 35) iconClass = 'fas fa-battery-half';
        else if (levelPct >= 15) iconClass = 'fas fa-battery-quarter';
        else iconClass = 'fas fa-battery-empty';

        const color = !supported ? '' : (charging ? '#00b894' : (levelPct <= 20 ? '#ff7675' : ''));
        const label = !supported ? 'N/A' : `${levelPct}%${charging ? ' ⚡' : ''}`;
        const title = !supported
            ? 'Battery status unavailable in this browser'
            : `Battery: ${levelPct}% (${charging ? 'Charging' : 'On Battery'})`;

        [taskbarBattery, lockBattery].forEach(el => {
            if (!el) return;
            el.className = iconClass;
            el.style.color = color;
            el.title = title;
        });
        [taskbarPct, lockPct].forEach(el => {
            if (!el) return;
            el.innerText = label;
            el.style.color = color;
        });
    }

    if (typeof navigator.getBattery === 'function') {
        navigator.getBattery().then(battery => {
            const update = () => {
                renderBattery(Math.round(battery.level * 100), battery.charging, true);
            };
            update();
            battery.addEventListener('levelchange', update);
            battery.addEventListener('chargingchange', update);
        }).catch(() => {
            renderBattery(0, false, false);
        });
    } else {
        renderBattery(0, false, false);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initRealWifiMonitor();
    initRealBatteryMonitor();
});

// Global memory state tracking variables
let chosenSetupAvatar = "🌸";
    updateSystemClocks();
    setInterval(updateSystemClocks, 1000);

    // Read local cache to discover if this system container is initialized
    const profileSaved = localStorage.getItem('soma_profile_established');
    
    if (profileSaved === 'true' || localStorage.getItem('soma_identity_configured') === 'true') {
        applySavedProfileCredentials();
        const authLayer = document.getElementById('system-auth-layer');
        if (authLayer) authLayer.classList.remove('hidden-auth');
    } else {
        const wizard = document.getElementById('setup-wizard-screen');
        if (wizard) {
            wizard.style.display = 'flex';
            wizard.classList.remove('wizard-hidden');
            wizard.style.opacity = '1';
        }
    }
    
    // Bind click/press triggers securely onto the lock screen
    document.addEventListener('keydown', (e) => {
        const lockScreen = document.getElementById('lock-screen');
        if (lockScreen && !lockScreen.classList.contains('screen-hidden')) {
            liftLockScreen();
        }
    });

// ==========================================
// 💻 STAGE 1: SYSTEM BIOS LOG INTERFACES
// ==========================================
// ==========================================
// 🌸 STAGE 2: IDENTITY SIGNUP CONTROLS (OOBE)
// ==========================================
let selectedWizardAvatar = '👨‍💻';

function selectWizardEmoji(emoji, btnElement) {
    selectedWizardAvatar = emoji;
    const hiddenInput = document.getElementById('setup-selected-emoji');
    if (hiddenInput) hiddenInput.value = emoji;
    
    // ✨ FIX: Target .wizard-emoji-btn correctly
    document.querySelectorAll('.wizard-emoji-btn').forEach(b => {
        b.style.background = 'rgba(255,255,255,0.05)';
        b.style.borderColor = 'rgba(255,255,255,0.1)';
    });
    btnElement.style.background = 'rgba(108, 92, 231, 0.2)';
    btnElement.style.borderColor = '#6c5ce7';
}
// ============================================================================
// 🪐 SOMA 2.0 HUMAN-CENTRIC STATE ENGINE LOGIC
// ============================================================================

let activeWizardPanelIndex = 1;

/**
 * Handles sliding focus across step panels with responsive safety boundaries
 */
function navigateSoma2Wizard(targetIndexIndex) {
    if (typeof playSound === 'function') playSound('click');
    
    // De-allocate active layout display vectors safely
    document.querySelectorAll('.wizard-panel').forEach(p => p.classList.remove('active-panel'));
    document.querySelectorAll('.wizard-progress-dots .dot').forEach(d => d.classList.remove('active'));

    activeWizardPanelIndex = targetIndexIndex;
    let computedPanelTargetId = 'panel-location';
    
    if (targetIndexIndex === 2) computedPanelTargetId = 'panel-keyboard';
    if (targetIndexIndex === 3) computedPanelTargetId = 'panel-wifi';
    if (targetIndexIndex === 4) computedPanelTargetId = 'panel-user';

    const structuralActivePanel = document.getElementById(computedPanelTargetId);
    if (structuralActivePanel) structuralActivePanel.classList.add('active-panel');

    // Illuminate navigation milestone trackers up to current active layer index limit
    for (let i = 1; i <= targetIndexIndex; i++) {
        const dotInstanceElement = document.getElementById(`dot-step-${i}`);
        if (dotInstanceElement) dotInstanceElement.classList.add('active');
    }
}

/**
 * Evaluates visibility parameters of the secret network key configuration inputs
 */
function evaluateNetworkInterfaceView() {
    const netMenuSelector = document.getElementById('setup-wifi-input');
    const secureKeyInputBox = document.getElementById('setup-wifi-password');
    if (!netMenuSelector || !secureKeyInputBox) return;

    secureKeyInputBox.style.display = (netMenuSelector.value === 'Bypass_Offline') ? 'none' : 'block';
}

/**
 * Commits configuration array tokens and launches the core desktop system boot framework loop
 */
function provisionSoma2IdentityNode() {
    const extractedHandle = document.getElementById('setup-username-input').value.trim() || 'Creator';
    const localizedRegionField = document.getElementById('setup-location-input').value;
    const verifiedNetworkSSID = document.getElementById('setup-wifi-input').value;

    // Secure custom environment settings into local persistent structures
    localStorage.setItem('soma_username', extractedHandle);
    localStorage.setItem('soma_region', localizedRegionField);
    localStorage.setItem('soma_network', verifiedNetworkSSID);
    localStorage.setItem('soma_avatar', selectedWizardAvatar); // 🌟 Save chosen avatar
    localStorage.setItem('soma_identity_configured', 'true');

    // Update system presentation wrappers instantly across layouts
    updateSystemInterfaceIdentityLabels(extractedHandle);
    applySavedProfileCredentials(); // Apply avatar to UI

    // Minimize wizard interface setup window smoothly
    const currentSetupWizardFrame = document.getElementById('setup-wizard-screen');
    if (currentSetupWizardFrame) {
        currentSetupWizardFrame.style.opacity = '0';
        setTimeout(() => {
            currentSetupWizardFrame.style.display = 'none';
            currentSetupWizardFrame.classList.add('wizard-hidden');
            initializeSoma2BootSequencerAnimation();
        }, 500);
    }
}

// 🌟 Helper to load saved avatar into login & start menu
function applySavedProfileCredentials() {
    const savedAvatar = localStorage.getItem('soma_avatar') || '👨‍💻';
    const savedName = localStorage.getItem('soma_username') || 'Creator';

    const loginAvatar = document.getElementById('login-display-avatar');
    if (loginAvatar) loginAvatar.innerText = savedAvatar;

    const startAvatar = document.querySelector('.start-avatar');
    if (startAvatar) startAvatar.innerText = savedAvatar;

    updateSystemInterfaceIdentityLabels(savedName);
}

// Call on startup
document.addEventListener('DOMContentLoaded', applySavedProfileCredentials);

/**
 * Triggers a premium animated compilation pipeline layout representation
 */
function initializeSoma2BootSequencerAnimation() {
    const systemBootOverlayContainer = document.getElementById('boot-screen');
    const progressiveProgressFillerElement = document.getElementById('boot-progress-fill');
    const operatingSystemAuthOverlay = document.getElementById('system-auth-layer');

    if (systemBootOverlayContainer) systemBootOverlayContainer.style.display = 'flex';
    if (typeof playSound === 'function') playSound('startup');

    let processingTickValue = 0;
    const visualTickTimerInstance = setInterval(() => {
        processingTickValue += 4;
        if (progressiveProgressFillerElement) {
            progressiveProgressFillerElement.style.width = `${processingTickValue}%`;
        }

        if (processingTickValue >= 100) {
            clearInterval(visualTickTimerInstance);
            setTimeout(() => {
                if (systemBootOverlayContainer) systemBootOverlayContainer.style.opacity = '0';
                setTimeout(() => {
                    if (systemBootOverlayContainer) systemBootOverlayContainer.style.display = 'none';
                    
                    // Route user profile smoothly directly inside operating shell workspace gates
                    if (operatingSystemAuthOverlay) {
                        operatingSystemAuthOverlay.classList.remove('hidden-auth');
                        operatingSystemAuthOverlay.style.display = 'flex'; // Ensure visibility
                        if (typeof liftLockScreen === 'function') liftLockScreen();
                    }
                }, 500);
            }, 300);
        }
    }, 90);
}

/**
 * Synchronizes local user metadata parameters across existing interface DOM structural nodes
 */
function updateSystemInterfaceIdentityLabels(targetNameString) {
    const welcomeLockScreenField = document.getElementById('login-display-welcome');
    const structuralStartMenuFooterName = document.querySelector('.start-username');

    if (welcomeLockScreenField) welcomeLockScreenField.innerText = `Welcome back, ${targetNameString}`;
    if (structuralStartMenuFooterName) structuralStartMenuFooterName.innerText = targetNameString;
}

// ============================================================================
// 🔒 SECURE BOOT ROUTER (PREVENTS SETUP SHOWING AGAIN)
// ============================================================================
    // Structural Guard: Keep old legacy BIOS screens completely disabled

    const currentProfileSystemConfigurationCheck = localStorage.getItem('soma_identity_configured');
    const operatingSystemWizardContainer = document.getElementById('setup-wizard-screen');
    const operatingSystemAuthOverlay = document.getElementById('system-auth-layer');

    if (currentProfileSystemConfigurationCheck === 'true') {
        // 🛑 STEP OVERRIDE: User setup is already complete. Burn the wizard display.
        if (operatingSystemWizardContainer) {
            operatingSystemWizardContainer.style.display = 'none';
            operatingSystemWizardContainer.classList.add('wizard-hidden');
        }
        
        // Fetch cached preferences and populate the UI shell
        const structuralNameCache = localStorage.getItem('soma_username') || 'Creator';
        updateSystemInterfaceIdentityLabels(structuralNameCache);
        
        // Send user straight to the authenticated lock screen environment
        if (operatingSystemAuthOverlay) {
            operatingSystemAuthOverlay.classList.remove('hidden-auth');
            operatingSystemAuthOverlay.style.display = 'flex'; 
        }
    } else {
        // 🟢 FRESH SYSTEM RUN: Bring up the premium interactive setup loop wizard
        if (operatingSystemWizardContainer) {
            operatingSystemWizardContainer.style.display = 'flex';
            setTimeout(() => {
                operatingSystemWizardContainer.classList.remove('wizard-hidden');
                operatingSystemWizardContainer.style.opacity = '1';
            }, 50);
        }
        
        // Ensure standard UI layers remain hidden until authorization sequence initiates
        if (operatingSystemAuthOverlay) {
            operatingSystemAuthOverlay.classList.add('hidden-auth');
            operatingSystemAuthOverlay.style.display = 'none';
        }
    }



// ==========================================
// ⏳ STAGE 3: RUNTIME LOADING DECK MATRIX
// ==========================================
function executeOsBootLoaderAnimation() {
    const bootScreen = document.getElementById('boot-screen');
    const authLayer = document.getElementById('system-auth-layer');
    
    bootScreen.style.display = 'flex';
    bootScreen.style.opacity = '1';
    
    // Force reset progress loading filled values to start tracking cleanly
    const progressFill = bootScreen.querySelector('.progress-fill');
    if(progressFill) progressFill.style.width = '100%'; 

    setTimeout(() => {
        bootScreen.style.opacity = '0';
        authLayer.classList.remove('hidden-auth');
        setTimeout(() => { 
            bootScreen.style.visibility = 'hidden'; 
            bootScreen.style.display = 'none';
        }, 800);
    }, 2800);
}

// Re-inject updated lockSystemAuth code to carry forward synchronization fixes
function lockSystemAuth() {
    if (typeof toggleStartMenu === 'function') {
        const startMenu = document.getElementById('start-menu');
        if (startMenu && !startMenu.classList.contains('hidden')) {
            toggleStartMenu();
        }
    }
    
    const authLayer = document.getElementById('system-auth-layer');
    const lockScreen = document.getElementById('lock-screen');
    const loginScreen = document.getElementById('login-screen');
    
    authLayer.classList.remove('hidden-auth');
    authLayer.style.opacity = '1';
    authLayer.style.transform = 'scale(1)';
    authLayer.style.visibility = 'visible';
    
    lockScreen.classList.remove('screen-hidden');
    lockScreen.style.transform = 'translateY(0)';
    lockScreen.style.opacity = '1';
    
    loginScreen.classList.add('screen-hidden');
    loginScreen.style.transform = '';
    
    if (typeof initRealWifiMonitor === 'function') initRealWifiMonitor();
    if (typeof initRealBatteryMonitor === 'function') initRealBatteryMonitor();
}

// 🔄 Smooth Refresh Function
function refreshDesktop() {
    const desktop = document.getElementById('desktop');
    if (desktop) {
        desktop.style.opacity = '0.4';
        setTimeout(() => { 
            desktop.style.opacity = '1'; 
        }, 150);
    }
}

// ⌨️ Keyboard Shortcut Listener for F5 or Ctrl+R
document.addEventListener('keydown', (e) => {
    if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'r')) {
        e.preventDefault(); // Stop entire browser page reload
        refreshDesktop();   // Smooth Soma OS desktop refresh
    }
});

// ============================================================================
// 📑 SIMPLE RIGHT-CLICK CONTEXT MENU + DESKTOP FOLDERS
// ============================================================================
let ctxTargetEl = null;

function renderDesktopUserFolders() {
    const grid = document.querySelector('#desktop .icon-grid');
    if (!grid) return;
    grid.querySelectorAll('.desktop-user-folder').forEach(el => el.remove());

    const desktopFolders = somaFileSystem['desktop']?.items || [];
    desktopFolders.forEach((folder, idx) => {
        const div = document.createElement('div');
        div.className = 'desktop-icon desktop-user-folder';
        div.setAttribute('data-name', folder.name);
        div.setAttribute('data-desktop-idx', idx);
        div.onclick = () => openWindow(folder.target);
        div.innerHTML = `
            <div class="icon-visual">📁</div>
            <div class="icon-label">${folder.name}</div>
        `;
        grid.appendChild(div);
    });
}

document.addEventListener('DOMContentLoaded', renderDesktopUserFolders);

document.addEventListener('contextmenu', (e) => {
    const insideDesktopOrExplorer = e.target.closest('#desktop, #system-window');
    const menu = document.getElementById('soma-context-menu');
    if (!insideDesktopOrExplorer || !menu) return;

    e.preventDefault();
    clearActiveContextSelections();
    ctxTargetEl = e.target.closest('.desktop-icon, .file-card');
    targetedItemName = null;
    targetedItemIndex = null;

    const itemGroup = document.getElementById('ctx-item-group');
    const deleteBtn = document.getElementById('ctx-delete-btn');

    if (ctxTargetEl) {
        ctxTargetEl.classList.add('active-selected');
        if (itemGroup) itemGroup.classList.remove('hidden');

        const isFileCard = ctxTargetEl.classList.contains('file-card');
        const isUserDesktopFolder = ctxTargetEl.classList.contains('desktop-user-folder');
        if (deleteBtn) {
            deleteBtn.style.display = (isFileCard || isUserDesktopFolder) ? 'flex' : 'none';
        }

        targetedItemName = ctxTargetEl.getAttribute('data-name') || ctxTargetEl.querySelector('.icon-label')?.innerText?.trim();
        const rawIndex = ctxTargetEl.getAttribute('data-index');
        targetedItemIndex = rawIndex !== null ? parseInt(rawIndex, 10) : null;
    } else {
        if (itemGroup) itemGroup.classList.add('hidden');
    }

    menu.classList.remove('hidden');
    const menuW = 210;
    const menuH = ctxTargetEl ? 200 : 130;
    const posX = Math.min(e.clientX, window.innerWidth - menuW - 12);
    const posY = Math.min(e.clientY, window.innerHeight - menuH - 12);
    menu.style.left = `${Math.max(8, posX)}px`;
    menu.style.top = `${Math.max(8, posY)}px`;
});

document.addEventListener('click', (e) => {
    const menu = document.getElementById('soma-context-menu');
    if (menu && !menu.contains(e.target)) {
        menu.classList.add('hidden');
        clearActiveContextSelections();
    }
});

function hideSomaContextMenu() {
    const menu = document.getElementById('soma-context-menu');
    if (menu) menu.classList.add('hidden');
    clearActiveContextSelections();
}

function ctxOpenSelected() {
    if (ctxTargetEl) {
        ctxTargetEl.click();
    }
    hideSomaContextMenu();
}

function ctxDeleteSelected() {
    if (!ctxTargetEl) return hideSomaContextMenu();

    if (ctxTargetEl.classList.contains('desktop-user-folder')) {
        const idx = parseInt(ctxTargetEl.getAttribute('data-desktop-idx'), 10);
        if (!isNaN(idx) && somaFileSystem['desktop']?.items) {
            const removed = somaFileSystem['desktop'].items.splice(idx, 1)[0];
            if (removed && somaFileSystem['recycle-bin']) {
                removed.originalLocation = 'desktop';
                somaFileSystem['recycle-bin'].items.push(removed);
            }
            commitFileSystem();
            renderDesktopUserFolders();
        }
    } else if (ctxTargetEl.classList.contains('file-card') && targetedItemIndex !== null) {
        const activeDir = somaFileSystem[currentActiveDirectoryKey];
        if (activeDir?.items && activeDir.items[targetedItemIndex]) {
            const removed = activeDir.items.splice(targetedItemIndex, 1)[0];
            if (currentActiveDirectoryKey !== 'recycle-bin' && somaFileSystem['recycle-bin']) {
                removed.originalLocation = currentActiveDirectoryKey;
                somaFileSystem['recycle-bin'].items.push(removed);
            }
            commitFileSystem();
            openWindow(currentActiveDirectoryKey);
        }
    }
    hideSomaContextMenu();
}

function ctxRefresh() {
    hideSomaContextMenu();
    refreshDesktop();
}

function ctxNewFolder() {
    const clickedInsideExplorer = ctxTargetEl ? ctxTargetEl.classList.contains('file-card') : false;
    const winEl = document.getElementById('system-window');
    const explorerOpen = winEl && !winEl.classList.contains('hidden') && !winEl.classList.contains('minimized');
    hideSomaContextMenu();

    if (clickedInsideExplorer || explorerOpen) {
        guiCreateNewElement('folder');
        return;
    }

    const folderName = prompt('New folder name:', 'New Folder');
    if (!folderName || !folderName.trim()) return;
    const cleanName = folderName.trim();
    const targetKey = `desktop/${cleanName.toLowerCase().replace(/\s+/g, '-')}_${Date.now().toString().slice(-3)}`;

    if (!somaFileSystem['desktop']) {
        somaFileSystem['desktop'] = { title: 'Desktop', items: [] };
    }
    somaFileSystem['desktop'].items.push({
        icon: '📁',
        name: cleanName,
        type: 'folder',
        target: targetKey,
        meta: 'Desktop Folder'
    });
    somaFileSystem[targetKey] = { title: cleanName, items: [] };
    commitFileSystem();
    renderDesktopUserFolders();
}

function ctxToggleTheme() {
    hideSomaContextMenu();
    toggleTheme();
}

function clearActiveContextSelections() {
    document.querySelectorAll('.active-selected').forEach(element => {
        element.classList.remove('active-selected');
    });
}

/**
 * Custom Context Menu Command Routing Engine
 */


// 📅 SOMA CALENDAR + EVENTS (Saved in localStorage)
let calendarActiveDateInstance = new Date();
let selectedCalendarDateKey = formatCalendarDateKey(new Date());
let somaCalendarEvents = JSON.parse(localStorage.getItem('soma_calendar_events_v1') || '{}');

function formatCalendarDateKey(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function saveSomaCalendarEvents() {
    localStorage.setItem('soma_calendar_events_v1', JSON.stringify(somaCalendarEvents));
}

function initSomaCalendar() {
    const monthTitle = document.getElementById('cal-month-title');
    const daysGrid = document.getElementById('cal-days-grid');
    if (!daysGrid || !monthTitle) return;

    daysGrid.innerHTML = '';

    const year = calendarActiveDateInstance.getFullYear();
    const month = calendarActiveDateInstance.getMonth();
    const monthsArray = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthTitle.innerText = `${monthsArray[month]} ${year}`;

    const firstDayIndexOffset = new Date(year, month, 1).getDay();
    const totalDaysInMonthCount = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDayIndexOffset; i++) {
        daysGrid.insertAdjacentHTML('beforeend', `<div class="calendar-day-node empty-slot"></div>`);
    }

    const todayKey = formatCalendarDateKey(new Date());

    for (let dayNum = 1; dayNum <= totalDaysInMonthCount; dayNum++) {
        const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
        const classes = ['calendar-day-node'];
        if (key === todayKey) classes.push('current-today');
        if (key === selectedCalendarDateKey) classes.push('selected-day');

        const hasEvents = Array.isArray(somaCalendarEvents[key]) && somaCalendarEvents[key].length > 0;
        const dotHtml = hasEvents ? '<span class="cal-event-dot"></span>' : '';

        daysGrid.insertAdjacentHTML('beforeend', `
            <div class="${classes.join(' ')}" onclick="selectSomaCalendarDate('${key}')">
                ${dayNum}${dotHtml}
            </div>
        `);
    }

    renderSelectedCalendarEvents();
}

function selectSomaCalendarDate(dateKey) {
    selectedCalendarDateKey = dateKey;
    initSomaCalendar();
}

function jumpSomaCalToday() {
    const today = new Date();
    calendarActiveDateInstance = new Date(today.getFullYear(), today.getMonth(), 1);
    selectedCalendarDateKey = formatCalendarDateKey(today);
    initSomaCalendar();
}

function shiftSomaMonth(directionModifier) {
    calendarActiveDateInstance.setMonth(calendarActiveDateInstance.getMonth() + directionModifier);
    initSomaCalendar();
}

function renderSelectedCalendarEvents() {
    const labelEl = document.getElementById('cal-selected-date-label');
    const listEl = document.getElementById('cal-events-list');
    if (!listEl) return;

    const todayKey = formatCalendarDateKey(new Date());
    if (labelEl) {
        labelEl.innerText = selectedCalendarDateKey === todayKey
            ? `Today's Events (${selectedCalendarDateKey})`
            : `Events on ${selectedCalendarDateKey}`;
    }

    const events = somaCalendarEvents[selectedCalendarDateKey] || [];
    if (events.length === 0) {
        listEl.innerHTML = `<div style="text-align:center;font-size:0.75rem;color:var(--text-muted);padding:10px;">No events for this day</div>`;
        return;
    }

    listEl.innerHTML = events.map((ev, idx) => `
        <div class="soma-cal-event-item">
            <span>📌 ${ev}</span>
            <button class="soma-cal-event-del" title="Delete" onclick="deleteSomaCalendarEvent(${idx})">✕</button>
        </div>
    `).join('');
}

function addSomaCalendarEvent() {
    const input = document.getElementById('cal-event-input');
    if (!input || !input.value.trim()) return;

    if (!somaCalendarEvents[selectedCalendarDateKey]) {
        somaCalendarEvents[selectedCalendarDateKey] = [];
    }
    somaCalendarEvents[selectedCalendarDateKey].push(input.value.trim());
    input.value = '';
    saveSomaCalendarEvents();
    initSomaCalendar();
    if (typeof playSound === 'function') playSound('click');
}

function deleteSomaCalendarEvent(idx) {
    if (!somaCalendarEvents[selectedCalendarDateKey]) return;
    somaCalendarEvents[selectedCalendarDateKey].splice(idx, 1);
    if (somaCalendarEvents[selectedCalendarDateKey].length === 0) {
        delete somaCalendarEvents[selectedCalendarDateKey];
    }
    saveSomaCalendarEvents();
    initSomaCalendar();
}

/* ===================================================
   🖼️ SOMA PHOTOS (RECENTS + ALL PHOTOS)
   =================================================== */
let photoScaleFactor = 1.0;
let photoRotationDegrees = 0;

function getSomaPhotoList() {
    if (typeof somaFileSystem === 'undefined' || !somaFileSystem['my-space/pictures']?.items) return [];
    return somaFileSystem['my-space/pictures'].items
        .filter(i => i.type === 'image' && i.content)
        .map(i => ({ idbId: i.idbId || null, name: i.name, url: i.content }));
}

let currentViewedPhotoUrl = null;
let currentViewedPhotoName = null;

function renderSomaPhotosGallery() {
    const recentsRow = document.getElementById('soma-recents-row');
    const allRow = document.getElementById('soma-all-photos-row');
    const allHeading = document.getElementById('soma-all-photos-heading');
    if (!recentsRow || !allRow) return;

    const photos = getSomaPhotoList();
    if (allHeading) allHeading.innerText = `All Photos (${photos.length})`;

    if (photos.length === 0) {
        const emptyHtml = `<div style="grid-column:1/-1;text-align:center;padding:34px 16px;color:var(--text-muted);font-size:0.86rem;">🖼️ No photos yet. Take a photo with <b>Camera</b> or draw in <b>Paint</b>!</div>`;
        recentsRow.innerHTML = emptyHtml;
        allRow.innerHTML = '';
        return;
    }

    const makeTile = (p) => {
        const safeUrl = encodeURIComponent(p.url);
        const safeName = encodeURIComponent(p.name);
        return `
            <div class="soma-photo-tile" onclick="openSomaPhotoFromEncoded('${safeUrl}', '${safeName}')" title="${p.name}">
                <img src="${p.url}" alt="${p.name}" loading="lazy" />
                <button class="soma-photo-del-badge" title="Delete Photo" onclick="event.stopPropagation(); deletePhotoByUrl('${safeUrl}', '${safeName}')">✕</button>
            </div>
        `;
    };

    recentsRow.innerHTML = photos.slice(0, 4).map(makeTile).join('');
    allRow.innerHTML = photos.map(makeTile).join('');
}

function openSomaPhotoFromEncoded(encodedUrl, encodedName) {
    loadSelectedPhotoAsset(decodeURIComponent(encodedUrl), decodeURIComponent(encodedName));
}

function loadSelectedPhotoAsset(imgUrlPath, titleName = 'Photo') {
    if (typeof playSound === 'function') playSound('click');

    currentViewedPhotoUrl = imgUrlPath;
    currentViewedPhotoName = titleName;

    const gallery = document.getElementById('photo-gallery-grid');
    const stage = document.getElementById('photo-stage-wrapper');
    const img = document.getElementById('pic-viewer-render-target');
    const toolbar = document.getElementById('photo-toolbar-matrix');
    const headerTitle = document.getElementById('photo-header-title');

    photoScaleFactor = 1.0;
    photoRotationDegrees = 0;

    if (headerTitle) headerTitle.innerText = `Photos · ${titleName}`;
    if (img) {
        img.style.transform = 'scale(1) rotate(0deg)';
        img.src = imgUrlPath;
        img.style.display = 'block';
    }
    if (gallery) gallery.style.display = 'none';
    if (stage) stage.style.display = 'flex';
    if (toolbar) toolbar.style.display = 'flex';
}

async function deletePhotoByUrl(encodedUrl, encodedName) {
    const url = decodeURIComponent(encodedUrl);
    const name = decodeURIComponent(encodedName);
    if (somaFileSystem['my-space/pictures']?.items) {
        const target = somaFileSystem['my-space/pictures'].items.find(item => item.content === url && item.name === name);
        if (target && target.idbId) {
            await idbDeleteMedia(target.idbId);
        }
        somaFileSystem['my-space/pictures'].items = somaFileSystem['my-space/pictures'].items.filter(
            item => !(item.content === url && item.name === name)
        );
        commitFileSystem();
    }

    renderSomaPhotosGallery();
    if (currentActiveDirectoryKey === 'my-space/pictures' && typeof openWindow === 'function') {
        openWindow('my-space/pictures');
    }
}

function deleteCurrentViewedPhoto() {
    if (!currentViewedPhotoUrl) return;
    deletePhotoByUrl(encodeURIComponent(currentViewedPhotoUrl), encodeURIComponent(currentViewedPhotoName || ''));
    resetPhotoViewer();
}

function resetPhotoViewer() {
    if (typeof playSound === 'function') playSound('click');

    const gallery = document.getElementById('photo-gallery-grid');
    const stage = document.getElementById('photo-stage-wrapper');
    const img = document.getElementById('pic-viewer-render-target');
    const toolbar = document.getElementById('photo-toolbar-matrix');
    const headerTitle = document.getElementById('photo-header-title');

    photoScaleFactor = 1.0;
    photoRotationDegrees = 0;

    if (headerTitle) headerTitle.innerText = 'Photos';
    if (img) {
        img.style.transform = 'scale(1) rotate(0deg)';
        img.src = '';
    }
    if (stage) stage.style.display = 'none';
    if (toolbar) toolbar.style.display = 'none';
    if (gallery) gallery.style.display = 'block';
    renderSomaPhotosGallery();
}

function adjustPhotoScale(delta) {
    const img = document.getElementById('pic-viewer-render-target');
    if (!img) return;
    photoScaleFactor = Math.max(0.25, Math.min(3.5, photoScaleFactor + delta));
    img.style.transform = `scale(${photoScaleFactor}) rotate(${photoRotationDegrees}deg)`;
}

function rotatePhotoDeg() {
    const img = document.getElementById('pic-viewer-render-target');
    if (!img) return;
    photoRotationDegrees = (photoRotationDegrees + 90) % 360;
    img.style.transform = `scale(${photoScaleFactor}) rotate(${photoRotationDegrees}deg)`;
}



/* --- Smooth Maximize & Restore Handler for Photos --- */
const _origMaximizeApp = maximizeApp;
maximizeApp = function(windowId) {
    if (windowId !== 'app-pictures') return _origMaximizeApp(windowId);

    const winEl = document.getElementById('app-pictures');
    if (!winEl) return;
    playSound('click');

    if (winEl.classList.contains('maximized')) {
        winEl.classList.remove('maximized');
        const sx = parseFloat(winEl.getAttribute('data-soma-x')) || 0;
        const sy = parseFloat(winEl.getAttribute('data-soma-y')) || 0;
        winEl.style.transform = `translate3d(${sx}px, ${sy}px, 0px)`;
    } else {
        winEl.classList.add('maximized');
    }
    renderTaskbarTrays();
};

const _origRestoreApp = restoreApp;
restoreApp = function(windowId) {
    if (windowId !== 'app-pictures') return _origRestoreApp(windowId);

    const winEl = document.getElementById('app-pictures');
    if (!winEl) return;
    playSound('clear');

    winEl.classList.remove('minimized');
    if (!winEl.classList.contains('maximized')) {
        const sx = parseFloat(winEl.getAttribute('data-soma-x')) || 0;
        const sy = parseFloat(winEl.getAttribute('data-soma-y')) || 0;
        winEl.style.transform = `translate3d(${sx}px, ${sy}px, 0px)`;
    }
    focusAppWindow('app-pictures');
    renderTaskbarTrays();
};

document.addEventListener('DOMContentLoaded', renderSomaPhotosGallery);

// ==========================================
// 📸 SOMA CORE CAMERA HARDWARE DRIVER ENGINE
// ==========================================
let mediaStreamTrackerInstance = null; // Caches hardware driver states

/**
 * Open Application and bind active webcam tracking devices
 */
function openCameraApp(windowId) {
    const winEl = document.getElementById(windowId);
    if (!winEl) return;
    winEl.classList.remove('hidden');
    winEl.classList.remove('minimized');
    focusAppWindow(windowId);
    activeRunningApps[windowId] = winEl.querySelector('.window-header span:nth-child(2)').innerText;
    renderTaskbarTrays();
    const camWin = document.getElementById('app-camera');
    if (!camWin) return;

    camWin.classList.remove('hidden');
    if (typeof playSound === 'function') playSound('click');

    const videoElement = document.getElementById('camera-stream-preview');

    // Request active video streams via Navigator browser interfaces
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false })
            // Inside your .then() block in openCameraApp():
.then(function (stream) {
    mediaStreamTrackerInstance = stream;
    videoElement.srcObject = stream;
    videoElement.play();
    
    const camStatus = document.getElementById('camera-status-msg');
    if (camStatus) camStatus.style.display = 'none';
})
            .catch(function (err) {
                somaAlert('Camera Unavailable', 'Please allow camera access in your browser to take photos or videos.', '📸');
            });
    } else {
        somaAlert('Camera Not Supported', 'Your browser does not support camera access.', '📸');
    }
    
}

/**
 * Snap photo image and record data values instantly to filesystem database nodes
 */
let activeCameraMode = 'photo';
let cameraVideoRecorder = null;
let cameraVideoChunks = [];
let cameraRecTimerInterval = null;
let cameraRecElapsed = 0;

function setCameraMode(mode) {
    activeCameraMode = mode;
    const photoBtn = document.getElementById('cam-mode-photo');
    const videoBtn = document.getElementById('cam-mode-video');
    const actionBtn = document.getElementById('cam-primary-action-btn');

    if (photoBtn) photoBtn.classList.toggle('active', mode === 'photo');
    if (videoBtn) videoBtn.classList.toggle('active', mode === 'video');
    if (actionBtn) {
        actionBtn.classList.remove('recording-active');
        actionBtn.innerText = mode === 'photo' ? '📸 Snap Photo' : '⏺ Record Video';
    }
}

function handleCameraPrimaryAction() {
    if (activeCameraMode === 'photo') {
        takeCameraSnapshot();
    } else {
        toggleCameraVideoRecording();
    }
}

function takeCameraSnapshot() {
    const video = document.getElementById('camera-stream-preview');
    const canvas = document.getElementById('camera-capture-canvas');
    if (!video || !canvas || !mediaStreamTrackerInstance) return;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(async (blob) => {
        if (!blob) return;
        const imageTimestampName = `Capture_${Date.now().toString().slice(-6)}.jpg`;
        const rec = {
            id: `img_${Date.now()}`,
            name: imageTimestampName,
            type: 'image',
            icon: '🖼️',
            meta: 'Camera Photo',
            blob,
            createdAt: Date.now()
        };
        await idbSaveMedia(rec);
        const objUrl = getMediaObjectUrl(rec);

        if (somaFileSystem['my-space/pictures']) {
            somaFileSystem['my-space/pictures'].items.unshift({
                idbId: rec.id,
                icon: '🖼️',
                name: imageTimestampName,
                type: 'image',
                content: objUrl,
                meta: 'Camera Photo'
            });
            commitFileSystem();
            if (typeof renderSomaPhotosGallery === 'function') renderSomaPhotosGallery();
            if (typeof playSound === 'function') playSound('click');
            somaAlert('Photo Saved', `Saved as ${imageTimestampName} in Photos.`, '📸');
            if (currentActiveDirectoryKey === 'my-space/pictures' && typeof openWindow === 'function') {
                openWindow('my-space/pictures');
            }
        }
    }, 'image/jpeg', 0.92);
}

async function toggleCameraVideoRecording() {
    const actionBtn = document.getElementById('cam-primary-action-btn');
    const recBadge = document.getElementById('camera-rec-badge');
    const recTimer = document.getElementById('camera-rec-timer');

    if (cameraVideoRecorder && cameraVideoRecorder.state === 'recording') {
        cameraVideoRecorder.stop();
        clearInterval(cameraRecTimerInterval);
        if (recBadge) recBadge.classList.add('hidden');
        if (actionBtn) {
            actionBtn.classList.remove('recording-active');
            actionBtn.innerText = '⏺ Record Video';
        }
        return;
    }

    if (!mediaStreamTrackerInstance) return;

    try {
        let recordStream = mediaStreamTrackerInstance;
        try {
            const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            recordStream = new MediaStream([
                ...mediaStreamTrackerInstance.getVideoTracks(),
                ...audioStream.getAudioTracks()
            ]);
        } catch (e) {
            // Fallback to video-only if microphone permission is unavailable
        }

        cameraVideoChunks = [];
        cameraVideoRecorder = new MediaRecorder(recordStream);

        cameraVideoRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) cameraVideoChunks.push(e.data);
        };

        cameraVideoRecorder.onstop = async () => {
            const blob = new Blob(cameraVideoChunks, { type: 'video/webm' });
            const videoName = `CamVideo_${Date.now().toString().slice(-6)}.webm`;
            const rec = {
                id: `vid_${Date.now()}`,
                name: videoName,
                type: 'video',
                icon: '🎬',
                meta: 'Camera Recording',
                blob,
                createdAt: Date.now()
            };
            await idbSaveMedia(rec);
            const objUrl = getMediaObjectUrl(rec);

            if (somaFileSystem['my-space/videos']) {
                somaFileSystem['my-space/videos'].items.unshift({
                    idbId: rec.id,
                    icon: '🎬',
                    name: videoName,
                    type: 'video',
                    content: objUrl,
                    meta: 'Camera Recording'
                });
                commitFileSystem();
            }
            if (typeof renderSomaVideoRecents === 'function') renderSomaVideoRecents();
            if (currentActiveDirectoryKey === 'my-space/videos' && typeof openWindow === 'function') {
                openWindow('my-space/videos');
            }
            somaAlert('Video Saved', `Saved as ${videoName} in Video Player.`, '🎬');
        };

        cameraVideoRecorder.start();
        cameraRecElapsed = 0;
        if (recBadge) recBadge.classList.remove('hidden');
        if (recTimer) recTimer.innerText = '00:00';
        if (actionBtn) {
            actionBtn.classList.add('recording-active');
            actionBtn.innerText = '⏹ Stop Recording';
        }
        cameraRecTimerInterval = setInterval(() => {
            cameraRecElapsed++;
            if (recTimer) recTimer.innerText = formatTimeSeconds(cameraRecElapsed);
        }, 1000);
    } catch (err) {
        somaAlert('Recording Failed', 'Could not start video recording. Please check camera permissions.', '🎬');
    }
}

/**
 * Shut down webcam device tracks properly to save client memory heaps
 */
function closeCameraApp(windowId) {
    const winEl = document.getElementById(windowId);
    if (!winEl) return;
    playSound('click');
    winEl.classList.add('hidden');
    delete activeRunningApps[windowId];
    renderTaskbarTrays();
    const camWin = document.getElementById('app-camera');
    if (camWin) camWin.classList.add('hidden');

    const videoElement = document.getElementById('camera-stream-preview');

    if (mediaStreamTrackerInstance) {
        // Kill tracks safely
        mediaStreamTrackerInstance.getTracks().forEach(track => track.stop());
        mediaStreamTrackerInstance = null;
    }

    if (videoElement) {
        videoElement.srcObject = null;
    }
}


/**
 * 🪐 SOMA 2.0 IMMERSIVE SYSTEM DIALOG CONTROLLER
 * Replaces default alert() natively
 * * @param {string} title - The dialog box header
 * @param {string} message - The system alert context
 * @param {string} icon - Optional custom emoji parameter (default: ⚠️)
 */
function somaAlert(title, message, icon = '✨') {
    if (typeof playSound === 'function') playSound('click');

    if (message === undefined || message === null || message === '') {
        message = title;
        title = 'Soma OS';
    }

    const alertOverlay = document.getElementById('soma-alert-overlay');
    const alertTitle = document.getElementById('soma-alert-title');
    const alertMessage = document.getElementById('soma-alert-message');
    const alertIcon = document.getElementById('soma-alert-icon-target');

    if (!alertOverlay || !alertTitle || !alertMessage) {
        alert(message);
        return;
    }

    alertTitle.innerText = title;
    alertMessage.innerText = message;
    if (alertIcon) alertIcon.innerText = icon;

    // Trigger visual opening transition
    alertOverlay.style.display = 'flex';
    setTimeout(() => {
        alertOverlay.classList.add('soma-alert-active');
    }, 10);
}

/**
 * Closes the active Soma system alert window cleanly
 */
function closeSomaAlert() {
    if (typeof playSound === 'function') playSound('click');

    const alertOverlay = document.getElementById('soma-alert-overlay');
    if (!alertOverlay) return;

    alertOverlay.classList.remove('soma-alert-active');
    
    // Completely hide after transition finishes
    setTimeout(() => {
        if (!alertOverlay.classList.contains('soma-alert-active')) {
            alertOverlay.style.display = 'none';
        }
    }, 300);
}
const canvas = document.getElementById('soma-canvas');
const ctx = canvas.getContext('2d');
let drawing = false;

/**
 * 🎨 1. Initialize canvas size and brush settings
 */
function initPaint() {
    if (!canvas || !ctx) return;

    const container = canvas.parentElement;
    const targetW = (container && container.clientWidth) ? container.clientWidth : 700;
    const targetH = (container && container.clientHeight) ? container.clientHeight : 460;

    if (canvas.width === targetW && canvas.height === targetH) return;

    let backup = null;
    if (canvas.width > 0 && canvas.height > 0) {
        backup = document.createElement('canvas');
        backup.width = canvas.width;
        backup.height = canvas.height;
        backup.getContext('2d').drawImage(canvas, 0, 0);
    }

    canvas.width = targetW;
    canvas.height = targetH;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (backup) {
        ctx.drawImage(backup, 0, 0);
    }
}

/**
 * 🖌️ 2. Core Drawing Engine (Single, Cleaned Definition)
 */
function draw(e) {
    if (!drawing) return;

    const colorPicker = document.getElementById('paint-color');
    const sizePicker = document.getElementById('paint-size');

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Apply exact current input styles
    ctx.strokeStyle = colorPicker ? colorPicker.value : '#a29bfe';
    ctx.lineWidth = sizePicker ? sizePicker.value : 4;

    // Render path segment
    ctx.lineTo(x, y);
    ctx.stroke();

    // Advance path anchor to current cursor position
    ctx.beginPath();
    ctx.moveTo(x, y);
}

/**
 * 🕹️ 3. Precision Mouse Event Listeners
 */
if (canvas) {
    canvas.addEventListener('mousedown', (e) => {
        drawing = true;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Set explicit starting point before drawing
        ctx.beginPath();
        ctx.moveTo(x, y);
        draw(e);
    });

    canvas.addEventListener('mouseup', () => {
        drawing = false;
        ctx.beginPath();
    });

    canvas.addEventListener('mouseleave', () => {
        drawing = false;
        ctx.beginPath();
    });

    canvas.addEventListener('mousemove', draw);
}

/**
 * 🧹 4. Utility Actions
 */
function clearCanvas() {
    if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

function saveCanvas() {
    if (!canvas) return;
    const fileName = `Painting_${Date.now().toString().slice(-5)}.png`;
    canvas.toBlob(async (blob) => {
        if (!blob) return;
        const rec = {
            id: `img_${Date.now()}`,
            name: fileName,
            type: 'image',
            icon: '🎨',
            meta: 'Soma Paint Artwork',
            blob,
            createdAt: Date.now()
        };
        await idbSaveMedia(rec);
        const objUrl = getMediaObjectUrl(rec);

        if (somaFileSystem['my-space/pictures']) {
            somaFileSystem['my-space/pictures'].items.unshift({
                idbId: rec.id,
                icon: '🎨',
                name: fileName,
                type: 'image',
                content: objUrl,
                meta: 'Soma Paint Artwork'
            });
            commitFileSystem();
            if (typeof renderSomaPhotosGallery === 'function') renderSomaPhotosGallery();
            if (currentActiveDirectoryKey === 'my-space/pictures' && typeof openWindow === 'function') {
                openWindow('my-space/pictures');
            }
        }

        const link = document.createElement('a');
        link.download = fileName;
        link.href = objUrl;
        link.click();
        somaAlert('Drawing Saved', `Saved as ${fileName} in Photos.`, '🎨');
    }, 'image/png');
}

// Initial Call
initPaint();


// ==========================================
// 📋 KANBAN TASK MATRIX BOARD BUSINESS LOGIC
// ==========================================
let kanbanTasks = JSON.parse(localStorage.getItem('soma_kanban_tasks')) || [
    { id: 1, text: "Build Soma 2.0 Web OS Interface", category: "todo" },
    { id: 2, text: "Optimize GPU-Accelerated Drag Matrix", category: "inprogress" },
    { id: 3, text: "Deploy Hridaya CLI Terminal Module", category: "done" }
];

function commitKanbanTasks() {
    localStorage.setItem('soma_kanban_tasks', JSON.stringify(kanbanTasks));
}

function renderKanbanBoard() {
    const todoList = document.getElementById('kanban-list-todo');
    const inprogressList = document.getElementById('kanban-list-inprogress');
    const doneList = document.getElementById('kanban-list-done');

    if (!todoList || !inprogressList || !doneList) return;

    todoList.innerHTML = '';
    inprogressList.innerHTML = '';
    doneList.innerHTML = '';

    kanbanTasks.forEach(task => {
        const cardEl = document.createElement('div');
        cardEl.className = 'kanban-task-card';
        cardEl.innerHTML = `
            <span>${task.text}</span>
            <div class="kanban-card-actions">
                ${task.category !== 'todo' ? `<button onclick="moveKanbanTask(${task.id}, -1)">◀</button>` : ''}
                <button onclick="deleteKanbanTask(${task.id})" style="color:#ff7675;">✕</button>
                ${task.category !== 'done' ? `<button onclick="moveKanbanTask(${task.id}, 1)">▶</button>` : ''}
            </div>
        `;

        if (task.category === 'todo') todoList.appendChild(cardEl);
        if (task.category === 'inprogress') inprogressList.appendChild(cardEl);
        if (task.category === 'done') doneList.appendChild(cardEl);
    });
}

function createNewKanbanTask() {
    const inputField = document.getElementById('kanban-new-task-input');
    if (!inputField || !inputField.value.trim()) return;

    const newTask = {
        id: Date.now(),
        text: inputField.value.trim(),
        category: 'todo'
    };

    kanbanTasks.push(newTask);
    commitKanbanTasks();
    renderKanbanBoard();
    inputField.value = '';
    playSound('click');
}

function moveKanbanTask(taskId, direction) {
    const categories = ['todo', 'inprogress', 'done'];
    const task = kanbanTasks.find(t => t.id === taskId);
    if (!task) return;

    let currentIndex = categories.indexOf(task.category);
    let newIndex = currentIndex + direction;

    if (newIndex >= 0 && newIndex < categories.length) {
        task.category = categories[newIndex];
        commitKanbanTasks();
        renderKanbanBoard();
        playSound('click');
    }
}

function deleteKanbanTask(taskId) {
    kanbanTasks = kanbanTasks.filter(t => t.id !== taskId);
    commitKanbanTasks();
    renderKanbanBoard();
    playSound('clear');
}



// On System Boot, restore installed apps from LocalStorage
document.addEventListener('DOMContentLoaded', () => {
    checkInstalledApps();
    loadSavedWordDoc();
    initChessBoard();
});

// Check installed state for Word and Chess
function checkInstalledApps() {
    // Check Word
    if (localStorage.getItem('soma_app_word_installed') === 'true') {
        renderDesktopIcon('app-word', 'icon-desktop-word', '📝', 'Soma Word');
        updateStoreButtonState('word', 'Uninstall');
    }

    // Check Chess
    if (localStorage.getItem('soma_app_chess_installed') === 'true') {
        renderDesktopIcon('app-chess', 'icon-desktop-chess', '♟️', 'Soma Chess');
        updateStoreButtonState('chess', 'Uninstall');
    }

    if (localStorage.getItem('soma_app_pomodoro_installed') === 'true') {
        renderDesktopIcon('app-pomodoro', 'icon-desktop-pomodoro', '⏱️', 'Focus Timer');
        updateStoreButtonState('pomodoro', 'Uninstall');
    }

    if (localStorage.getItem('soma_app_breathe_installed') === 'true') {
        renderDesktopIcon('app-breathe', 'icon-desktop-breathe', '🧘', 'Soma Breathe');
        updateStoreButtonState('breathe', 'Uninstall');
    }
    
}

const somaAppNames = {
    chess: '2D Neon Chess',
    word: 'Soma Word Pro',
    pomodoro: 'Focus Timer',
    breathe: 'Soma Breathe'
};

const somaStoreDetails = {
    chess: {
        icon: '♟️',
        title: '2D Neon Chess',
        desc: 'Play classic chess on a crisp neon board with automatic local match saving.',
        uses: ['2-player turn-based play', 'Auto-saves board state in localStorage', 'One-click Reset Matrix']
    },
    word: {
        icon: '📝',
        title: 'Soma Word Pro',
        desc: 'Clean document writer with formatting tools, auto-save, and .txt export.',
        uses: ['Bold, Italic, Underline, Headings & Bullet Lists', 'Live word & character count', 'Auto-saves locally + Export .txt']
    },
    pomodoro: {
        icon: '⏱️',
        title: 'Focus Timer',
        desc: 'Simple Pomodoro timer with an animated progress ring to stay focused.',
        uses: ['Focus (25m), Short Break (5m), Long Break (15m)', 'Daily completed sessions counter', 'Smooth circular SVG timer ring']
    },
    breathe: {
        icon: '🧘',
        title: 'Soma Breathe',
        desc: 'Calm guided breathing visualizer to relax and reset your mind.',
        uses: ['Box Breathing (4-4-4-4)', 'Relax Breathing (4-7-8)', 'Live cycle counter & smooth orb animation']
    }
};

function openSomaStoreDetail(appKey) {
    const info = somaStoreDetails[appKey];
    const overlay = document.getElementById('store-modal-overlay');
    if (!info || !overlay) return;

    document.getElementById('store-modal-icon').innerText = info.icon;
    document.getElementById('store-modal-title').innerText = info.title;
    document.getElementById('store-modal-desc').innerText = info.desc;

    const usesEl = document.getElementById('store-modal-uses');
    if (usesEl) {
        usesEl.innerHTML = info.uses.map(u => `<li>${u}</li>`).join('');
    }

    const launchBtn = document.getElementById('store-modal-launch-btn');
    if (launchBtn) {
        const isInstalled = localStorage.getItem(`soma_app_${appKey}_installed`) === 'true';
        launchBtn.innerText = isInstalled ? 'Open App' : 'Install & Open';
        launchBtn.onclick = () => {
            closeSomaStoreModal();
            if (isInstalled) {
                openApp(`app-${appKey}`);
            } else {
                launchSomaStoreApp(appKey);
            }
        };
    }

    overlay.style.display = 'flex';
}

function closeSomaStoreModal() {
    const overlay = document.getElementById('store-modal-overlay');
    if (overlay) overlay.style.display = 'none';
}

function uninstallAppFromDesktop(appKey) {
    launchSomaStoreApp(appKey);
}

function launchSomaStoreApp(appKey) {
    const isInstalled = localStorage.getItem(`soma_app_${appKey}_installed`) === 'true';
    const btn = document.getElementById(`store-btn-${appKey}`);
    const appName = somaAppNames[appKey] || 'App';

    if (!isInstalled) {
        if (btn) {
            btn.innerText = 'Installing...';
            btn.disabled = true;
            btn.style.opacity = '0.75';
        }

        setTimeout(() => {
            localStorage.setItem(`soma_app_${appKey}_installed`, 'true');

            if (appKey === 'word') renderDesktopIcon('app-word', 'icon-desktop-word', '📝', 'Soma Word');
            else if (appKey === 'chess') renderDesktopIcon('app-chess', 'icon-desktop-chess', '♟️', 'Neon Chess');
            else if (appKey === 'pomodoro') renderDesktopIcon('app-pomodoro', 'icon-desktop-pomodoro', '⏱️', 'Focus Timer');
            else if (appKey === 'breathe') renderDesktopIcon('app-breathe', 'icon-desktop-breathe', '🧘', 'Soma Breathe');

            updateStoreButtonState(appKey, 'Uninstall');
            openApp(`app-${appKey}`);
            if (typeof playSound === 'function') playSound('click');
        }, 450);
    } else {
        const confirmUninstall = confirm(`Do you want to uninstall ${appName}?`);
        if (confirmUninstall) {
            localStorage.removeItem(`soma_app_${appKey}_installed`);
            if (appKey === 'chess') localStorage.removeItem('soma_chess_board_state');
            closeApp(`app-${appKey}`);
            removeDesktopIcon(`icon-desktop-${appKey}`);
            updateStoreButtonState(appKey, 'Get / Install');
        }
    }
}

function removeDesktopIcon(iconId) {
    const icon = document.getElementById(iconId);
    if (icon) icon.remove();
}

function updateStoreButtonState(appKey, text) {
    const btn = document.getElementById(`store-btn-${appKey}`);
    if (!btn) return;

    btn.disabled = false;
    btn.style.opacity = '1';

    if (text === 'Installed' || text === 'Uninstall') {
        btn.style.background = '#ff7675';
        btn.innerText = 'Uninstall';
    } else {
        btn.style.background = '#6c5ce7';
        btn.innerText = 'Get / Install';
    }
}

function renderDesktopIcon(appId, iconId, emoji, label) {
    if (document.getElementById(iconId)) return;
    const grid = document.querySelector('.icon-grid');
    if (!grid) return;

    const iconDiv = document.createElement('div');
    iconDiv.className = 'desktop-icon';
    iconDiv.id = iconId;
    iconDiv.onclick = () => openApp(appId);
    iconDiv.innerHTML = `
        <div class="icon-visual">${emoji}</div>
        <div class="icon-label">${label}</div>
    `;
    grid.appendChild(iconDiv);
}

/* ===================================================
   ♟️ 2D NEON CHESS ENGINE LOGIC
   =================================================== */

const initialChessBoard = [
    ["r", "n", "b", "q", "k", "b", "n", "r"],
    ["p", "p", "p", "p", "p", "p", "p", "p"],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["P", "P", "P", "P", "P", "P", "P", "P"],
    ["R", "N", "B", "Q", "K", "B", "N", "R"]
];

const chessPiecesMap = {
    'r': '♜', 'n': '♞', 'b': '♝', 'q': '♛', 'k': '♚', 'p': '♟', // Black
    'R': '♖', 'N': '♘', 'B': '♗', 'Q': '♕', 'K': '♔', 'P': '♙'  // White
};

let currentBoardState = [];
let selectedSquare = null;
let currentTurn = 'W'; // 'W' for White, 'B' for Black

function initChessBoard() {
    const savedState = localStorage.getItem('soma_chess_board_state');
    const savedTurn = localStorage.getItem('soma_chess_turn');

    currentBoardState = savedState ? JSON.parse(savedState) : JSON.parse(JSON.stringify(initialChessBoard));
    currentTurn = savedTurn || 'W';

    renderChessGrid();
}

function renderChessGrid() {
    const boardContainer = document.getElementById('chess-board');
    if (!boardContainer) return;

    boardContainer.innerHTML = '';
    document.getElementById('chess-status').innerText = `Turn: ${currentTurn === 'W' ? 'White' : 'Black'}`;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const square = document.createElement('div');
            const isLight = (r + c) % 2 === 0;
            square.className = `chess-square ${isLight ? 'light' : 'dark'}`;
            square.dataset.row = r;
            square.dataset.col = c;

            const pieceCode = currentBoardState[r][c];
            if (pieceCode) {
                const pieceSpan = document.createElement('span');
                pieceSpan.className = 'chess-piece';
                pieceSpan.innerText = chessPiecesMap[pieceCode] || '';
                // Colorize White vs Black pieces for Neon contrast
                pieceSpan.style.color = pieceCode === pieceCode.toUpperCase() ? '#00cec9' : '#fd79a8';
                square.appendChild(pieceSpan);
            }

            square.onclick = () => handleChessSquareClick(r, c);
            boardContainer.appendChild(square);
        }
    }
}

function handleChessSquareClick(row, col) {
    const piece = currentBoardState[row][col];

    if (selectedSquare) {
        const [prevR, prevC] = selectedSquare;

        // Move piece if clicking a new square
        if (prevR !== row || prevC !== col) {
            currentBoardState[row][col] = currentBoardState[prevR][prevC];
            currentBoardState[prevR][prevC] = "";
            currentTurn = currentTurn === 'W' ? 'B' : 'W';

            // Save match state in LocalStorage
            localStorage.setItem('soma_chess_board_state', JSON.stringify(currentBoardState));
            localStorage.setItem('soma_chess_turn', currentTurn);
        }

        selectedSquare = null;
        renderChessGrid();
    } else {
        // Select piece if it belongs to current player turn
        if (piece) {
            const isWhitePiece = piece === piece.toUpperCase();
            if ((currentTurn === 'W' && isWhitePiece) || (currentTurn === 'B' && !isWhitePiece)) {
                selectedSquare = [row, col];
                highlightSelectedSquare(row, col);
            }
        }
    }
}

function highlightSelectedSquare(row, col) {
    renderChessGrid();
    const squares = document.querySelectorAll('.chess-square');
    squares.forEach(sq => {
        if (parseInt(sq.dataset.row) === row && parseInt(sq.dataset.col) === col) {
            sq.classList.add('selected');
        }
    });
}

function resetChessGame() {
    currentBoardState = JSON.parse(JSON.stringify(initialChessBoard));
    currentTurn = 'W';
    localStorage.removeItem('soma_chess_board_state');
    localStorage.removeItem('soma_chess_turn');
    selectedSquare = null;
    renderChessGrid();
}

/* ===================================================
   🌙 SOMA AI (CHAT: TEXT + IMAGE + 2D VIDEO/GIF + FILE + LIVE MOON VOICE)
   =================================================== */
const SomaSpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let somaRecognition = null;
let isSomaAiListening = false;

if (SomaSpeechRec) {
    somaRecognition = new SomaSpeechRec();
    somaRecognition.continuous = false;
    somaRecognition.lang = 'en-US';
    somaRecognition.interimResults = false;

    somaRecognition.onstart = () => {
        isSomaAiListening = true;
        setSomaMoonVoiceState('listening', 'Listening... Speak now');
    };

    somaRecognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        runSomaAiPrompt(transcript, true);
    };

    somaRecognition.onerror = () => {
        isSomaAiListening = false;
        setSomaMoonVoiceState('idle', 'Could not hear clearly. Tap Moon to retry');
    };

    somaRecognition.onend = () => {
        isSomaAiListening = false;
        if (!('speechSynthesis' in window) || !window.speechSynthesis.speaking) {
            setSomaMoonVoiceState('idle', '');
        }
        updateSomaAiActionButton();
    };
}

function updateSomaAiActionButton() {
    const input = document.getElementById('soma-ai-input');
    const btn = document.getElementById('soma-ai-action-btn');
    if (!input || !btn) return;

    const hasText = input.value.trim().length > 0;
    if (hasText) {
        btn.classList.remove('moon-mode', 'listening');
        btn.classList.add('send-mode');
        btn.textContent = '➔';
        btn.title = 'Send Message';
    } else {
        btn.classList.remove('send-mode');
        btn.classList.add('moon-mode');
        if (isSomaAiListening) btn.classList.add('listening');
        btn.textContent = '🌙';
        btn.title = isSomaAiListening ? 'Stop Live Voice' : 'Start Live Voice';
    }
}

function handleSomaAiActionBtn() {
    const input = document.getElementById('soma-ai-input');
    if (input && input.value.trim().length > 0) {
        sendSomaAiMessage();
        updateSomaAiActionButton();
    } else {
        toggleSomaAiVoice();
    }
}

function stopSomaAiVoice() {
    if (somaRecognition && isSomaAiListening) {
        try { somaRecognition.stop(); } catch (e) {}
    }
    if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    isSomaAiListening = false;
    setSomaMoonVoiceState('idle', '');
}

function setSomaMoonVoiceState(mode, statusText) {
    const banner = document.getElementById('soma-ai-live-banner');
    const wave = document.getElementById('soma-ai-wave');
    const status = document.getElementById('soma-ai-voice-status');
    const actionBtn = document.getElementById('soma-ai-action-btn');

    if (status && statusText) status.innerText = statusText;
    if (actionBtn) actionBtn.classList.toggle('listening', mode === 'listening');

    if (!banner || !wave) return;

    if (mode === 'listening' || mode === 'speaking') {
        banner.classList.remove('hidden');
        wave.classList.add('active');
    } else {
        banner.classList.add('hidden');
        wave.classList.remove('active');
    }
}

function toggleSomaAiVoice() {
    if (!SomaSpeechRec) {
        addSomaChatBubble('ai', 'Live voice input is not supported in this browser. You can type below anytime!');
        return;
    }
    if (isSomaAiListening) {
        stopSomaAiVoice();
    } else {
        try {
            somaRecognition.start();
        } catch (e) {
            setSomaMoonVoiceState('idle', '');
        }
    }
}

function speakSomaAiReply(text) {
    if (!('speechSynthesis' in window)) return;
    try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 1.0;
        utter.pitch = 1.05;
        utter.onstart = () => setSomaMoonVoiceState('speaking', 'Soma AI is speaking...');
        utter.onend = () => setSomaMoonVoiceState('idle', 'Tap Moon for Live Voice');
        window.speechSynthesis.speak(utter);
    } catch (e) {
        setSomaMoonVoiceState('idle', 'Tap Moon for Live Voice');
    }
}

function addSomaChatBubble(sender, htmlContent) {
    const feed = document.getElementById('soma-ai-chat-feed');
    if (!feed) return null;

    const msgDiv = document.createElement('div');
    msgDiv.className = `soma-chat-msg ${sender}`;
    const bubble = document.createElement('div');
    bubble.className = 'soma-chat-bubble';
    bubble.innerHTML = htmlContent;
    msgDiv.appendChild(bubble);
    feed.appendChild(msgDiv);
    feed.scrollTop = feed.scrollHeight;
    return bubble;
}

function sendSomaAiMessage() {
    const input = document.getElementById('soma-ai-input');
    if (!input || !input.value.trim()) return;
    const text = input.value.trim();
    input.value = '';
    updateSomaAiActionButton();
    runSomaAiPrompt(text, false);
}

// ===================================================
// 📜 SOMA AI CHAT HISTORY & CLEAR / CLEAN CONTROLS
// ===================================================
const SOMA_AI_HISTORY_KEY = 'soma_ai_chat_sessions_v1';
const SOMA_AI_WELCOME_HTML = `Hi! I'm <b>Soma AI</b>. Ask me for <b>Text / Essays</b>, <b>Images</b> (bird, pigeon, house, tree, solar system), <b>2D Videos / GIFs</b>, or <b>Files</b>!`;

let somaAiSessions = [];
let activeSomaSessionId = null;

function loadSomaAiSessions() {
    try {
        const raw = localStorage.getItem(SOMA_AI_HISTORY_KEY);
        somaAiSessions = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(somaAiSessions)) somaAiSessions = [];
    } catch (e) {
        somaAiSessions = [];
    }
}

function saveSomaAiSessions() {
    try {
        localStorage.setItem(SOMA_AI_HISTORY_KEY, JSON.stringify(somaAiSessions.slice(0, 30)));
    } catch (e) {
        console.warn('Could not save chat history:', e);
    }
}

function getOrCreateActiveSession() {
    let session = somaAiSessions.find(s => s.id === activeSomaSessionId);
    if (!session) {
        session = {
            id: `chat_${Date.now()}`,
            title: 'New Chat',
            updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            messages: []
        };
        somaAiSessions.unshift(session);
        activeSomaSessionId = session.id;
    }
    return session;
}

function recordSomaAiMessage(sender, html, kind = 'text', meta = null) {
    const session = getOrCreateActiveSession();
    if (sender === 'user' && session.messages.length === 0) {
        const clean = html.replace(/<[^>]*>/g, '').trim();
        session.title = clean.length > 28 ? clean.slice(0, 28) + '...' : (clean || 'Chat');
    }
    session.messages.push({ sender, html, kind, meta });
    session.updatedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    saveSomaAiSessions();
    renderSomaAiHistoryList();
}

function toggleSomaAiHistory() {
    const panel = document.getElementById('soma-ai-history-sidebar');
    const btn = document.getElementById('soma-ai-history-btn');
    if (!panel) return;
    const isHidden = panel.classList.contains('hidden');
    panel.classList.toggle('hidden');
    if (btn) btn.classList.toggle('active', isHidden);
    if (isHidden) renderSomaAiHistoryList();
}

function renderSomaAiHistoryList() {
    const listEl = document.getElementById('soma-ai-history-list');
    if (!listEl) return;

    const nonEmpty = somaAiSessions.filter(s => s.messages && s.messages.length > 0);
    if (nonEmpty.length === 0) {
        listEl.innerHTML = `<div class="soma-history-empty">No chat history yet</div>`;
        return;
    }

    listEl.innerHTML = nonEmpty.map(s => `
        <div class="soma-history-item ${s.id === activeSomaSessionId ? 'active-session' : ''}" onclick="openSomaAiSession('${s.id}')">
            <div class="soma-history-meta">
                <span class="soma-history-title">💬 ${s.title}</span>
                <span class="soma-history-sub">${s.messages.length} msgs · ${s.updatedAt || ''}</span>
            </div>
            <button class="soma-history-del" title="Delete chat" onclick="event.stopPropagation(); deleteSomaAiSession('${s.id}')">✕</button>
        </div>
    `).join('');
}

function openSomaAiSession(sessionId) {
    const session = somaAiSessions.find(s => s.id === sessionId);
    if (!session) return;
    activeSomaSessionId = session.id;

    const feed = document.getElementById('soma-ai-chat-feed');
    if (!feed) return;
    feed.innerHTML = '';
    addSomaChatBubble('ai', SOMA_AI_WELCOME_HTML);

    session.messages.forEach(m => {
        const bubble = addSomaChatBubble(m.sender, m.html);
        if (m.kind === 'image' && m.meta) {
            renderChatImageWithLoader(bubble, m.meta, true);
        } else if (m.kind === 'video' && m.meta) {
            renderChatVideoWithLoader(bubble, m.meta, true);
        } else if (m.kind === 'file' && m.meta) {
            appendChatFileCard(bubble, m.meta.fileName, m.meta.content);
        }
    });

    renderSomaAiHistoryList();
}

function startNewSomaAiChat() {
    activeSomaSessionId = null;
    const feed = document.getElementById('soma-ai-chat-feed');
    if (feed) {
        feed.innerHTML = '';
        addSomaChatBubble('ai', SOMA_AI_WELCOME_HTML);
    }
    renderSomaAiHistoryList();
}

function clearCurrentSomaAiChat() {
    if (activeSomaSessionId) {
        somaAiSessions = somaAiSessions.filter(s => s.id !== activeSomaSessionId);
        saveSomaAiSessions();
    }
    startNewSomaAiChat();
    if (typeof playSound === 'function') playSound('clear');
}

function deleteSomaAiSession(sessionId) {
    somaAiSessions = somaAiSessions.filter(s => s.id !== sessionId);
    saveSomaAiSessions();
    if (activeSomaSessionId === sessionId) {
        startNewSomaAiChat();
    } else {
        renderSomaAiHistoryList();
    }
}

function clearAllSomaAiHistory() {
    somaAiSessions = [];
    activeSomaSessionId = null;
    saveSomaAiSessions();
    startNewSomaAiChat();
    if (typeof playSound === 'function') playSound('clear');
}

document.addEventListener('DOMContentLoaded', () => {
    loadSomaAiSessions();
    renderSomaAiHistoryList();
});

function runSomaAiPrompt(rawText, fromVoice = false) {
    const aiWin = document.getElementById('app-soma-ai');
    if (aiWin && (aiWin.classList.contains('hidden') || aiWin.classList.contains('minimized'))) {
        openApp('app-soma-ai');
    } else if (aiWin) {
        focusAppWindow('app-soma-ai');
    }
    addSomaChatBubble('user', rawText);
    recordSomaAiMessage('user', rawText, 'text');

    const cmd = rawText.trim().toLowerCase();

    // 1. VIDEO / 2D GIF (Canvas real-time movement + loading screen)
    if (cmd.includes('video') || cmd.includes('gif') || cmd.includes('animate') || cmd.includes('animation') || cmd.includes('moving')) {
        const subject = detectVisualSubject(cmd);
        const labelHtml = `Rendering 2D animation for <b>${subject.label}</b>...`;
        const bubble = addSomaChatBubble('ai', labelHtml);
        renderChatVideoWithLoader(bubble, subject);
        recordSomaAiMessage('ai', `2D Animation: <b>${subject.label}</b>`, 'video', subject);
        if (fromVoice) speakSomaAiReply(`Creating a 2D moving animation of ${subject.label}.`);
        return;
    }

    // 2. IMAGE / DIAGRAM (Canvas draw + loading screen)
    if (cmd.includes('image') || cmd.includes('draw') || cmd.includes('picture') || cmd.includes('diagram') || cmd.includes('paint')
        || cmd.includes('bird') || cmd.includes('pigeon') || cmd.includes('house') || cmd.includes('tree') || cmd.includes('solar')) {
        const subject = detectVisualSubject(cmd);
        const labelHtml = `Generating diagram for <b>${subject.label}</b>...`;
        const bubble = addSomaChatBubble('ai', labelHtml);
        renderChatImageWithLoader(bubble, subject);
        recordSomaAiMessage('ai', `Diagram: <b>${subject.label}</b>`, 'image', subject);
        if (fromVoice) speakSomaAiReply(`Here is your diagram of ${subject.label}.`);
        return;
    }

    // 3. FILE CREATION (Text file card in chat)
    if (cmd.includes('file') || cmd.includes('document') || cmd.includes('download')) {
        const topic = rawText.replace(/create\s+(a\s+)?file\s*(about|on|for)?/i, '').trim() || 'Soma Notes';
        const essay = buildEasyTextContent(topic);
        const fileName = `${essay.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.txt`;
        const labelHtml = `Here is your file <b>${fileName}</b>:`;
        const bubble = addSomaChatBubble('ai', labelHtml);
        appendChatFileCard(bubble, fileName, essay.body);
        recordSomaAiMessage('ai', labelHtml, 'file', { fileName, content: essay.body });
        if (fromVoice) speakSomaAiReply(`I created the file ${fileName} for you.`);
        return;
    }

    // 4. TEXT / ESSAY / GENERAL CHAT
    const replyObj = buildChatTextReply(rawText);
    addSomaChatBubble('ai', replyObj.html);
    recordSomaAiMessage('ai', replyObj.html, 'text');
    if (fromVoice) speakSomaAiReply(replyObj.spoken);
}

function detectVisualSubject(cmd) {
    if (cmd.includes('pigeon')) return { key: 'pigeon', label: 'Pigeon 🕊️' };
    if (cmd.includes('bird')) return { key: 'bird', label: 'Bird 🐦' };
    if (cmd.includes('car')) return { key: 'car', label: 'Moving Car 🚗' };
    if (cmd.includes('solar') || cmd.includes('planet') || cmd.includes('space')) return { key: 'solar', label: 'Solar System 🪐' };
    if (cmd.includes('house') || cmd.includes('home')) return { key: 'house', label: 'House 🏠' };
    if (cmd.includes('tree')) return { key: 'tree', label: 'Tree 🌳' };
    return { key: 'bird', label: 'Bird 🐦' };
}

// ===================================================
// 🎨 CANVAS IMAGE / DIAGRAM WITH LOADING SCREEN
// ===================================================
function renderChatImageWithLoader(bubble, subject, skipLoader = false) {
    if (!bubble) return;
    const card = document.createElement('div');
    card.className = 'soma-media-card';
    card.innerHTML = `
        <div class="soma-media-loader">
            <div class="soma-loader-spinner"></div>
            <span>Drawing ${subject.label} on 2D Canvas...</span>
        </div>
    `;
    bubble.appendChild(card);

    const feed = document.getElementById('soma-ai-chat-feed');
    if (feed) feed.scrollTop = feed.scrollHeight;

    setTimeout(() => {
        card.innerHTML = '';
        const c = document.createElement('canvas');
        c.width = 340;
        c.height = 220;
        c.className = 'soma-chat-canvas';
        card.appendChild(c);

        drawStaticDiagramOnCanvas(c, subject.key);

        const footer = document.createElement('div');
        footer.className = 'soma-media-footer';
        footer.innerHTML = `<span>${subject.label}</span>`;
        const dlBtn = document.createElement('button');
        dlBtn.className = 'soma-media-action-btn';
        dlBtn.innerText = '⬇ Save PNG';
        dlBtn.onclick = () => {
            const link = document.createElement('a');
            link.download = `soma_${subject.key}.png`;
            link.href = c.toDataURL('image/png');
            link.click();
        };
        footer.appendChild(dlBtn);
        card.appendChild(footer);

        if (feed) feed.scrollTop = feed.scrollHeight;
    }, skipLoader ? 0 : 1100);
}

function drawStaticDiagramOnCanvas(c, key) {
    const g = c.getContext('2d');
    const w = c.width, h = c.height;
    const cx = w / 2, cy = h / 2;

    if (key === 'pigeon' || key === 'bird') {
        const sky = g.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#dbeafe');
        sky.addColorStop(1, '#fef9c3');
        g.fillStyle = sky;
        g.fillRect(0, 0, w, h);

        // Sun
        g.fillStyle = '#fde047';
        g.beginPath();
        g.arc(w - 48, 42, 22, 0, Math.PI * 2);
        g.fill();

        // Branch
        g.strokeStyle = '#78350f';
        g.lineWidth = 7;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(40, cy + 52);
        g.quadraticCurveTo(cx, cy + 36, w - 40, cy + 48);
        g.stroke();

        // Leaves
        g.fillStyle = '#22c55e';
        g.beginPath();
        g.ellipse(w - 65, cy + 34, 14, 7, -0.4, 0, Math.PI * 2);
        g.fill();

        const isPigeon = key === 'pigeon';
        const bodyCol = isPigeon ? '#94a3b8' : '#38bdf8';
        const wingCol = isPigeon ? '#64748b' : '#0ea5e9';
        const bellyCol = isPigeon ? '#cbd5e1' : '#bae6fd';

        // Legs
        g.strokeStyle = '#f97316';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(cx - 8, cy + 20); g.lineTo(cx - 10, cy + 44);
        g.moveTo(cx + 8, cy + 20); g.lineTo(cx + 7, cy + 44);
        g.stroke();

        // Tail
        g.fillStyle = wingCol;
        g.beginPath();
        g.moveTo(cx - 32, cy + 2);
        g.lineTo(cx - 72, cy - 16);
        g.lineTo(cx - 65, cy + 12);
        g.closePath();
        g.fill();

        // Body
        g.fillStyle = bodyCol;
        g.beginPath();
        g.ellipse(cx - 2, cy + 2, 38, 26, -0.1, 0, Math.PI * 2);
        g.fill();

        // Belly
        g.fillStyle = bellyCol;
        g.beginPath();
        g.ellipse(cx + 4, cy + 10, 24, 14, 0, 0, Math.PI);
        g.fill();

        // Wing
        g.fillStyle = wingCol;
        g.beginPath();
        g.ellipse(cx - 8, cy + 2, 24, 13, -0.22, 0, Math.PI * 2);
        g.fill();

        // Head
        g.fillStyle = bodyCol;
        g.beginPath();
        g.arc(cx + 32, cy - 18, 18, 0, Math.PI * 2);
        g.fill();

        // Beak
        g.fillStyle = '#f59e0b';
        g.beginPath();
        g.moveTo(cx + 48, cy - 21);
        g.lineTo(cx + 66, cy - 16);
        g.lineTo(cx + 48, cy - 11);
        g.closePath();
        g.fill();

        // Eye
        g.fillStyle = '#0f172a';
        g.beginPath();
        g.arc(cx + 38, cy - 22, 3.2, 0, Math.PI * 2);
        g.fill();

        // Label
        g.fillStyle = '#334155';
        g.font = 'bold 12px sans-serif';
        g.fillText(isPigeon ? 'Pigeon (2D Diagram)' : 'Bird (2D Diagram)', 12, 22);
        return;
    }

    if (key === 'solar') {
        g.fillStyle = '#090d16';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#facc15';
        g.beginPath();
        g.arc(cx, cy, 24, 0, Math.PI * 2);
        g.fill();
        const orbits = [
            { r: 44, col: '#94a3b8', pr: 5, a: 0.4 },
            { r: 68, col: '#38bdf8', pr: 8, a: 2.1 },
            { r: 94, col: '#f97316', pr: 7, a: 4.2 }
        ];
        orbits.forEach(o => {
            g.strokeStyle = 'rgba(255,255,255,0.16)';
            g.lineWidth = 1;
            g.beginPath();
            g.arc(cx, cy, o.r, 0, Math.PI * 2);
            g.stroke();
            g.fillStyle = o.col;
            g.beginPath();
            g.arc(cx + Math.cos(o.a) * o.r, cy + Math.sin(o.a) * o.r, o.pr, 0, Math.PI * 2);
            g.fill();
        });
        g.fillStyle = '#e2e8f0';
        g.font = 'bold 12px sans-serif';
        g.fillText('Solar System (2D Diagram)', 12, 22);
        return;
    }

    if (key === 'house') {
        g.fillStyle = '#e0f2fe';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#86efac';
        g.fillRect(0, cy + 50, w, h);
        g.fillStyle = '#fef3c7';
        g.fillRect(cx - 55, cy - 15, 110, 68);
        g.fillStyle = '#ef4444';
        g.beginPath();
        g.moveTo(cx - 68, cy - 15);
        g.lineTo(cx, cy - 68);
        g.lineTo(cx + 68, cy - 15);
        g.closePath();
        g.fill();
        g.fillStyle = '#92400e';
        g.fillRect(cx - 14, cy + 16, 28, 37);
        return;
    }

    // Tree / Car fallback
    g.fillStyle = '#f0fdf4';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#78350f';
    g.fillRect(cx - 12, cy + 5, 24, 70);
    g.fillStyle = '#22c55e';
    g.beginPath();
    g.arc(cx, cy - 15, 45, 0, Math.PI * 2);
    g.fill();
}

// ===================================================
// 🎬 2D CANVAS VIDEO / GIF ANIMATION WITH LOADING SCREEN
// ===================================================
function renderChatVideoWithLoader(bubble, subject, skipLoader = false) {
    if (!bubble) return;
    const card = document.createElement('div');
    card.className = 'soma-media-card';
    card.innerHTML = `
        <div class="soma-media-loader">
            <div class="soma-loader-spinner"></div>
            <span>Preparing 2D Animation (${subject.label})...</span>
        </div>
    `;
    bubble.appendChild(card);

    const feed = document.getElementById('soma-ai-chat-feed');
    if (feed) feed.scrollTop = feed.scrollHeight;

    setTimeout(() => {
        card.innerHTML = '';
        const c = document.createElement('canvas');
        c.width = 340;
        c.height = 210;
        c.className = 'soma-chat-canvas';
        card.appendChild(c);

        let playing = true;
        let t = 0;

        function animateFrame() {
            if (playing && document.body.contains(c)) {
                t += 0.04;
                drawAnimated2DFrame(c, subject.key, t);
            }
            if (document.body.contains(c)) {
                requestAnimationFrame(animateFrame);
            }
        }
        requestAnimationFrame(animateFrame);

        const footer = document.createElement('div');
        footer.className = 'soma-media-footer';
        footer.innerHTML = `<span>🎬 2D Loop · ${subject.label}</span>`;
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'soma-media-action-btn';
        toggleBtn.innerText = '⏸ Pause';
        toggleBtn.onclick = () => {
            playing = !playing;
            toggleBtn.innerText = playing ? '⏸ Pause' : '▶ Play';
        };
        footer.appendChild(toggleBtn);
        card.appendChild(footer);

        if (feed) feed.scrollTop = feed.scrollHeight;
    }, skipLoader ? 0 : 1100);
}

function drawAnimated2DFrame(c, key, t) {
    const g = c.getContext('2d');
    const w = c.width, h = c.height;

    if (key === 'solar') {
        g.fillStyle = '#090d16';
        g.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2;
        g.fillStyle = '#facc15';
        g.beginPath();
        g.arc(cx, cy, 20, 0, Math.PI * 2);
        g.fill();
        [{ r: 42, col: '#94a3b8', pr: 5, spd: 1.5 }, { r: 68, col: '#38bdf8', pr: 8, spd: 1.0 }, { r: 92, col: '#f97316', pr: 6, spd: 0.65 }]
            .forEach(o => {
                g.strokeStyle = 'rgba(255,255,255,0.14)';
                g.beginPath(); g.arc(cx, cy, o.r, 0, Math.PI * 2); g.stroke();
                g.fillStyle = o.col;
                g.beginPath();
                g.arc(cx + Math.cos(t * o.spd) * o.r, cy + Math.sin(t * o.spd) * o.r, o.pr, 0, Math.PI * 2);
                g.fill();
            });
        return;
    }

    if (key === 'car') {
        g.fillStyle = '#bae6fd';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#475569';
        g.fillRect(0, h - 55, w, 55);
        const x = ((t * 55) % (w + 110)) - 90;
        const y = h - 85;
        g.fillStyle = '#ef4444';
        g.fillRect(x, y, 80, 26);
        g.fillRect(x + 14, y - 18, 48, 20);
        g.fillStyle = '#0f172a';
        g.beginPath(); g.arc(x + 18, y + 28, 10, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(x + 62, y + 28, 10, 0, Math.PI * 2); g.fill();
        return;
    }

    // Default: Flying Bird / Pigeon 2D Animation
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#93c5fd');
    sky.addColorStop(1, '#fef3c7');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);

    // Moving clouds
    g.fillStyle = 'rgba(255,255,255,0.8)';
    const cloudX = w - ((t * 20) % (w + 120));
    g.beginPath(); g.arc(cloudX, 42, 18, 0, Math.PI * 2); g.arc(cloudX + 18, 38, 22, 0, Math.PI * 2); g.arc(cloudX + 38, 42, 16, 0, Math.PI * 2); g.fill();

    // Bird position & wing flap
    const bx = ((t * 48) % (w + 100)) - 50;
    const by = h / 2 + Math.sin(t * 2.5) * 14;
    const flap = Math.sin(t * 9) * 18;
    const isPigeon = key === 'pigeon';

    // Body
    g.fillStyle = isPigeon ? '#94a3b8' : '#0ea5e9';
    g.beginPath();
    g.ellipse(bx, by, 22, 13, 0, 0, Math.PI * 2);
    g.fill();

    // Head + Beak
    g.beginPath(); g.arc(bx + 20, by - 8, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f59e0b';
    g.beginPath(); g.moveTo(bx + 29, by - 10); g.lineTo(bx + 40, by - 7); g.lineTo(bx + 29, by - 4); g.closePath(); g.fill();

    // Flapping Wing
    g.fillStyle = isPigeon ? '#64748b' : '#38bdf8';
    g.beginPath();
    g.moveTo(bx - 6, by - 2);
    g.quadraticCurveTo(bx - 12, by - 26 + flap, bx + 10, by - 2);
    g.fill();
}

// ===================================================
// 📄 FILE CARD & 📝 TEXT / ESSAY HELPERS
// ===================================================
function appendChatFileCard(bubble, fileName, contentText) {
    if (!bubble) return;
    const card = document.createElement('div');
    card.className = 'soma-file-card';
    card.innerHTML = `
        <div class="soma-file-card-top">
            <span>📄 ${fileName}</span>
        </div>
        <div class="soma-file-preview">${contentText}</div>
    `;
    const dlBtn = document.createElement('button');
    dlBtn.className = 'soma-media-action-btn';
    dlBtn.style.alignSelf = 'flex-start';
    dlBtn.innerText = '⬇ Download File';
    dlBtn.onclick = () => {
        const blob = new Blob([contentText], { type: 'text/plain' });
        const link = document.createElement('a');
        link.download = fileName;
        link.href = URL.createObjectURL(blob);
        link.click();
    };
    card.appendChild(dlBtn);
    bubble.appendChild(card);
}

function buildEasyTextContent(topic) {
    const clean = (topic || 'Nature').trim();
    const t = clean.toLowerCase();
    if (t.includes('nature')) {
        return {
            title: 'The Beauty of Nature',
            body: 'Nature includes the trees, rivers, sky, and animals around us. It gives us fresh air, clean water, and peace of mind. Protecting nature by planting trees and keeping our surroundings clean helps everyone live a healthier life.'
        };
    }
    if (t.includes('space')) {
        return {
            title: 'Wonders of Space',
            body: 'Space is the vast universe beyond Earth, filled with stars, planets, moons, and galaxies. Exploring space helps us understand how our solar system works and inspires new technology on Earth.'
        };
    }
    const cap = clean.charAt(0).toUpperCase() + clean.slice(1);
    return {
        title: cap,
        body: `${cap} is an interesting topic that helps us learn new ideas and solve everyday problems. Keeping things simple and clear makes ${clean} easy for anyone to understand and enjoy.`
    };
}

function buildChatTextReply(rawText) {
    const cmd = rawText.trim().toLowerCase();
    if (cmd.includes('essay') || cmd.includes('write')) {
        const topic = rawText.replace(/write\s+(an\s+)?(easy\s+)?essay\s*(about|on)?/i, '').trim() || 'Nature';
        const essay = buildEasyTextContent(topic);
        return {
            html: `<b>${essay.title}</b><br><br>${essay.body}`,
            spoken: `${essay.title}. ${essay.body}`
        };
    }
    if (cmd.includes('time')) {
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return { html: `The current time is <b>${nowStr}</b>.`, spoken: `The current time is ${nowStr}.` };
    }
    if (cmd.includes('hello') || cmd.includes('hi') || cmd.includes('hey')) {
        return {
            html: 'Hello! Ask me for <b>text/essays</b>, <b>canvas images</b> (bird, pigeon, solar system), <b>2D animations</b>, or <b>files</b>.',
            spoken: 'Hello! How can I help you today?'
        };
    }
    const info = buildEasyTextContent(rawText);
    return {
        html: `<b>${info.title}</b><br>${info.body}`,
        spoken: info.body
    };
}

/* ===================================================
   🎛️ SOMA CONTROL CENTER LOGIC
   =================================================== */

let isFocusMode = false;
let isCyberGlow = true;

// 1. Focus Mode Toggle (Hides taskbar distraction / darkens desktop background)
function toggleFocusMode() {
    isFocusMode = !isFocusMode;
    const box = document.getElementById('toggle-focus-box');
    const text = document.getElementById('focus-status-text');

    if (isFocusMode) {
        if (box) box.style.background = "rgba(0, 206, 201, 0.2)";
        if (box) box.style.borderColor = "#00cec9";
        if (text) text.innerText = "Enabled (Focused)";
        document.body.classList.add('soma-focus-active');
    } else {
        if (box) box.style.background = "rgba(255,255,255,0.05)";
        if (box) box.style.borderColor = "rgba(255,255,255,0.1)";
        if (text) text.innerText = "Disabled";
        document.body.classList.remove('soma-focus-active');
    }
}

// 2. Cyber Glow Theme Effect Toggle
function toggleCyberGlow() {
    isCyberGlow = !isCyberGlow;
    const box = document.getElementById('toggle-theme-box');
    const text = document.getElementById('glow-status-text');

    if (isCyberGlow) {
        if (box) box.style.background = "rgba(108, 92, 231, 0.2)";
        if (box) box.style.borderColor = "#6c5ce7";
        if (text) text.innerText = "Active";
        document.documentElement.style.setProperty('--glow-opacity', '1');
    } else {
        if (box) box.style.background = "rgba(255,255,255,0.05)";
        if (box) box.style.borderColor = "rgba(255,255,255,0.1)";
        if (text) text.innerText = "Disabled";
        document.documentElement.style.setProperty('--glow-opacity', '0.2');
    }
}

// 3. Audio Level Control
function adjustSystemVolume(val) {
    if (typeof speakResponse === 'function' && val === "0") {
        speakResponse("Muted system sounds.");
    }
}

// 4. Reset OS Local Storage safely
function clearSomaStorage() {
    if (confirm("Are you sure you want to reset local storage? This will reset app installs and saved text.")) {
        localStorage.clear();
        alert("Soma OS Local Storage reset. Reloading system...");
        location.reload();
    }
}
/* --- 🌐 SOMA CUSTOM BROWSER CONTROLLER --- */

function goSomaHome() {
    const homeView = document.getElementById('soma-browser-home');
    const iframeView = document.getElementById('soma-iframe');
    const urlBar = document.getElementById('browser-url-bar');

    if (homeView) homeView.classList.remove('hidden');
    if (iframeView) {
        iframeView.classList.add('hidden');
        iframeView.src = 'about:blank';
    }
    if (urlBar) urlBar.value = 'soma://home';
}

function executeHomeSearch() {
    const searchInput = document.getElementById('soma-home-search-input');
    if (!searchInput) return;

    const query = searchInput.value.trim();
    if (query) {
        loadWebPage(query);
    }
}

function navigateSomaBrowser() {
    const urlBar = document.getElementById('browser-url-bar');
    if (!urlBar) return;

    const query = urlBar.value.trim();
    if (query === 'soma://home' || query === '') {
        goSomaHome();
    } else {
        loadWebPage(query);
    }
}

function loadWebPage(query) {
    const homeView = document.getElementById('soma-browser-home');
    const iframeView = document.getElementById('soma-iframe');
    const urlBar = document.getElementById('browser-url-bar');

    let targetUrl = '';

    if (query.startsWith('http://') || query.startsWith('https://')) {
        targetUrl = query;
    } else if (query.includes('.') && !query.includes(' ')) {
        targetUrl = 'https://' + query;
    } else {
        // Embed-safe search engine fallback (Wikipedia Knowledge Engine)
        targetUrl = `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(query)}`;
    }

    if (urlBar) urlBar.value = targetUrl;

    if (homeView) homeView.classList.add('hidden');
    if (iframeView) {
        iframeView.classList.remove('hidden');
        iframeView.src = targetUrl;
    }
}

function openBookmark(url) {
    loadWebPage(url);
}

function reloadSomaBrowser() {
    const iframeView = document.getElementById('soma-iframe');
    if (iframeView && !iframeView.classList.contains('hidden')) {
        iframeView.src = iframeView.src;
    }
}

function openInExternalTab() {
    const urlBar = document.getElementById('browser-url-bar');
    if (urlBar && urlBar.value && urlBar.value !== 'soma://home') {
        window.open(urlBar.value, '_blank');
    }
}



// ── SERVICE WORKER ──
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }

// ============================================================================
// 📝 SOMA WORD PRO ENGINE
// ============================================================================
function loadSavedWordDoc() {
    const canvasEl = document.getElementById('word-editor-canvas');
    const titleEl = document.getElementById('word-doc-title');
    if (!canvasEl) return;

    const savedTitle = localStorage.getItem('soma_word_title');
    const savedHtml = localStorage.getItem('soma_word_content');
    if (titleEl && savedTitle) titleEl.value = savedTitle;
    if (savedHtml) canvasEl.innerHTML = savedHtml;
    updateWordStats();
}

function formatWordText(cmd) {
    document.execCommand(cmd, false, null);
    document.getElementById('word-editor-canvas')?.focus();
}

function formatWordBlock(tag) {
    document.execCommand('formatBlock', false, tag);
    document.getElementById('word-editor-canvas')?.focus();
}

function updateWordStats() {
    const canvasEl = document.getElementById('word-editor-canvas');
    const statsEl = document.getElementById('word-stats');
    if (!canvasEl || !statsEl) return;

    const text = (canvasEl.innerText || '').trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = text.length;
    statsEl.innerText = `${words} words · ${chars} chars`;
}

function saveWordDocument(silent = false) {
    const canvasEl = document.getElementById('word-editor-canvas');
    const titleEl = document.getElementById('word-doc-title');
    const statusEl = document.getElementById('word-save-status');
    if (!canvasEl) return;

    localStorage.setItem('soma_word_title', titleEl ? titleEl.value.trim() : '');
    localStorage.setItem('soma_word_content', canvasEl.innerHTML);
    if (statusEl) {
        statusEl.innerText = silent ? 'Auto-saved' : `Saved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    updateWordStats();
}

function clearWordDocument() {
    const canvasEl = document.getElementById('word-editor-canvas');
    if (!canvasEl) return;
    canvasEl.innerHTML = '';
    saveWordDocument(true);
    canvasEl.focus();
}

function downloadWordDocument() {
    const canvasEl = document.getElementById('word-editor-canvas');
    const titleEl = document.getElementById('word-doc-title');
    if (!canvasEl) return;
    const title = (titleEl?.value.trim() || 'Soma_Document').replace(/[^a-z0-9_-]+/gi, '_');
    const blob = new Blob([canvasEl.innerText || ''], { type: 'text/plain' });
    const link = document.createElement('a');
    link.download = `${title}.txt`;
    link.href = URL.createObjectURL(blob);
    link.click();
}

// ============================================================================
// ⏱️ FOCUS TIMER (POMODORO) ENGINE
// ============================================================================
let pomoTotalSeconds = 25 * 60;
let pomoRemainingSeconds = 25 * 60;
let pomoInterval = null;
let pomoRunning = false;
let pomoSessionsDone = parseInt(localStorage.getItem('soma_pomo_sessions') || '0', 10);
const POMO_RING_CIRC = 490.09;

function renderPomodoroUI() {
    const disp = document.getElementById('pomo-timer-display');
    const ring = document.getElementById('pomo-ring-progress');
    const sessionsEl = document.getElementById('pomo-sessions-count');
    if (disp) {
        const m = Math.floor(pomoRemainingSeconds / 60);
        const s = pomoRemainingSeconds % 60;
        disp.innerText = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    if (ring) {
        const pct = pomoTotalSeconds > 0 ? pomoRemainingSeconds / pomoTotalSeconds : 0;
        ring.style.strokeDashoffset = String(POMO_RING_CIRC * (1 - pct));
    }
    if (sessionsEl) sessionsEl.innerText = String(pomoSessionsDone);
}

function setPomodoroMode(mode, minutes) {
    if (pomoInterval) { clearInterval(pomoInterval); pomoInterval = null; }
    pomoRunning = false;
    pomoTotalSeconds = minutes * 60;
    pomoRemainingSeconds = pomoTotalSeconds;

    document.querySelectorAll('#app-pomodoro .soma-pomo-mode').forEach(b => b.classList.remove('active'));
    document.getElementById(`pomo-tab-${mode}`)?.classList.add('active');

    const labelEl = document.getElementById('pomo-mode');
    const btnEl = document.getElementById('pomo-toggle-btn');
    if (labelEl) labelEl.innerText = mode === 'focus' ? 'Focus Session' : (mode === 'short' ? 'Short Break' : 'Long Break');
    if (btnEl) btnEl.innerText = mode === 'focus' ? '▶ Start Focus' : '▶ Start Break';
    renderPomodoroUI();
}

function togglePomodoroTimer() {
    const btnEl = document.getElementById('pomo-toggle-btn');
    if (pomoRunning) {
        clearInterval(pomoInterval);
        pomoInterval = null;
        pomoRunning = false;
        if (btnEl) btnEl.innerText = '▶ Resume';
        return;
    }
    pomoRunning = true;
    if (btnEl) btnEl.innerText = '⏸ Pause';
    pomoInterval = setInterval(() => {
        if (pomoRemainingSeconds > 0) {
            pomoRemainingSeconds--;
            renderPomodoroUI();
        } else {
            clearInterval(pomoInterval);
            pomoInterval = null;
            pomoRunning = false;
            pomoSessionsDone++;
            localStorage.setItem('soma_pomo_sessions', String(pomoSessionsDone));
            if (btnEl) btnEl.innerText = '▶ Start Again';
            renderPomodoroUI();
            if (typeof somaAlert === 'function') somaAlert('Time Up!', 'Great job! Take a quick breath or start your next session.', '⏱️');
        }
    }, 1000);
}

function resetPomodoroTimer() {
    if (pomoInterval) { clearInterval(pomoInterval); pomoInterval = null; }
    pomoRunning = false;
    pomoRemainingSeconds = pomoTotalSeconds;
    const btnEl = document.getElementById('pomo-toggle-btn');
    if (btnEl) btnEl.innerText = '▶ Start';
    renderPomodoroUI();
}

document.addEventListener('DOMContentLoaded', renderPomodoroUI);

// ============================================================================
// 🧘 SOMA BREATHE ENGINE
// ============================================================================
let breatheRunning = false;
let breatheTimeout = null;
let breathePattern = 'box';
let breatheCycles = 0;

function setBreathePattern(pat) {
    breathePattern = pat;
    document.getElementById('breathe-pat-box')?.classList.toggle('active', pat === 'box');
    document.getElementById('breathe-pat-relax')?.classList.toggle('active', pat === 'relax');
    if (breatheRunning) toggleBreatheSession();
}

function toggleBreatheSession() {
    const btn = document.getElementById('breathe-btn');
    const label = document.getElementById('breathe-label');
    const sub = document.getElementById('breathe-sub');
    const orb = document.getElementById('breathe-circle');
    const halo = document.getElementById('breathe-halo');

    if (breatheRunning) {
        breatheRunning = false;
        clearTimeout(breatheTimeout);
        if (btn) btn.innerText = '▶ Begin Breathing';
        if (label) label.innerText = 'Ready';
        if (sub) sub.innerText = 'Tap Begin to start';
        if (orb) orb.style.transform = 'scale(1)';
        if (halo) halo.style.transform = 'scale(1)';
        return;
    }

    breatheRunning = true;
    if (btn) btn.innerText = '■ Stop';

    const steps = breathePattern === 'box'
        ? [
            { text: 'Inhale', sec: 4, scale: 1.48 },
            { text: 'Hold', sec: 4, scale: 1.48 },
            { text: 'Exhale', sec: 4, scale: 1.0 },
            { text: 'Rest', sec: 4, scale: 1.0 }
        ]
        : [
            { text: 'Inhale', sec: 4, scale: 1.5 },
            { text: 'Hold', sec: 7, scale: 1.5 },
            { text: 'Exhale', sec: 8, scale: 1.0 }
        ];

    let stepIdx = 0;
    function runStep() {
        if (!breatheRunning) return;
        const st = steps[stepIdx];
        if (label) label.innerText = st.text;
        if (sub) sub.innerText = `${st.sec} seconds`;
        if (orb) {
            orb.style.transitionDuration = `${st.sec}s`;
            orb.style.transform = `scale(${st.scale})`;
        }
        if (halo) {
            halo.style.transitionDuration = `${st.sec}s`;
            halo.style.transform = `scale(${st.scale * 1.08})`;
        }

        breatheTimeout = setTimeout(() => {
            stepIdx++;
            if (stepIdx >= steps.length) {
                stepIdx = 0;
                breatheCycles++;
                const cycEl = document.getElementById('breathe-cycles-count');
                if (cycEl) cycEl.innerText = String(breatheCycles);
            }
            runStep();
        }, st.sec * 1000);
    }

    runStep();
}

// ============================================================================
// ↘️ OPTION A: SMOOTH BOTTOM-RIGHT RESIZE HANDLE ON EVERY APP WINDOW
// ============================================================================
let somaResizeState = {
    win: null,
    startX: 0,
    startY: 0,
    startW: 0,
    startH: 0,
    rectLeft: 0,
    rectTop: 0
};

function startSomaWindowResize(e, win) {
    if (!win || win.classList.contains('maximized')) return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof focusAppWindow === 'function') focusAppWindow(win.id);

    const rect = win.getBoundingClientRect();
    somaResizeState = {
        win,
        startX: e.clientX,
        startY: e.clientY,
        startW: rect.width,
        startH: rect.height,
        rectLeft: rect.left,
        rectTop: rect.top
    };

    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', performSomaWindowResize);
    document.addEventListener('mouseup', stopSomaWindowResize);
}

function performSomaWindowResize(e) {
    const { win, startX, startY, startW, startH, rectLeft, rectTop } = somaResizeState;
    if (!win) return;

    const minW = 260;
    const minH = 200;

    const nextW = Math.max(startW + (e.clientX - startX), minW);
    const nextH = Math.max(startH + (e.clientY - startY), minH);

    win.style.width = `${nextW}px`;
    win.style.height = `${nextH}px`;

    if (win.id === 'app-paint' && typeof initPaint === 'function') {
        initPaint();
    }
}

function stopSomaWindowResize() {
    somaResizeState.win = null;
    document.body.style.userSelect = '';
    document.removeEventListener('mousemove', performSomaWindowResize);
    document.removeEventListener('mouseup', stopSomaWindowResize);
}

function attachSomaResizeHandles() {
    document.querySelectorAll('.window').forEach(win => {
        if (win.querySelector('.soma-resize-handle')) return;
        const handle = document.createElement('div');
        handle.className = 'soma-resize-handle';
        handle.title = 'Resize Window';
        handle.addEventListener('mousedown', (e) => startSomaWindowResize(e, win));
        win.appendChild(handle);
    });
}

document.addEventListener('DOMContentLoaded', attachSomaResizeHandles);
