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
let _lastSomaSoundAt = 0;
let _lastSomaSoundType = '';

function playSound(type) {
    const now = Date.now();
    if (type === _lastSomaSoundType && (now - _lastSomaSoundAt) < 110) return;
    _lastSomaSoundAt = now;
    _lastSomaSoundType = type;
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

// Step 1: Single Unified Boot Flow
// First run: Boot Animation -> Setup Wizard -> Lock Screen -> Login -> Desktop
// Later runs: Boot Animation -> Lock Screen -> Login -> Desktop
function showSomaLockScreenOnly() {
    const wiz = document.getElementById('setup-wizard-screen');
    const auth = document.getElementById('system-auth-layer');
    const lock = document.getElementById('lock-screen');
    const login = document.getElementById('login-screen');
    if (wiz) {
        wiz.classList.add('wizard-hidden');
        wiz.style.opacity = '0';
        wiz.style.display = 'none';
    }
    if (auth) {
        auth.classList.remove('hidden-auth');
        auth.style.display = 'flex';
        auth.style.opacity = '1';
        auth.style.transform = 'scale(1)';
        auth.style.visibility = 'visible';
    }
    if (lock) {
        lock.classList.remove('screen-hidden');
        lock.style.transform = 'translateY(0)';
        lock.style.opacity = '1';
    }
    if (login) {
        login.classList.add('screen-hidden');
        login.style.transform = '';
    }
    if (typeof applySavedProfileCredentials === 'function') applySavedProfileCredentials();
}

// Prepare target screen immediately underneath #boot-screen so #desktop NEVER flashes!
function prepareInitialSomaGate() {
    const setupDone = localStorage.getItem('soma_identity_configured') === 'true'
        || localStorage.getItem('soma_profile_established') === 'true'
        || localStorage.getItem('soma-setup-done') === 'true';
    if (setupDone) {
        showSomaLockScreenOnly();
    } else {
        const wiz = document.getElementById('setup-wizard-screen');
        const auth = document.getElementById('system-auth-layer');
        if (auth) {
            auth.classList.add('hidden-auth');
            auth.style.display = 'none';
        }
        if (wiz) {
            wiz.style.display = 'flex';
            wiz.classList.remove('wizard-hidden');
            wiz.style.opacity = '1';
        }
    }
}
prepareInitialSomaGate();

setTimeout(() => {
    prepareInitialSomaGate();
    if (bootScreen) bootScreen.style.opacity = '0';
    setTimeout(() => {
        if (bootScreen) {
            bootScreen.style.visibility = 'hidden';
            bootScreen.style.display = 'none';
        }
    }, 650);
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
        { key: 'china', tz: 'Asia/Shanghai' },
        { key: 'dubai', tz: 'Asia/Dubai' },
        { key: 'sg', tz: 'Asia/Singapore' },
        { key: 'sydney', tz: 'Australia/Sydney' },
        { key: 'paris', tz: 'Europe/Paris' }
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

    // Auto-unsnap if dragging a snapped window
    if (targetWin.classList.contains('snap-left') || targetWin.classList.contains('snap-right')) {
        targetWin.classList.remove('snap-left', 'snap-right');
        const prevW = targetWin.getAttribute('data-pre-snap-w');
        const prevH = targetWin.getAttribute('data-pre-snap-h');
        if (prevW) targetWin.style.width = prevW;
        if (prevH) targetWin.style.height = prevH;
        const rectW = targetWin.getBoundingClientRect().width || 600;
        const newLeft = Math.max(0, Math.min(window.innerWidth - rectW, e.clientX - rectW / 2));
        targetWin.style.left = `${newLeft}px`;
        targetWin.style.top = `${Math.max(0, e.clientY - 22)}px`;
        targetWin.style.transform = 'none';
        targetWin.setAttribute('data-soma-x', '0');
        targetWin.setAttribute('data-soma-y', '0');
    }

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

    // 2-pane edge snap preview detection (does NOT clamp free dragging)
    updateSomaSnapPreview(e.clientX);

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

    const draggedWin = somaDragMatrix.targetElement;
    const snapSide = _somaPendingSnapSide;
    hideSomaSnapPreview();

    somaDragMatrix.isDragging = false;
    somaDragMatrix.targetElement = null;

    if (draggedWin && snapSide) {
        applySomaWindowSnap(draggedWin, snapSide);
    }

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
        if (typeof resetPhotoViewer === 'function') resetPhotoViewer(true);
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
function openWindow(spaceKey, silent = false) {
    currentActiveDirectoryKey = spaceKey;
    if (!silent && typeof playSound === 'function') playSound('click');
    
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

    // Inject live C: Drive storage bar when viewing Computer root
    if (spaceKey === 'computer') {
        const cCard = gridEl.querySelector('.file-card[data-name*="System Partition C"]');
        if (cCard && !cCard.querySelector('.c-drive-progress')) {
            cCard.insertAdjacentHTML('beforeend', `
                <div class="c-drive-progress">
                    <div class="esc-bar"><div id="c-drive-bar-fill" class="esc-bar-fill"></div></div>
                    <div id="c-drive-bar-label" class="esc-label">Calculating...</div>
                </div>
            `);
        }
    }
    if (typeof updateExplorerStorageUI === 'function') updateExplorerStorageUI();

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
    const stripEl = document.getElementById('notepad-tabs-strip');
    if (!stripEl) return;

    const docs = somaFileSystem['my-space/documents']?.items?.filter(i => i.type === 'file') || [];
    if (docs.length === 0) {
        stripEl.innerHTML = `<div class="notepad-tab active-note"><span class="notepad-tab-name">📝 New Note</span></div>`;
        return;
    }

    stripEl.innerHTML = docs.map(item => {
        const isActive = activeNotepadFileRef === item.name;
        const safeName = encodeURIComponent(item.name);
        const label = item.name.replace(/\.txt$/i, '');
        return `
            <div class="notepad-tab ${isActive ? 'active-note' : ''}" onclick="openNoteInNotepad(decodeURIComponent('${safeName}'), 'my-space/documents')" title="${item.name}">
                <span class="notepad-tab-name">📝 ${label}</span>
                <button class="notepad-tab-close" title="Delete Note" onclick="event.stopPropagation(); deleteNotepadFile(decodeURIComponent('${safeName}'))">✕</button>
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
        openWindow(currentActiveDirectoryKey, true);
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
}


function restoreFileExplorerFromTray() {
    const windowEl = document.getElementById('system-window');
    windowEl.classList.remove('minimized-state');
    restoreApp('system-window');
}

function closeFileExplorerWindow() {
    document.getElementById('system-window').classList.remove('minimized-state');
    closeApp('system-window');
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
        'app-weather':'🌤️',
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
    // Disable transitions for one frame so Light/Dark switches instantly with zero lag
    document.body.classList.add('soma-theme-switching');
    const isDark = document.body.classList.toggle('dark-theme');
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            document.body.classList.remove('soma-theme-switching');
        });
    });
    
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
let activeVideoSampleAnimId = null;
let activeVideoSampleKey = null;
let activeVideoSampleTime = 0;
let activeVideoSamplePlaying = false;

const SOMA_VIDEO_SAMPLES = [
    { key: 'orbital', name: 'Orbital Glow Loop', sizeLabel: 'Studio 2D Loop' },
    { key: 'sunset', name: 'Horizon Wave Loop', sizeLabel: 'Studio 2D Loop' }
];

function drawVideoSampleFrame(canvasEl, key, t) {
    if (!canvasEl) return;
    const g = canvasEl.getContext('2d');
    const w = canvasEl.width, h = canvasEl.height;

    if (key === 'orbital') {
        g.fillStyle = '#090d16';
        g.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2;
        g.fillStyle = '#a29bfe';
        g.beginPath(); g.arc(cx, cy, 32, 0, Math.PI * 2); g.fill();
        [{ r: 85, col: '#00cec9', pr: 9, spd: 1.2 }, { r: 135, col: '#fd79a8', pr: 12, spd: 0.75 }, { r: 185, col: '#fde68a', pr: 8, spd: 0.5 }]
            .forEach(o => {
                g.strokeStyle = 'rgba(255,255,255,0.12)';
                g.lineWidth = 1.5;
                g.beginPath(); g.arc(cx, cy, o.r, 0, Math.PI * 2); g.stroke();
                g.fillStyle = o.col;
                g.beginPath(); g.arc(cx + Math.cos(t * o.spd) * o.r, cy + Math.sin(t * o.spd) * o.r, o.pr, 0, Math.PI * 2); g.fill();
            });
        return;
    }

    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#ff758c');
    sky.addColorStop(0.55, '#ffb3c6');
    sky.addColorStop(1, '#312e81');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fef08a';
    g.beginPath(); g.arc(w / 2, h * 0.52 + Math.sin(t * 0.8) * 10, 44, 0, Math.PI * 2); g.fill();
    for (let layer = 0; layer < 3; layer++) {
        g.fillStyle = layer === 0 ? 'rgba(30,27,75,0.45)' : layer === 1 ? 'rgba(30,27,75,0.7)' : 'rgba(15,23,42,0.92)';
        g.beginPath();
        g.moveTo(0, h);
        for (let x = 0; x <= w; x += 20) {
            const y = h * (0.64 + layer * 0.08) + Math.sin(x * 0.015 + t * (1 + layer * 0.35) + layer) * 14;
            g.lineTo(x, y);
        }
        g.lineTo(w, h);
        g.closePath();
        g.fill();
    }
}

function getSomaVideoList() {
    if (typeof somaFileSystem === 'undefined' || !somaFileSystem['my-space/videos']?.items) return [];
    return somaFileSystem['my-space/videos'].items
        .filter(i => i.type === 'video' && i.content)
        .map(i => ({
            idbId: i.idbId || null,
            isSample: false,
            name: i.name,
            sizeLabel: i.meta || 'Recorded Video',
            url: i.content
        }));
}

function renderSomaVideoRecents() {
    const grid = document.getElementById('soma-video-recents-grid');
    const countPill = document.getElementById('soma-video-count-pill');
    if (!grid) return;

    const videos = getSomaVideoList();
    if (countPill) countPill.innerText = String(videos.length);

    let htmlStr = '';
    if (videos.length === 0) {
        htmlStr += `
            <div class="soma-video-empty-card">
                <div>
                    <div style="font-weight:700;font-size:0.9rem;color:var(--text-color);">No recorded videos yet</div>
                    <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">Switch Camera to Video mode to save real clips here.</div>
                </div>
                <button class="soma-photos-action-pill" onclick="openCameraApp('app-camera'); setCameraMode('video');">🎬 Record Now</button>
            </div>
        `;
    } else {
        htmlStr += videos.map(v => {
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

    if (videos.length === 0) {
        htmlStr += SOMA_VIDEO_SAMPLES.map(s => `
            <div class="soma-video-card" onclick="playSomaCanvasSample('${s.key}', '${s.name}')">
                <div class="soma-video-thumb" style="background: #0f172a;">
                    <canvas class="soma-sample-thumb-canvas" data-sample-key="${s.key}" width="320" height="200" style="width:100%;height:100%;display:block;"></canvas>
                    <span class="soma-video-sample-badge">Sample</span>
                    <div class="soma-video-play-circle">▶</div>
                </div>
                <div class="soma-video-card-name">${s.name}</div>
                <div class="soma-video-card-meta">${s.sizeLabel}</div>
            </div>
        `).join('');
    }

    grid.innerHTML = htmlStr;
    grid.querySelectorAll('.soma-sample-thumb-canvas').forEach(c => {
        drawVideoSampleFrame(c, c.getAttribute('data-sample-key'), 1.2);
    });
}

function stopSampleVideoLoop() {
    if (activeVideoSampleAnimId) {
        cancelAnimationFrame(activeVideoSampleAnimId);
        activeVideoSampleAnimId = null;
    }
    activeVideoSamplePlaying = false;
    activeVideoSampleKey = null;
}

function playSomaCanvasSample(key, name) {
    stopSampleVideoLoop();
    const recentsView = document.getElementById('soma-video-recents-view');
    const playerView = document.getElementById('soma-video-player-view');
    const videoEl = document.getElementById('video-player-render-target');
    const canvasEl = document.getElementById('video-canvas-sample-target');
    const titleEl = document.getElementById('soma-video-playing-name');
    const headerEl = document.getElementById('video-header-title');
    const playIcon = document.getElementById('video-play-icon');
    const durEl = document.getElementById('video-time-duration');

    if (recentsView) recentsView.style.display = 'none';
    if (playerView) playerView.style.display = 'flex';
    if (titleEl) titleEl.innerText = name;
    if (headerEl) headerEl.innerText = `Soma Cinema · ${name}`;
    if (videoEl) { videoEl.pause(); videoEl.style.display = 'none'; }
    if (canvasEl) canvasEl.style.display = 'block';
    if (durEl) durEl.innerText = '∞ Loop';

    activeVideoSampleKey = key;
    activeVideoSampleTime = 0;
    activeVideoSamplePlaying = true;
    isVideoPlaying = true;
    if (playIcon) playIcon.className = 'fas fa-pause';

    function tick() {
        if (!activeVideoSampleKey) return;
        if (activeVideoSamplePlaying) {
            activeVideoSampleTime += 0.03;
            drawVideoSampleFrame(canvasEl, activeVideoSampleKey, activeVideoSampleTime);
            const curEl = document.getElementById('video-time-current');
            const slider = document.getElementById('video-progress-slider');
            if (curEl) curEl.innerText = formatTimeSeconds(activeVideoSampleTime);
            if (slider) slider.value = (activeVideoSampleTime * 6) % 100;
        }
        activeVideoSampleAnimId = requestAnimationFrame(tick);
    }
    tick();
}

function playSomaRecentVideo(encodedUrl, encodedName) {
    stopSampleVideoLoop();
    const url = decodeURIComponent(encodedUrl);
    const name = decodeURIComponent(encodedName);

    const recentsView = document.getElementById('soma-video-recents-view');
    const playerView = document.getElementById('soma-video-player-view');
    const videoEl = document.getElementById('video-player-render-target');
    const canvasEl = document.getElementById('video-canvas-sample-target');
    const titleEl = document.getElementById('soma-video-playing-name');
    const headerEl = document.getElementById('video-header-title');
    const playIcon = document.getElementById('video-play-icon');

    if (recentsView) recentsView.style.display = 'none';
    if (playerView) playerView.style.display = 'flex';
    if (canvasEl) canvasEl.style.display = 'none';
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
    stopSampleVideoLoop();
    const recentsView = document.getElementById('soma-video-recents-view');
    const playerView = document.getElementById('soma-video-player-view');
    const videoEl = document.getElementById('video-player-render-target');
    const canvasEl = document.getElementById('video-canvas-sample-target');
    const headerEl = document.getElementById('video-header-title');
    const playIcon = document.getElementById('video-play-icon');

    if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
        videoEl.style.display = 'none';
    }
    if (canvasEl) canvasEl.style.display = 'none';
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
    const playIcon = document.getElementById('video-play-icon');
    if (activeVideoSampleKey) {
        activeVideoSamplePlaying = !activeVideoSamplePlaying;
        isVideoPlaying = activeVideoSamplePlaying;
        if (playIcon) playIcon.className = activeVideoSamplePlaying ? 'fas fa-pause' : 'fas fa-play';
        return;
    }
    const videoEl = document.getElementById('video-player-render-target');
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
let snakeDirection = { x: 1, y: 0 };
let snakePendingDir = { x: 1, y: 0 };
let snakeTargetFood = { x: 0, y: 0 };
let snakeCurrentScore = 0;
let isSnakeGameActive = false;
let isSnakePaused = false;
let snakeBaseSpeed = 120;
let snakeCurrentSpeed = 120;
let snakeHighScore = parseInt(localStorage.getItem('soma-snake-highscore')) || 0;

function syncSnakeScoreboard() {
    const sc = document.getElementById('snake-score');
    const hs = document.getElementById('snake-highscore');
    if (sc) sc.innerText = String(snakeCurrentScore);
    if (hs) hs.innerText = String(snakeHighScore);
}

function setSnakeSpeed(msVal) {
    const parsed = parseInt(msVal, 10);
    if (!Number.isFinite(parsed) || parsed < 40) return;
    snakeBaseSpeed = parsed;
    snakeCurrentSpeed = parsed;
    if (isSnakeGameActive && !isSnakePaused) {
        clearInterval(snakeGameTimer);
        snakeGameTimer = setInterval(processSnakeEngineTick, snakeCurrentSpeed);
    }
}

function setSnakeDirection(dx, dy) {
    if (!isSnakeGameActive || isSnakePaused) return;
    if (dx === -snakeDirection.x && dy === -snakeDirection.y) return;
    snakePendingDir = { x: dx, y: dy };
}

function toggleSnakePause() {
    if (!isSnakeGameActive) return;
    isSnakePaused = !isSnakePaused;
    const pauseBtn = document.getElementById('snake-pause-btn');
    const overlay = document.getElementById('snake-overlay');
    const title = document.getElementById('snake-overlay-title');
    const sub = document.getElementById('snake-overlay-sub');
    const startBtn = document.getElementById('snake-start-btn');

    if (isSnakePaused) {
        clearInterval(snakeGameTimer);
        if (pauseBtn) pauseBtn.innerText = '▶ Resume';
        if (title) title.innerText = 'Paused';
        if (sub) sub.innerText = 'Press Space or Resume to continue';
        if (startBtn) { startBtn.innerText = '▶ Resume'; startBtn.onclick = toggleSnakePause; }
        if (overlay) overlay.classList.remove('hidden');
    } else {
        if (pauseBtn) pauseBtn.innerText = '⏸ Pause';
        if (overlay) overlay.classList.add('hidden');
        if (startBtn) { startBtn.innerText = '▶ Play Again'; startBtn.onclick = initializeSnakeGame; }
        snakeGameTimer = setInterval(processSnakeEngineTick, snakeCurrentSpeed);
    }
}

function initializeSnakeGame() {
    snakeCanvas = document.getElementById('snakeCanvas');
    if (!snakeCanvas) return;
    snakeCtx = snakeCanvas.getContext('2d');

    clearInterval(snakeGameTimer);
    const speedSel = document.getElementById('snake-speed-select');
    snakeBaseSpeed = speedSel ? (parseInt(speedSel.value, 10) || 120) : 120;
    snakeCurrentSpeed = snakeBaseSpeed;
    snakeBody = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    snakeDirection = { x: 1, y: 0 };
    snakePendingDir = { x: 1, y: 0 };
    snakeCurrentScore = 0;
    isSnakeGameActive = true;
    isSnakePaused = false;

    syncSnakeScoreboard();
    spawnSnakeFood();

    const overlay = document.getElementById('snake-overlay');
    const pauseBtn = document.getElementById('snake-pause-btn');
    if (overlay) overlay.classList.add('hidden');
    if (pauseBtn) {
        pauseBtn.disabled = false;
        pauseBtn.innerText = '⏸ Pause';
    }

    document.removeEventListener('keydown', captureSnakeKeyControls);
    document.addEventListener('keydown', captureSnakeKeyControls);

    renderSnakeFrame();
    snakeGameTimer = setInterval(processSnakeEngineTick, snakeCurrentSpeed);
}

function captureSnakeKeyControls(e) {
    const win = document.getElementById('app-game');
    if (!win || win.classList.contains('hidden')) return;

    if (e.key === ' ') {
        if (isSnakeGameActive) {
            e.preventDefault();
            toggleSnakePause();
        }
        return;
    }
    if (!isSnakeGameActive || isSnakePaused) return;

    if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') { e.preventDefault(); setSnakeDirection(0, -1); }
    else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') { e.preventDefault(); setSnakeDirection(0, 1); }
    else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { e.preventDefault(); setSnakeDirection(-1, 0); }
    else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { e.preventDefault(); setSnakeDirection(1, 0); }
}

function spawnSnakeFood() {
    if (!snakeCanvas) return;
    const cells = snakeCanvas.width / snakeGridSize;
    let placed = false;
    while (!placed) {
        const fx = Math.floor(Math.random() * cells);
        const fy = Math.floor(Math.random() * cells);
        if (!snakeBody.some(s => s.x === fx && s.y === fy)) {
            snakeTargetFood = { x: fx, y: fy };
            placed = true;
        }
    }
}

function processSnakeEngineTick() {
    if (!isSnakeGameActive || isSnakePaused || !snakeCanvas) return;
    snakeDirection = { ...snakePendingDir };
    const maxIndex = snakeCanvas.width / snakeGridSize;
    const newHead = {
        x: snakeBody[0].x + snakeDirection.x,
        y: snakeBody[0].y + snakeDirection.y
    };

    if (newHead.x < 0 || newHead.x >= maxIndex || newHead.y < 0 || newHead.y >= maxIndex) {
        triggerSnakeGameOver();
        return;
    }
    if (snakeBody.some(cell => cell.x === newHead.x && cell.y === newHead.y)) {
        triggerSnakeGameOver();
        return;
    }

    snakeBody.unshift(newHead);

    if (newHead.x === snakeTargetFood.x && newHead.y === snakeTargetFood.y) {
        snakeCurrentScore += 10;
        if (snakeCurrentScore > snakeHighScore) {
            snakeHighScore = snakeCurrentScore;
            localStorage.setItem('soma-snake-highscore', String(snakeHighScore));
        }
        syncSnakeScoreboard();
        spawnSnakeFood();
        if (typeof playSound === 'function') playSound('click');

        // Gentle speed-up every 50 points
        const nextSpeed = Math.max(58, snakeBaseSpeed - Math.floor(snakeCurrentScore / 50) * 6);
        if (nextSpeed !== snakeCurrentSpeed) {
            snakeCurrentSpeed = nextSpeed;
            clearInterval(snakeGameTimer);
            snakeGameTimer = setInterval(processSnakeEngineTick, snakeCurrentSpeed);
        }
    } else {
        snakeBody.pop();
    }

    renderSnakeFrame();
}

function renderSnakeFrame() {
    if (!snakeCtx || !snakeCanvas) return;
    const w = snakeCanvas.width, h = snakeCanvas.height;
    const g = snakeCtx;

    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, w, h);

    // Subtle grid
    g.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    g.lineWidth = 1;
    for (let i = 0; i <= w; i += snakeGridSize) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
        g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
    }

    // Pulsing food
    const pulse = Math.sin(Date.now() * 0.008) * 1.4;
    const fx = snakeTargetFood.x * snakeGridSize + snakeGridSize / 2;
    const fy = snakeTargetFood.y * snakeGridSize + snakeGridSize / 2;
    g.save();
    g.shadowColor = '#f43f5e';
    g.shadowBlur = 12;
    g.fillStyle = '#fb7185';
    g.beginPath();
    g.arc(fx, fy, Math.max(4, snakeGridSize * 0.38 + pulse), 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Rounded glowing snake segments
    snakeBody.forEach((seg, idx) => {
        const x = seg.x * snakeGridSize + 1.5;
        const y = seg.y * snakeGridSize + 1.5;
        const sz = snakeGridSize - 3;
        g.save();
        if (idx === 0) {
            g.fillStyle = '#34d399';
            g.shadowColor = '#10b981';
            g.shadowBlur = 10;
        } else {
            g.fillStyle = idx % 2 === 0 ? '#10b981' : '#059669';
        }
        g.beginPath();
        if (g.roundRect) g.roundRect(x, y, sz, sz, 4);
        else g.rect(x, y, sz, sz);
        g.fill();
        g.restore();
    });
}

function triggerSnakeGameOver() {
    clearInterval(snakeGameTimer);
    isSnakeGameActive = false;
    isSnakePaused = false;
    document.removeEventListener('keydown', captureSnakeKeyControls);

    const overlay = document.getElementById('snake-overlay');
    const title = document.getElementById('snake-overlay-title');
    const sub = document.getElementById('snake-overlay-sub');
    const startBtn = document.getElementById('snake-start-btn');
    const pauseBtn = document.getElementById('snake-pause-btn');

    if (title) title.innerText = 'Game Over';
    if (sub) sub.innerText = `Score: ${snakeCurrentScore} · Best: ${snakeHighScore}`;
    if (startBtn) {
        startBtn.innerText = '↻ Play Again';
        startBtn.onclick = initializeSnakeGame;
    }
    if (pauseBtn) {
        pauseBtn.disabled = true;
        pauseBtn.innerText = '⏸ Pause';
    }
    if (overlay) overlay.classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', syncSnakeScoreboard);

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
        el.style.backgroundSize = 'cover';
        el.style.backgroundPosition = 'center center';
        el.style.backgroundRepeat = 'no-repeat';
        el.style.backgroundAttachment = 'fixed';
    });
}


function restoreDefaultWallpaper() {
    localStorage.removeItem('soma-wallpaper');
    localStorage.setItem('soma-wallpaper-mode', 'default');
    const desktopEl = document.getElementById('desktop');
    const lockOverlay = document.getElementById('system-auth-layer');
    [desktopEl, lockOverlay].forEach(el => {
        if (!el) return;
        el.style.background = '';
        el.style.backgroundImage = '';
        el.style.backgroundSize = '';
        el.style.backgroundPosition = '';
        el.style.backgroundRepeat = '';
        el.style.backgroundAttachment = '';
    });
    document.querySelectorAll('.wp-card').forEach(c => c.classList.remove('active-wp'));
    if (typeof playSound === 'function') playSound('click');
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
    
    if (false) { /* handled by unified boot flow */
        applySavedProfileCredentials();
        const authLayer = document.getElementById('system-auth-layer');
        if (authLayer) authLayer.classList.remove('hidden-auth');
    } else { /* handled by unified boot flow */ }
    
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

function goSetupStep(step) {
    const p1 = document.getElementById('panel-welcome');
    const p2 = document.getElementById('panel-user');
    const d1 = document.getElementById('wiz-dot-1');
    const d2 = document.getElementById('wiz-dot-2');
    if (step === 2) {
        if (p1) p1.classList.remove('active-panel');
        if (p2) p2.classList.add('active-panel');
        if (d1) d1.classList.remove('active');
        if (d2) d2.classList.add('active');
        setTimeout(() => document.getElementById('setup-username-input')?.focus(), 80);
    } else {
        if (p2) p2.classList.remove('active-panel');
        if (p1) p1.classList.add('active-panel');
        if (d2) d2.classList.remove('active');
        if (d1) d1.classList.add('active');
    }
    if (typeof playSound === 'function') playSound('click');
}

function selectWizardEmoji(emoji, btnElement) {
    selectedWizardAvatar = emoji;
    const hiddenInput = document.getElementById('setup-selected-emoji');
    if (hiddenInput) hiddenInput.value = emoji;
    document.querySelectorAll('.soma-wiz-emojis .wizard-emoji-btn').forEach(b => {
        b.classList.remove('active');
        b.style.background = '';
        b.style.borderColor = '';
    });
    if (btnElement) btnElement.classList.add('active');
}
// ============================================================================
// 🪐 SOMA 2.0 HUMAN-CENTRIC STATE ENGINE LOGIC
// ============================================================================

let activeWizardPanelIndex = 1;

/**
 * Handles sliding focus across step panels with responsive safety boundaries
 */
function navigateSoma2Wizard(step) {
    const p1 = document.getElementById('panel-user');
    const p2 = document.getElementById('panel-theme');
    const d1 = document.getElementById('dot-step-1');
    const d2 = document.getElementById('dot-step-2');

    if (step === 2) {
        const nameInput = document.getElementById('setup-username-input');
        if (nameInput && !nameInput.value.trim()) {
            nameInput.focus();
            nameInput.style.borderColor = '#f43f5e';
            return;
        }
        if (nameInput) nameInput.style.borderColor = '';
        if (p1) p1.classList.remove('active-panel');
        if (p2) p2.classList.add('active-panel');
        if (d1) d1.classList.remove('active');
        if (d2) d2.classList.add('active');
        syncWizardThemeCards();
    } else {
        if (p2) p2.classList.remove('active-panel');
        if (p1) p1.classList.add('active-panel');
        if (d2) d2.classList.remove('active');
        if (d1) d1.classList.add('active');
    }
    if (typeof playSound === 'function') playSound('click');
}

function selectWizardTheme(mode) {
    const wantsDark = mode === 'dark';
    const isDark = document.body.classList.contains('dark-theme') || document.body.classList.contains('dark-mode');
    if (wantsDark !== isDark && typeof toggleTheme === 'function') {
        toggleTheme();
    }
    localStorage.setItem('soma-theme', wantsDark ? 'dark' : 'light');
    syncWizardThemeCards();
}

function syncWizardThemeCards() {
    const isDark = document.body.classList.contains('dark-theme') || document.body.classList.contains('dark-mode') || localStorage.getItem('soma-theme') === 'dark';
    const lightBtn = document.getElementById('wiz-theme-light');
    const darkBtn = document.getElementById('wiz-theme-dark');
    if (lightBtn) lightBtn.classList.toggle('active', !isDark);
    if (darkBtn) darkBtn.classList.toggle('active', isDark);
}

function provisionSoma2IdentityNode() {
    const nameInput = document.getElementById('setup-username-input');
    const emojiInput = document.getElementById('setup-selected-emoji');
    const finalName = (nameInput?.value || '').trim() || 'Soma User';
    const finalAvatar = (emojiInput?.value || '').trim() || '👨‍💻';

    localStorage.setItem('soma_username', finalName);
    localStorage.setItem('soma_avatar', finalAvatar);
    localStorage.setItem('soma-user-name', finalName);
    localStorage.setItem('soma-setup-done', 'true');
    localStorage.setItem('soma_setup_complete', 'true');
    localStorage.setItem('soma_profile_established', 'true');
    localStorage.setItem('soma_identity_configured', 'true');

    if (typeof applySavedProfileCredentials === 'function') applySavedProfileCredentials();
    if (typeof syncStartMenuUser === 'function') syncStartMenuUser();
    if (typeof syncBrowserProfileAvatar === 'function') syncBrowserProfileAvatar();
    if (typeof updateSystemInterfaceIdentityLabels === 'function') updateSystemInterfaceIdentityLabels(finalName);

    showSomaLockScreenOnly();
    if (typeof playSound === 'function') playSound('click');
}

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

    // Unified boot routing handled in Step 1 after #boot-screen fades out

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

let _somaBuiltInPhotoSamples = null;

function getSomaBuiltInPhotoSamples() {
    if (_somaBuiltInPhotoSamples) return _somaBuiltInPhotoSamples;

    function makeCanvasArt(drawFn, name) {
        const c = document.createElement('canvas');
        c.width = 640;
        c.height = 480;
        drawFn(c.getContext('2d'), c.width, c.height);
        return { idbId: null, isSample: true, name, url: c.toDataURL('image/png') };
    }

    _somaBuiltInPhotoSamples = [
        makeCanvasArt((g, w, h) => {
            const bg = g.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#0f172a');
            bg.addColorStop(0.55, '#312e81');
            bg.addColorStop(1, '#0d9488');
            g.fillStyle = bg;
            g.fillRect(0, 0, w, h);
            g.fillStyle = '#fde68a';
            g.beginPath(); g.arc(w * 0.78, h * 0.24, 42, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#1e1b4b';
            g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.68); g.quadraticCurveTo(w * 0.28, h * 0.45, w * 0.56, h * 0.72); g.quadraticCurveTo(w * 0.8, h * 0.52, w, h * 0.7); g.lineTo(w, h); g.closePath(); g.fill();
            g.fillStyle = 'rgba(255,255,255,0.75)';
            [[90,80],[180,120],[270,60],[390,95],[480,150],[560,70]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,2,0,Math.PI*2);g.fill();});
        }, 'Aurora Peaks'),

        makeCanvasArt((g, w, h) => {
            const bg = g.createLinearGradient(0, 0, w, h);
            bg.addColorStop(0, '#ffe5ec');
            bg.addColorStop(0.5, '#ffb3c6');
            bg.addColorStop(1, '#a29bfe');
            g.fillStyle = bg;
            g.fillRect(0, 0, w, h);
            g.fillStyle = 'rgba(255,255,255,0.85)';
            g.beginPath(); g.arc(w * 0.5, h * 0.48, 86, 0, Math.PI * 2); g.fill();
            g.fillStyle = 'rgba(255,255,255,0.35)';
            g.beginPath(); g.arc(w * 0.5, h * 0.48, 128, 0, Math.PI * 2); g.fill();
            g.fillStyle = 'rgba(74,53,56,0.12)';
            g.fillRect(0, h * 0.66, w, h * 0.34);
        }, 'Blossom Dawn'),

        makeCanvasArt((g, w, h) => {
            const bg = g.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#ff758c');
            bg.addColorStop(0.55, '#ff9a9e');
            bg.addColorStop(1, '#2b1c1e');
            g.fillStyle = bg;
            g.fillRect(0, 0, w, h);
            g.fillStyle = '#fef08a';
            g.beginPath(); g.arc(w * 0.5, h * 0.62, 64, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#1f1416';
            g.fillRect(0, h * 0.65, w, h * 0.35);
            g.fillStyle = 'rgba(254,240,138,0.3)';
            g.fillRect(w * 0.34, h * 0.68, w * 0.32, 6);
            g.fillRect(w * 0.4, h * 0.72, w * 0.2, 4);
        }, 'Warm Horizon')
    ];

    return _somaBuiltInPhotoSamples;
}

function getSomaPhotoList() {
    const userPhotos = (typeof somaFileSystem !== 'undefined' && somaFileSystem['my-space/pictures']?.items)
        ? somaFileSystem['my-space/pictures'].items
            .filter(i => i.type === 'image' && i.content)
            .map(i => ({ idbId: i.idbId || null, isSample: false, name: i.name, url: i.content }))
        : [];
    return userPhotos;
}

let currentViewedPhotoUrl = null;
let currentViewedPhotoName = null;
let currentViewedPhotoIsSample = false;

function renderSomaPhotosGallery() {
    const recentsRow = document.getElementById('soma-recents-row');
    const allRow = document.getElementById('soma-all-photos-row');
    const allHeading = document.getElementById('soma-all-photos-heading');
    const countPill = document.getElementById('soma-photo-count-pill');
    if (!recentsRow || !allRow) return;

    const userPhotos = getSomaPhotoList();
    const samples = getSomaBuiltInPhotoSamples();
    const displayPhotos = userPhotos.length > 0 ? userPhotos : samples;

    if (countPill) countPill.innerText = String(userPhotos.length);
    if (allHeading) allHeading.innerText = userPhotos.length > 0 ? `All Photos (${userPhotos.length})` : 'Built-in Gallery Samples';

    const makeTile = (p) => {
        const safeUrl = encodeURIComponent(p.url);
        const safeName = encodeURIComponent(p.name);
        const sampleFlag = p.isSample ? 'true' : 'false';
        const badgeHtml = p.isSample ? '<span class="soma-photo-sample-tag">Sample</span>' : '';
        const delBtn = p.isSample ? '' : `<button class="soma-photo-del-badge" title="Delete Photo" onclick="event.stopPropagation(); deletePhotoByUrl('${safeUrl}', '${safeName}')">✕</button>`;
        return `
            <div class="soma-photo-tile" onclick="openSomaPhotoFromEncoded('${safeUrl}', '${safeName}', ${sampleFlag})" title="${p.name}">
                <img src="${p.url}" alt="${p.name}" loading="lazy" />
                ${badgeHtml}
                ${delBtn}
                <div class="soma-photo-caption">${p.name}</div>
            </div>
        `;
    };

    if (userPhotos.length === 0) {
        recentsRow.innerHTML = `
            <div class="soma-photos-empty-card">
                <div>
                    <div style="font-weight:700;font-size:0.9rem;color:var(--text-color);">No personal photos yet</div>
                    <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">Snap one in Camera or draw in Paint to fill your Recents.</div>
                </div>
                <button class="soma-photos-action-pill" onclick="openCameraApp('app-camera')">📸 Take Photo</button>
            </div>
        `;
        allRow.innerHTML = samples.map(makeTile).join('');
    } else {
        recentsRow.innerHTML = userPhotos.slice(0, 4).map(makeTile).join('');
        allRow.innerHTML = displayPhotos.map(makeTile).join('');
    }
}

function openSomaPhotoFromEncoded(encodedUrl, encodedName, isSample = false) {
    loadSelectedPhotoAsset(decodeURIComponent(encodedUrl), decodeURIComponent(encodedName), isSample);
}

function loadSelectedPhotoAsset(imgUrlPath, titleName = 'Photo', isSample = false) {
    if (typeof playSound === 'function') playSound('click');

    currentViewedPhotoUrl = imgUrlPath;
    currentViewedPhotoName = titleName;
    currentViewedPhotoIsSample = isSample;

    const gallery = document.getElementById('photo-gallery-grid');
    const stage = document.getElementById('photo-stage-wrapper');
    const img = document.getElementById('pic-viewer-render-target');
    const toolbar = document.getElementById('photo-toolbar-matrix');
    const headerTitle = document.getElementById('photo-header-title');
    const delBtn = document.getElementById('photo-viewer-delete-btn');

    photoScaleFactor = 1.0;
    photoRotationDegrees = 0;

    if (headerTitle) headerTitle.innerText = `Photos · ${titleName}`;
    if (img) {
        img.style.transform = 'scale(1) rotate(0deg)';
        img.src = imgUrlPath;
        img.style.display = 'block';
    }
    if (delBtn) delBtn.style.display = isSample ? 'none' : 'inline-flex';
    if (gallery) gallery.style.display = 'none';
    if (stage) stage.style.display = 'flex';
    if (toolbar) toolbar.style.display = 'flex';
}

function downloadCurrentViewedPhoto() {
    if (!currentViewedPhotoUrl) return;
    const link = document.createElement('a');
    link.download = `${(currentViewedPhotoName || 'soma_photo').replace(/[^a-z0-9._-]+/gi, '_')}.png`;
    link.href = currentViewedPhotoUrl;
    link.click();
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
        openWindow('my-space/pictures', true);
    }
}

function deleteCurrentViewedPhoto() {
    if (!currentViewedPhotoUrl || currentViewedPhotoIsSample) return;
    deletePhotoByUrl(encodeURIComponent(currentViewedPhotoUrl), encodeURIComponent(currentViewedPhotoName || ''));
    resetPhotoViewer();
}

function resetPhotoViewer(silent = false) {
    if (!silent && typeof playSound === 'function') playSound('click');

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
                openWindow('my-space/videos', true);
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

function recordSomaAiMessage(sender, html, kind = 'text', meta = null, msgId = null) {
    const session = getOrCreateActiveSession();
    if (sender === 'user' && session.messages.length === 0) {
        const clean = html.replace(/<[^>]*>/g, '').trim();
        session.title = clean.length > 28 ? clean.slice(0, 28) + '...' : (clean || 'Chat');
    }
    const id = msgId || `m_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    session.messages.push({ msgId: id, sender, html, kind, meta });
    session.updatedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    saveSomaAiSessions();
    renderSomaAiHistoryList();
    return id;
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
            renderChatImageWithLoader(bubble, m.meta, true, m.msgId);
        } else if (m.kind === 'video' && m.meta) {
            renderChatVideoWithLoader(bubble, m.meta, true, m.msgId);
        } else if (m.kind === 'file' && m.meta) {
            appendChatFileCard(bubble, m.meta.fileName, m.meta.content);
        }
    });

    renderSomaAiHistoryList();
    closeSomaAiSidebarIfCompact();
}

function startNewSomaAiChat() {
    activeSomaSessionId = null;
    _somaActiveRng = Math.random;
    const feed = document.getElementById('soma-ai-chat-feed');
    if (feed) {
        feed.innerHTML = '';
        addSomaChatBubble('ai', SOMA_AI_WELCOME_HTML);
    }
    renderSomaAiHistoryList();
    closeSomaAiSidebarIfCompact();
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

async function fetchSomaWikiOverview(query) {
    const clean = (query || '').trim();
    if (!clean) return null;

    if (clean.toLowerCase().includes('soma os')) {
        return {
            title: 'Soma OS',
            extract: 'Soma OS is a lightweight web-based desktop operating system built with HTML, CSS, and JavaScript. It runs in your browser with localStorage and IndexedDB storage, featuring window controls, Soma AI, Camera, Photos, Video Player, Audio Studio, Notepad, Paint, Calendar, Tasks, and Soma Browser.',
            url: 'https://github.com/Mohith933/SomaOS'
        };
    }

    try {
        const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=1&utf8=&format=json&origin=*&srsearch=${encodeURIComponent(clean)}`;
        const srResp = await fetch(searchUrl);
        if (!srResp.ok) return null;
        const srData = await srResp.json();
        const hit = srData?.query?.search?.[0];
        if (!hit) return null;

        const sumResp = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`);
        if (!sumResp.ok) return null;
        const sumData = await sumResp.json();
        if (!sumData?.extract) return null;

        return {
            title: sumData.title || hit.title,
            extract: sumData.extract,
            url: sumData?.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`
        };
    } catch (e) {
        return null;
    }
}

function extractSomaVisualTopic(rawText) {
    return (rawText || '')
        .replace(/\b(create|generate|make|draw|show|render|build|give me|please|an?|the|dynamic|new|another|version|of|about|for|image|picture|diagram|paint|video|gif|animate|animation|moving|remix)\b/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function getLastSomaVisualMessage(kindHint = null) {
    if (!activeSomaSessionId) return null;
    const session = somaAiSessions.find(s => s.id === activeSomaSessionId);
    if (!session || !session.messages) return null;
    for (let i = session.messages.length - 1; i >= 0; i--) {
        const m = session.messages[i];
        if ((m.kind === 'image' || m.kind === 'video') && m.meta) {
            if (!kindHint || m.kind === kindHint) return m;
        }
    }
    return null;
}

async function runSomaAiPrompt(rawText, fromVoice = false) {
    const aiWin = document.getElementById('app-soma-ai');
    if (aiWin && (aiWin.classList.contains('hidden') || aiWin.classList.contains('minimized'))) {
        openApp('app-soma-ai');
    } else if (aiWin) {
        focusAppWindow('app-soma-ai');
    }
    addSomaChatBubble('user', rawText);
    recordSomaAiMessage('user', rawText, 'text');

    const cmd = rawText.trim().toLowerCase();
    const isRemixCmd = /\b(remix|another version|new version|regenerate)\b/i.test(cmd);

    // 0. TEXT-ONLY REMIX (creates a NEW message, leaving old saved messages untouched)
    if (isRemixCmd) {
        const wantsVideo = cmd.includes('video') || cmd.includes('gif') || cmd.includes('animate') || cmd.includes('animation');
        const wantsImage = cmd.includes('image') || cmd.includes('draw') || cmd.includes('picture') || cmd.includes('diagram');
        const prev = getLastSomaVisualMessage(wantsVideo ? 'video' : (wantsImage ? 'image' : null));
        const customTopic = extractSomaVisualTopic(rawText);

        _somaActiveRng = Math.random;
        if (wantsVideo || (!wantsImage && prev && prev.kind === 'video')) {
            const subject = customTopic ? detectVisualSubject(cmd, customTopic) : (prev ? { key: prev.meta.key, label: prev.meta.label, topic: prev.meta.topic } : detectVisualSubject(cmd, rawText));
            const cfg = makeDynamicVideoConfig(subject.key);
            const meta = { ...subject, cfg };
            const bubble = addSomaChatBubble('ai', `Rendering remixed 2D animation for <b>${subject.label}</b>...`);
            const msgId = recordSomaAiMessage('ai', `2D Animation (Remix): <b>${subject.label}</b>`, 'video', meta);
            renderChatVideoWithLoader(bubble, meta, false, msgId);
            if (fromVoice) speakSomaAiReply(`Created a new animation version of ${subject.label}.`);
            return;
        }
        if (wantsImage || (prev && prev.kind === 'image')) {
            const subject = customTopic ? detectVisualSubject(cmd, customTopic) : (prev ? { key: prev.meta.key, label: prev.meta.label, topic: prev.meta.topic } : detectVisualSubject(cmd, rawText));
            const seed = Math.floor(Math.random() * 1000000000) + 1;
            const meta = { ...subject, seed };
            const bubble = addSomaChatBubble('ai', `Drawing remixed visual for <b>${subject.label}</b>...`);
            const msgId = recordSomaAiMessage('ai', `Visual (Remix): <b>${subject.label}</b>`, 'image', meta);
            renderChatImageWithLoader(bubble, meta, false, msgId);
            if (fromVoice) speakSomaAiReply(`Created a new visual version of ${subject.label}.`);
            return;
        }
    }

    // 1. VIDEO / 2D GIF (Lock exact cfg so reopened chats never change)
    if (cmd.includes('video') || cmd.includes('gif') || cmd.includes('animate') || cmd.includes('animation') || cmd.includes('moving')) {
        _somaActiveRng = Math.random;
        const subject = detectVisualSubject(cmd, rawText);
        const cfg = makeDynamicVideoConfig(subject.key);
        const meta = { ...subject, cfg };
        const labelHtml = `Rendering 2D animation for <b>${subject.label}</b>...`;
        const bubble = addSomaChatBubble('ai', labelHtml);
        const msgId = recordSomaAiMessage('ai', `2D Animation: <b>${subject.label}</b>`, 'video', meta);
        renderChatVideoWithLoader(bubble, meta, false, msgId);
        if (fromVoice) speakSomaAiReply(`Creating a 2D animation of ${subject.label}.`);
        return;
    }

    // 2. IMAGE / DIAGRAM (Lock exact seed so reopened chats never change)
    if (cmd.includes('image') || cmd.includes('draw') || cmd.includes('picture') || cmd.includes('diagram') || cmd.includes('paint')
        || cmd.includes('poster') || cmd.includes('chart') || cmd.includes('graph') || cmd.includes('landscape') || cmd.includes('sunrise')
        || cmd.includes('sunset') || cmd.includes('ocean') || cmd.includes('city') || cmd.includes('skyline')
        || cmd.includes('bird') || cmd.includes('pigeon') || cmd.includes('house') || cmd.includes('tree') || cmd.includes('solar')) {
        _somaActiveRng = Math.random;
        const subject = detectVisualSubject(cmd, rawText);
        const seed = Math.floor(Math.random() * 1000000000) + 1;
        const meta = { ...subject, seed };
        const labelHtml = `Generating visual for <b>${subject.label}</b>...`;
        const bubble = addSomaChatBubble('ai', labelHtml);
        const msgId = recordSomaAiMessage('ai', `Visual: <b>${subject.label}</b>`, 'image', meta);
        renderChatImageWithLoader(bubble, meta, false, msgId);
        if (fromVoice) speakSomaAiReply(`Here is a visual of ${subject.label}.`);
        return;
    }

    // 3. FILE CREATION (Live Wikipedia summary -> saved to My Space/Documents + Notepad)
    if (cmd.includes('file') || cmd.includes('document') || cmd.includes('download')) {
        const topic = rawText.replace(/create\s+(a\s+)?(text\s+)?file\s*(about|on|for)?/i, '').trim() || 'Soma Notes';
        const bubble = addSomaChatBubble('ai', `📄 <i>Creating file for "${topic}"...</i>`);
        const wiki = await fetchSomaWikiOverview(topic);
        const fallback = buildEasyTextContent(topic);
        const title = wiki ? wiki.title : fallback.title;
        const bodyText = wiki
            ? `${wiki.title}\n\n${wiki.extract}\n\nSource: ${wiki.url}`
            : fallback.body;
        const fileName = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.txt`;

        // Save directly into My Space -> Documents (shows up in File Window & Notepad tabs)
        if (typeof somaFileSystem !== 'undefined' && somaFileSystem['my-space/documents']) {
            const existing = somaFileSystem['my-space/documents'].items.find(i => i.name === fileName);
            if (existing) {
                existing.content = bodyText;
            } else {
                somaFileSystem['my-space/documents'].items.unshift({
                    icon: '📝',
                    name: fileName,
                    type: 'file',
                    content: bodyText,
                    meta: 'Saved by Soma AI'
                });
            }
            if (typeof commitFileSystem === 'function') commitFileSystem();
            if (typeof renderNotepadFilesList === 'function') renderNotepadFilesList();
            if (typeof openWindow === 'function' && currentActiveDirectoryKey === 'my-space/documents' && !document.getElementById('system-window')?.classList.contains('hidden')) {
                openWindow('my-space/documents', true);
            }
        }

        const labelHtml = `Saved <b>${fileName}</b> to <b>My Space → Documents</b>:`;
        if (bubble) bubble.innerHTML = labelHtml;
        appendChatFileCard(bubble, fileName, bodyText);
        recordSomaAiMessage('ai', labelHtml, 'file', { fileName, content: bodyText });
        if (fromVoice) speakSomaAiReply(`I created and saved ${fileName} to your Documents.`);
        return;
    }

    // 4. QUICK GREETING / TIME
    if (/^(hi|hello|hey)\b/i.test(cmd)) {
        const reply = 'Hello! Ask me anything (powered by live Wikipedia overview), or ask for <b>images</b>, <b>2D animations</b>, or <b>files</b>! Type <b>remix</b> anytime for a new version.';
        addSomaChatBubble('ai', reply);
        recordSomaAiMessage('ai', reply, 'text');
        if (fromVoice) speakSomaAiReply('Hello! Ask me anything, or ask for an image, animation, or file.');
        return;
    }
    if (cmd.includes('time')) {
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const reply = `The current time is <b>${nowStr}</b>.`;
        addSomaChatBubble('ai', reply);
        recordSomaAiMessage('ai', reply, 'text');
        if (fromVoice) speakSomaAiReply(`The current time is ${nowStr}.`);
        return;
    }

    // 5. LIVE WIKIPEDIA OVERVIEW (just like Soma Browser AI Overview)
    const searchTopic = rawText
        .replace(/^(write|tell me|explain|what is|who is|about|give me)\s+(an?\s+)?(easy\s+)?(essay\s+)?(about|on|of)?/i, '')
        .trim() || rawText.trim();

    const loadingBubble = addSomaChatBubble('ai', `🌙 <i>Checking Wikipedia for "${searchTopic}"...</i>`);
    const wiki = await fetchSomaWikiOverview(searchTopic);

    let finalHtml = '';
    let spokenText = '';
    if (wiki) {
        const shortUrl = wiki.url.replace(/^https?:\/\//, '');
        finalHtml = `<b>🌙 ${wiki.title}</b><br><span style="display:block;margin-top:4px;">${wiki.extract}</span><div style="margin-top:6px;font-size:0.72rem;opacity:0.8;">Source: <a href="${wiki.url}" target="_blank" style="color:var(--accent-color);text-decoration:underline;">${shortUrl.length > 42 ? shortUrl.slice(0, 42) + '...' : shortUrl}</a></div>`;
        spokenText = `${wiki.title}. ${wiki.extract}`;
    } else {
        const fallback = buildChatTextReply(rawText);
        finalHtml = fallback.html;
        spokenText = fallback.spoken;
    }

    if (loadingBubble) loadingBubble.innerHTML = finalHtml;
    const feed = document.getElementById('soma-ai-chat-feed');
    if (feed) feed.scrollTop = feed.scrollHeight;
    recordSomaAiMessage('ai', finalHtml, 'text');
    if (fromVoice) speakSomaAiReply(spokenText);
}

function detectVisualSubject(cmd, rawText = '') {
    const cleanTopic = extractSomaVisualTopic(rawText) || (rawText || 'Topic').trim();
    const titleTopic = cleanTopic.length > 26 ? cleanTopic.slice(0, 26) + '...' : cleanTopic;
    if (cmd.includes('ocean') || cmd.includes('sea') || cmd.includes('wave') || cmd.includes('beach')) return { key: 'ocean', label: 'Ocean Waves 🌊', topic: titleTopic };
    if (cmd.includes('sunrise') || cmd.includes('sunset') || cmd.includes('mountain') || cmd.includes('landscape') || cmd.includes('nature') || cmd.includes('hill')) return { key: 'landscape', label: 'Landscape Horizon 🌄', topic: titleTopic };
    if (cmd.includes('city') || cmd.includes('skyline') || cmd.includes('building') || cmd.includes('town')) return { key: 'city', label: 'City Skyline 🏙️', topic: titleTopic };
    if (cmd.includes('rain') || cmd.includes('weather') || cmd.includes('storm') || cmd.includes('cloud')) return { key: 'rain', label: 'Rain & Weather 🌧️', topic: titleTopic };
    if (cmd.includes('chart') || cmd.includes('graph') || cmd.includes('data') || cmd.includes('stats') || cmd.includes('analytics')) return { key: 'chart', label: 'Data Chart 📊', topic: titleTopic };
    if (cmd.includes('clock') || cmd.includes('timer') || cmd.includes('watch')) return { key: 'clock', label: 'Clock Dial 🕒', topic: titleTopic };
    if (cmd.includes('heart') || cmd.includes('pulse') || cmd.includes('beat') || cmd.includes('love')) return { key: 'heart', label: 'Pulse & Heartbeat ❤️', topic: titleTopic };
    if (cmd.includes('solar') || cmd.includes('planet') || cmd.includes('space') || cmd.includes('rocket') || cmd.includes('orbit') || cmd.includes('moon') || cmd.includes('star')) return { key: 'solar', label: 'Solar & Space Orbit 🪐', topic: titleTopic };
    if (cmd.includes('car') || cmd.includes('drive') || cmd.includes('road') || cmd.includes('traffic')) return { key: 'car', label: 'Moving Car 🚗', topic: titleTopic };
    if (cmd.includes('house') || cmd.includes('home')) return { key: 'house', label: 'House 🏠', topic: titleTopic };
    if (cmd.includes('tree') || cmd.includes('forest') || cmd.includes('plant')) return { key: 'tree', label: 'Tree 🌳', topic: titleTopic };
    if (cmd.includes('pigeon')) return { key: 'pigeon', label: 'Pigeon 🕊️', topic: titleTopic };
    if (cmd.includes('bird')) return { key: 'bird', label: 'Bird 🐦', topic: titleTopic };
    return { key: 'topic', label: titleTopic || 'Visual Card ✨', topic: titleTopic || 'Soma Visual' };
}

// ===================================================
// 🎨 CANVAS IMAGE / DIAGRAM WITH LOADING SCREEN
// ===================================================
let _somaActiveRng = Math.random;

function createSeededRng(seed) {
    let s = (Number(seed) >>> 0) || 1;
    return function() {
        s = (s + 0x6D2B79F5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function somaRand(min, max) {
    return min + _somaActiveRng() * (max - min);
}

function somaPick(arr) {
    return arr[Math.floor(_somaActiveRng() * arr.length)];
}

function updateStoredSomaMessageMeta(msgId, newMeta) {
    if (!msgId) return;
    for (const s of somaAiSessions) {
        const found = (s.messages || []).find(m => m.msgId === msgId);
        if (found) {
            found.meta = newMeta;
            saveSomaAiSessions();
            break;
        }
    }
}

// ===================================================
// 🎨 TOPIC-MATCHED CANVAS IMAGES (SEED-LOCKED, TEXT-ONLY REMIX)
// ===================================================
function showSomaToast(message, durationMs = 4200, actionLabel = null, onAction = null) {
    let container = document.getElementById('soma-toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'soma-toast-container';
        container.style.cssText = [
            'position:fixed',
            'bottom:68px',
            'right:18px',
            'z-index:9999',
            'display:flex',
            'flex-direction:column',
            'gap:8px',
            'pointer-events:none'
        ].join(';');
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.style.cssText = [
        'background:var(--panel-bg, rgba(15,23,42,0.92))',
        'color:var(--text-color, #f8fafc)',
        'border:1px solid rgba(255,255,255,0.18)',
        'backdrop-filter:blur(16px)',
        '-webkit-backdrop-filter:blur(16px)',
        'padding:10px 14px',
        'border-radius:14px',
        'font-size:0.84rem',
        'font-weight:500',
        'box-shadow:0 10px 28px rgba(0,0,0,0.32)',
        'display:flex',
        'align-items:center',
        'gap:12px',
        'opacity:0',
        'transform:translateY(10px)',
        'transition:opacity 0.22s ease, transform 0.22s ease',
        'pointer-events:auto',
        'white-space:nowrap'
    ].join(';');

    const msgSpan = document.createElement('span');
    msgSpan.textContent = message;
    toast.appendChild(msgSpan);

    let closed = false;
    const dismiss = () => {
        if (closed) return;
        closed = true;
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 250);
    };

    if (actionLabel && typeof onAction === 'function') {
        const actionBtn = document.createElement('button');
        actionBtn.textContent = actionLabel;
        actionBtn.style.cssText = [
            'background:var(--accent-color, #6c5ce7)',
            'color:#fff',
            'border:none',
            'border-radius:8px',
            'padding:4px 10px',
            'font-size:0.78rem',
            'font-weight:600',
            'cursor:pointer'
        ].join(';');
        actionBtn.onclick = () => {
            dismiss();
            onAction();
        };
        toast.appendChild(actionBtn);
    }

    container.appendChild(toast);
    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
    });

    setTimeout(dismiss, durationMs);
}

function saveSomaAiCanvasImage(canvasEl, subject, activeSeed, btn) {
    if (!canvasEl) return;
    if (btn) {
        btn.disabled = true;
        btn.innerText = 'Saving...';
    }
    const cleanKey = (subject?.key || 'visual').replace(/[^a-z0-9_]/gi, '_');
    const fileName = `soma_ai_${cleanKey}_${String(activeSeed).slice(-4)}.png`;

    canvasEl.toBlob(async (blob) => {
        if (!blob) {
            if (btn) { btn.disabled = false; btn.innerText = '⬇ Save'; }
            showSomaToast('Could not save image');
            return;
        }
        try {
            const rec = {
                id: `img_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
                name: fileName,
                type: 'image',
                icon: '🖼️',
                meta: 'Soma AI Image',
                blob,
                createdAt: Date.now()
            };
            await idbSaveMedia(rec);
            const objUrl = getMediaObjectUrl(rec);

            if (typeof somaFileSystem !== 'undefined' && somaFileSystem['my-space/pictures']) {
                somaFileSystem['my-space/pictures'].items.unshift({
                    idbId: rec.id,
                    icon: '🖼️',
                    name: fileName,
                    type: 'image',
                    content: objUrl,
                    meta: 'Soma AI Image'
                });
                if (typeof commitFileSystem === 'function') commitFileSystem();
                if (typeof renderSomaPhotosGallery === 'function') renderSomaPhotosGallery();
                if (typeof currentActiveDirectoryKey !== 'undefined' && currentActiveDirectoryKey === 'my-space/pictures'
                    && typeof openWindow === 'function' && !document.getElementById('system-window')?.classList.contains('hidden')) {
                    openWindow('my-space/pictures');
                }
            }
            if (btn) {
                btn.innerText = '✓ Saved';
                setTimeout(() => {
                    btn.disabled = false;
                    btn.innerText = '⬇ Save';
                }, 1800);
            }
            showSomaToast('🖼️ Saved to Photos', 4500, 'Open', () => { if (typeof openApp === 'function') openApp('app-pictures'); });
        } catch (err) {
            if (btn) { btn.disabled = false; btn.innerText = '⬇ Save'; }
            showSomaToast('Could not save image');
        }
    }, 'image/png');
}

function saveSomaAiCanvasVideo(canvasEl, subject, btn, durationMs = 4000) {
    if (!canvasEl || typeof MediaRecorder === 'undefined' || !canvasEl.captureStream) {
        showSomaToast('Video save not supported in this browser');
        return;
    }
    if (btn) {
        btn.disabled = true;
        btn.innerText = 'Saving...';
    }
    showSomaToast('🎬 Recording 4s animation...', 2400);

    try {
        const stream = canvasEl.captureStream(30);
        const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
            ? 'video/webm;codecs=vp9'
            : (MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : '');
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        const chunks = [];

        recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = async () => {
            try {
                const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
                const cleanKey = (subject?.key || 'animation').replace(/[^a-z0-9_]/gi, '_');
                const fileName = `soma_ai_${cleanKey}_${Date.now().toString().slice(-4)}.webm`;
                const rec = {
                    id: `vid_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
                    name: fileName,
                    type: 'video',
                    icon: '🎬',
                    meta: 'Soma AI Animation',
                    blob,
                    createdAt: Date.now()
                };
                await idbSaveMedia(rec);
                const objUrl = getMediaObjectUrl(rec);

                if (typeof somaFileSystem !== 'undefined' && somaFileSystem['my-space/videos']) {
                    somaFileSystem['my-space/videos'].items.unshift({
                        idbId: rec.id,
                        icon: '🎬',
                        name: fileName,
                        type: 'video',
                        content: objUrl,
                        meta: 'Soma AI Animation'
                    });
                    if (typeof commitFileSystem === 'function') commitFileSystem();
                    if (typeof renderSomaVideoRecents === 'function') renderSomaVideoRecents();
                    if (typeof currentActiveDirectoryKey !== 'undefined' && currentActiveDirectoryKey === 'my-space/videos'
                        && typeof openWindow === 'function' && !document.getElementById('system-window')?.classList.contains('hidden')) {
                        openWindow('my-space/videos');
                    }
                }
                if (btn) {
                    btn.innerText = '✓ Saved';
                    setTimeout(() => {
                        btn.disabled = false;
                        btn.innerText = '⬇ Save';
                    }, 1800);
                }
                showSomaToast('🎬 Saved to Videos', 4500, 'Open', () => { if (typeof openApp === 'function') openApp('app-video'); });
            } catch (err) {
                if (btn) { btn.disabled = false; btn.innerText = '⬇ Save'; }
                showSomaToast('Could not save video');
            }
        };

        recorder.start();
        setTimeout(() => {
            if (recorder.state === 'recording') recorder.stop();
        }, durationMs);
    } catch (err) {
        if (btn) { btn.disabled = false; btn.innerText = '⬇ Save'; }
        showSomaToast('Could not save video');
    }
}

function renderChatImageWithLoader(bubble, subject, skipLoader = false, msgId = null) {
    if (!bubble) return;
    let activeSeed = subject.seed;
    if (!activeSeed) {
        activeSeed = Math.floor(Math.random() * 1000000000) + 1;
        updateStoredSomaMessageMeta(msgId, { ...subject, seed: activeSeed });
    }
    const card = document.createElement('div');
    card.className = 'soma-media-card';
    card.innerHTML = `
        <div class="soma-media-loader">
            <div class="soma-loader-spinner"></div>
            <span>Drawing ${subject.label}...</span>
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

        drawDynamicDiagramOnCanvas(c, subject.key, activeSeed, subject.topic || subject.label);

        const footer = document.createElement('div');
        footer.className = 'soma-media-footer';
        footer.innerHTML = `<span>${subject.label}</span>`;

        const dlBtn = document.createElement('button');
        dlBtn.className = 'soma-media-action-btn';
        dlBtn.innerText = '⬇ Save';
        dlBtn.onclick = () => saveSomaAiCanvasImage(c, subject, activeSeed, dlBtn);

        footer.appendChild(dlBtn);
        card.appendChild(footer);

        if (feed) feed.scrollTop = feed.scrollHeight;
    }, skipLoader ? 0 : 800);
}

function drawDynamicDiagramOnCanvas(c, key, seed = null, topicTitle = 'Soma Visual') {
    _somaActiveRng = seed ? createSeededRng(seed) : Math.random;
    try {
        const g = c.getContext('2d');
        const w = c.width, h = c.height;

        const skyPalettes = [
            ['#dbeafe', '#fef9c3'],
            ['#ffe4e6', '#fde68a'],
            ['#c7d2fe', '#a7f3d0'],
            ['#1e1b4b', '#0f766e'],
            ['#ffedd5', '#fbcfe8']
        ];
        const [skyTop, skyBot] = somaPick(skyPalettes);
        const isNight = skyTop === '#1e1b4b';

        const sky = g.createLinearGradient(0, 0, somaRand(0, w * 0.4), h);
        sky.addColorStop(0, skyTop);
        sky.addColorStop(1, skyBot);
        g.fillStyle = sky;
        g.fillRect(0, 0, w, h);

        if (key === 'topic') {
            const palettes = [
                ['#1e1b4b', '#4338ca', '#38bdf8'],
                ['#0f172a', '#0f766e', '#5eead4'],
                ['#3b0764', '#be185d', '#fbcfe8'],
                ['#172554', '#1d4ed8', '#93c5fd'],
                ['#1f2937', '#b45309', '#fde68a']
            ];
            const [bg1, bg2, acc] = somaPick(palettes);
            const grad = g.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, bg1);
            grad.addColorStop(1, bg2);
            g.fillStyle = grad;
            g.fillRect(0, 0, w, h);
            for (let i = 0; i < 6; i++) {
                g.fillStyle = 'rgba(255,255,255,0.08)';
                g.beginPath();
                g.arc(somaRand(20, w - 20), somaRand(20, h - 20), somaRand(18, 52), 0, Math.PI * 2);
                g.fill();
            }
            g.fillStyle = acc;
            g.fillRect(28, h - 68, 56, 4);
            g.fillStyle = '#f8fafc';
            g.font = 'bold 20px sans-serif';
            const clean = String(topicTitle || 'Soma Visual').replace(/[^\w\s&.,\-']/g, '').trim() || 'Soma Visual';
            g.fillText(clean.length > 22 ? clean.slice(0, 22) + '...' : clean, 28, h - 82);
            g.fillStyle = 'rgba(248,250,252,0.75)';
            g.font = '12px sans-serif';
            g.fillText('Soma AI · Local Visual Card', 28, h - 42);
            return;
        }

        if (key === 'chart') {
            g.fillStyle = '#0f172a';
            g.fillRect(0, 0, w, h);
            g.strokeStyle = 'rgba(255,255,255,0.12)';
            for (let y = 45; y < h - 30; y += 36) {
                g.beginPath(); g.moveTo(28, y); g.lineTo(w - 24, y); g.stroke();
            }
            const barCols = ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#f472b6', '#fb923c'];
            const count = 6;
            const bw = 32, gap = 18;
            for (let i = 0; i < count; i++) {
                const bh = somaRand(35, 130);
                const x = 36 + i * (bw + gap);
                g.fillStyle = barCols[i % barCols.length];
                g.fillRect(x, h - 34 - bh, bw, bh);
            }
            g.fillStyle = '#f8fafc';
            g.font = 'bold 12px sans-serif';
            g.fillText(String(topicTitle || 'Data Overview'), 28, 26);
            return;
        }

        if (key === 'clock') {
            const cx = w / 2, cy = h / 2, r = 74;
            g.fillStyle = '#0f172a';
            g.fillRect(0, 0, w, h);
            g.fillStyle = '#1e293b';
            g.strokeStyle = somaPick(['#38bdf8', '#a78bfa', '#34d399', '#fbbf24']);
            g.lineWidth = 5;
            g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.stroke();
            for (let i = 0; i < 12; i++) {
                const a = (i / 12) * Math.PI * 2;
                g.strokeStyle = '#cbd5e1'; g.lineWidth = 2;
                g.beginPath();
                g.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
                g.lineTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
                g.stroke();
            }
            const hAng = somaRand(0, Math.PI * 2), mAng = somaRand(0, Math.PI * 2);
            g.strokeStyle = '#f8fafc'; g.lineWidth = 4; g.lineCap = 'round';
            g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(hAng) * 36, cy + Math.sin(hAng) * 36); g.stroke();
            g.strokeStyle = '#38bdf8'; g.lineWidth = 2.5;
            g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(mAng) * 52, cy + Math.sin(mAng) * 52); g.stroke();
            g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(cx, cy, 4, 0, Math.PI * 2); g.fill();
            return;
        }

        if (key === 'heart') {
            g.fillStyle = '#0f172a';
            g.fillRect(0, 0, w, h);
            g.strokeStyle = '#f43f5e';
            g.lineWidth = 3;
            g.beginPath();
            for (let x = 20; x < w - 20; x += 2) {
                const rel = ((x - 20) % 90);
                let y = h / 2 + 12;
                if (rel > 32 && rel < 40) y -= (rel - 32) * 5;
                else if (rel >= 40 && rel < 48) y -= 40 - (rel - 40) * 11;
                else if (rel >= 48 && rel < 56) y += 48 - (rel - 48) * 6;
                if (x === 20) g.moveTo(x, y); else g.lineTo(x, y);
            }
            g.stroke();
            const hx = w / 2, hy = 62;
            g.fillStyle = '#f43f5e';
            g.beginPath();
            g.moveTo(hx, hy + 18);
            g.bezierCurveTo(hx - 28, hy - 2, hx - 28, hy - 28, hx, hy - 10);
            g.bezierCurveTo(hx + 28, hy - 28, hx + 28, hy - 2, hx, hy + 18);
            g.fill();
            return;
        }

        if (key === 'solar') {
            g.fillStyle = somaPick(['#090d16', '#0f172a', '#1e1b4b']);
            g.fillRect(0, 0, w, h);
            const cx = somaRand(w * 0.44, w * 0.56), cy = somaRand(h * 0.45, h * 0.55);
            g.fillStyle = somaPick(['#facc15', '#fb923c', '#fde047']);
            g.beginPath(); g.arc(cx, cy, somaRand(18, 24), 0, Math.PI * 2); g.fill();
            const planetCols = ['#94a3b8', '#38bdf8', '#f97316', '#a78bfa', '#34d399', '#f472b6'];
            const count = Math.floor(somaRand(3, 6));
            for (let i = 0; i < count; i++) {
                const r = 34 + i * 16;
                const ang = somaRand(0, Math.PI * 2);
                g.strokeStyle = 'rgba(255,255,255,0.16)';
                g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
                g.fillStyle = somaPick(planetCols);
                g.beginPath(); g.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, somaRand(4, 9), 0, Math.PI * 2); g.fill();
            }
            return;
        }

        // Sun/moon & clouds/stars for outdoor scenes
        const sunX = somaRand(w * 0.16, w * 0.84);
        const sunY = somaRand(34, 70);
        const sunR = somaRand(16, 26);
        g.fillStyle = isNight ? '#fef9c3' : somaPick(['#fde047', '#fbbf24', '#fb923c']);
        g.beginPath(); g.arc(sunX, sunY, sunR, 0, Math.PI * 2); g.fill();

        if (isNight) {
            g.fillStyle = 'rgba(255,255,255,0.85)';
            for (let i = 0; i < 18; i++) {
                g.beginPath(); g.arc(somaRand(10, w - 10), somaRand(10, h * 0.6), somaRand(1, 2.4), 0, Math.PI * 2); g.fill();
            }
        } else {
            g.fillStyle = 'rgba(255,255,255,0.72)';
            const cloudCount = Math.floor(somaRand(2, 4));
            for (let i = 0; i < cloudCount; i++) {
                const cx = somaRand(30, w - 40), cy = somaRand(30, 84), r = somaRand(10, 16);
                g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.arc(cx + r, cy - 3, r * 1.1, 0, Math.PI * 2); g.arc(cx + r * 2, cy, r * 0.9, 0, Math.PI * 2); g.fill();
            }
        }

        if (key === 'ocean') {
            for (let layer = 0; layer < 4; layer++) {
                g.fillStyle = ['#0284c7', '#0369a1', '#0ea5e9', '#38bdf8'][layer];
                const baseY = 115 + layer * 26;
                g.beginPath(); g.moveTo(0, h);
                for (let x = 0; x <= w; x += 12) {
                    g.lineTo(x, baseY + Math.sin(x * 0.045 + layer * 1.4) * 9);
                }
                g.lineTo(w, h); g.closePath(); g.fill();
            }
            return;
        }

        if (key === 'landscape') {
            const cols = isNight ? ['#334155', '#1e293b', '#0f172a'] : ['#64748b', '#4ade80', '#16a34a'];
            for (let layer = 0; layer < 3; layer++) {
                g.fillStyle = cols[layer];
                const baseY = 122 + layer * 26;
                g.beginPath(); g.moveTo(0, h);
                g.lineTo(w * 0.25, baseY - somaRand(18, 42));
                g.lineTo(w * 0.55, baseY - somaRand(8, 26));
                g.lineTo(w * 0.82, baseY - somaRand(20, 48));
                g.lineTo(w, baseY);
                g.lineTo(w, h); g.closePath(); g.fill();
            }
            return;
        }

        if (key === 'city') {
            g.fillStyle = isNight ? '#0f172a' : '#334155';
            for (let x = 14; x < w - 10; x += 44) {
                const bw = somaRand(28, 38), bh = somaRand(52, 128);
                g.fillStyle = isNight ? '#1e293b' : '#475569';
                g.fillRect(x, h - bh, bw, bh);
                g.fillStyle = '#fde047';
                for (let wy = h - bh + 10; wy < h - 14; wy += 16) {
                    for (let wx = x + 6; wx < x + bw - 8; wx += 11) {
                        if (somaRand(0, 1) > 0.35) g.fillRect(wx, wy, 5, 7);
                    }
                }
            }
            return;
        }

        if (key === 'rain') {
            g.fillStyle = '#334155';
            g.fillRect(0, 0, w, h);
            g.fillStyle = '#64748b';
            for (let i = 0; i < 4; i++) {
                const cx = 48 + i * 76, cy = 48 + (i % 2) * 10;
                g.beginPath(); g.arc(cx, cy, 22, 0, Math.PI * 2); g.arc(cx + 22, cy - 6, 26, 0, Math.PI * 2); g.arc(cx + 46, cy, 20, 0, Math.PI * 2); g.fill();
            }
            g.strokeStyle = 'rgba(125,211,252,0.8)'; g.lineWidth = 2;
            for (let i = 0; i < 34; i++) {
                const rx = somaRand(10, w - 10), ry = somaRand(74, h - 16);
                g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 6, ry + 16); g.stroke();
            }
            return;
        }

        if (key === 'pigeon' || key === 'bird') {
            const bx = somaRand(w * 0.34, w * 0.66);
            const by = somaRand(h * 0.45, h * 0.6);
            const scale = somaRand(0.82, 1.2);
            const flip = somaRand(0, 1) > 0.5 ? -1 : 1;

            const palettes = key === 'pigeon'
                ? [['#94a3b8', '#475569', '#e2e8f0'], ['#64748b', '#334155', '#cbd5e1'], ['#a8a29e', '#57534e', '#f5f5f4']]
                : [['#38bdf8', '#0284c7', '#bae6fd'], ['#f472b6', '#be185d', '#fce7f3'], ['#34d399', '#059669', '#d1fae5'], ['#a78bfa', '#6d28d9', '#ede9fe'], ['#fb923c', '#c2410c', '#ffedd5']];
            const [bodyCol, wingCol, bellyCol] = somaPick(palettes);

            const branchY = by + 44 * scale;
            g.strokeStyle = somaPick(['#78350f', '#57534e', '#713f12']);
            g.lineWidth = somaRand(5, 8);
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(0, branchY + somaRand(-8, 12));
            g.quadraticCurveTo(w / 2, branchY + somaRand(-14, 6), w, branchY + somaRand(-8, 12));
            g.stroke();

            g.fillStyle = somaPick(['#22c55e', '#10b981', '#84cc16']);
            for (let i = 0; i < 3; i++) {
                g.beginPath();
                g.ellipse(somaRand(35, w - 35), branchY - somaRand(6, 14), somaRand(10, 16), somaRand(5, 8), somaRand(-0.8, 0.8), 0, Math.PI * 2);
                g.fill();
            }

            g.save();
            g.translate(bx, by);
            g.scale(flip * scale, scale);
            g.strokeStyle = '#f97316'; g.lineWidth = 3;
            g.beginPath(); g.moveTo(-8, 20); g.lineTo(-10, 44); g.moveTo(8, 20); g.lineTo(7, 44); g.stroke();
            g.fillStyle = wingCol;
            g.beginPath(); g.moveTo(-30, 2); g.lineTo(-70, somaRand(-24, -8)); g.lineTo(-62, somaRand(8, 18)); g.closePath(); g.fill();
            g.fillStyle = bodyCol;
            g.beginPath(); g.ellipse(0, 2, somaRand(34, 42), somaRand(22, 28), -0.08, 0, Math.PI * 2); g.fill();
            g.fillStyle = bellyCol;
            g.beginPath(); g.ellipse(4, 10, 24, 14, 0, 0, Math.PI); g.fill();
            g.fillStyle = wingCol;
            g.beginPath(); g.ellipse(-8, 1, somaRand(20, 27), somaRand(11, 15), somaRand(-0.35, -0.1), 0, Math.PI * 2); g.fill();
            g.fillStyle = bodyCol;
            g.beginPath(); g.arc(32, -18, somaRand(15, 20), 0, Math.PI * 2); g.fill();
            g.fillStyle = '#f59e0b';
            g.beginPath(); g.moveTo(47, -21); g.lineTo(somaRand(62, 70), -16); g.lineTo(47, -11); g.closePath(); g.fill();
            g.fillStyle = '#0f172a';
            g.beginPath(); g.arc(38, -22, 3.2, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#fff';
            g.beginPath(); g.arc(39.2, -23.2, 1.1, 0, Math.PI * 2); g.fill();
            g.restore();
            return;
        }

        if (key === 'house') {
            const groundY = somaRand(h * 0.66, h * 0.78);
            g.fillStyle = somaPick(['#86efac', '#4ade80', '#a3e635']);
            g.fillRect(0, groundY, w, h - groundY);
            const hx = somaRand(w * 0.3, w * 0.7);
            const hw = somaRand(82, 126);
            const hh = somaRand(52, 76);
            g.fillStyle = somaPick(['#fef3c7', '#fce7f3', '#e0e7ff', '#f1f5f9']);
            g.fillRect(hx - hw / 2, groundY - hh, hw, hh);
            g.fillStyle = somaPick(['#ef4444', '#7c3aed', '#0284c7', '#ea580c']);
            g.beginPath(); g.moveTo(hx - hw / 2 - 12, groundY - hh); g.lineTo(hx, groundY - hh - somaRand(34, 52)); g.lineTo(hx + hw / 2 + 12, groundY - hh); g.closePath(); g.fill();
            g.fillStyle = '#92400e';
            g.fillRect(hx - 12, groundY - 34, 24, 34);
            return;
        }

        // Tree
        const groundY = h * 0.76;
        g.fillStyle = somaPick(['#86efac', '#4ade80', '#a3e635']);
        g.fillRect(0, groundY, w, h - groundY);
        const tx = somaRand(w * 0.3, w * 0.7);
        const trunkH = somaRand(55, 85);
        g.fillStyle = somaPick(['#78350f', '#713f12', '#57534e']);
        g.fillRect(tx - 10, groundY - trunkH, 20, trunkH);
        const foliageCol = somaPick(['#22c55e', '#10b981', '#f472b6', '#fb923c', '#84cc16']);
        for (let i = 0; i < 4; i++) {
            g.fillStyle = foliageCol;
            g.beginPath();
            g.arc(tx + somaRand(-26, 26), groundY - trunkH + somaRand(-18, 10), somaRand(22, 34), 0, Math.PI * 2);
            g.fill();
        }
    } finally {
        _somaActiveRng = Math.random;
    }
}

// ===================================================
// 🎬 TOPIC-MATCHED 2D ANIMATIONS (CFG-LOCKED, TEXT-ONLY REMIX)
// ===================================================
function makeDynamicVideoConfig(key) {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const rand = (min, max) => min + Math.random() * (max - min);
    return {
        key,
        skyTop: pick(['#93c5fd', '#c7d2fe', '#fed7aa', '#fbcfe8', '#0f172a']),
        skyBot: pick(['#fef3c7', '#e0f2fe', '#fde68a', '#ddd6fe', '#1e293b']),
        actorCol: pick(['#0ea5e9', '#ec4899', '#10b981', '#f97316', '#8b5cf6', '#38bdf8']),
        accentCol: pick(['#38bdf8', '#f472b6', '#34d399', '#fb923c', '#a78bfa']),
        speed: rand(0.85, 1.75),
        count: Math.floor(rand(3, 6)),
        yOffset: rand(-18, 18),
        size: rand(0.85, 1.18)
    };
}

function renderChatVideoWithLoader(bubble, subject, skipLoader = false, msgId = null) {
    if (!bubble) return;
    let lockedCfg = subject.cfg ? { ...subject.cfg } : null;
    if (!lockedCfg) {
        lockedCfg = makeDynamicVideoConfig(subject.key);
        updateStoredSomaMessageMeta(msgId, { ...subject, cfg: lockedCfg });
    }
    const card = document.createElement('div');
    card.className = 'soma-media-card';
    card.innerHTML = `
        <div class="soma-media-loader">
            <div class="soma-loader-spinner"></div>
            <span>Preparing 2D animation (${subject.label})...</span>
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
                t += 0.035 * lockedCfg.speed;
                drawDynamicAnimatedFrame(c, lockedCfg, t, subject.topic || subject.label);
            }
            if (document.body.contains(c)) {
                requestAnimationFrame(animateFrame);
            }
        }
        requestAnimationFrame(animateFrame);

        const footer = document.createElement('div');
        footer.className = 'soma-media-footer';
        footer.innerHTML = `<span>🎬 ${subject.label}</span>`;

        const btnWrap = document.createElement('div');
        btnWrap.style.display = 'flex';
        btnWrap.style.gap = '6px';

        const saveVidBtn = document.createElement('button');
        saveVidBtn.className = 'soma-media-action-btn';
        saveVidBtn.innerText = '⬇ Save';
        saveVidBtn.onclick = () => {
            if (!playing) {
                playing = true;
                toggleBtn.innerText = '⏸ Pause';
            }
            saveSomaAiCanvasVideo(c, subject, saveVidBtn);
        };

        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'soma-media-action-btn';
        toggleBtn.innerText = '⏸ Pause';
        toggleBtn.onclick = () => {
            playing = !playing;
            toggleBtn.innerText = playing ? '⏸ Pause' : '▶ Play';
        };

        btnWrap.appendChild(saveVidBtn);
        btnWrap.appendChild(toggleBtn);
        footer.appendChild(btnWrap);
        card.appendChild(footer);

        if (feed) feed.scrollTop = feed.scrollHeight;
    }, skipLoader ? 0 : 800);
}

function drawDynamicAnimatedFrame(c, cfg, t, topicTitle = 'Soma Motion') {
    const g = c.getContext('2d');
    const w = c.width, h = c.height;

    if (cfg.key === 'solar') {
        g.fillStyle = '#090d16';
        g.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2;
        g.fillStyle = '#facc15';
        g.beginPath(); g.arc(cx, cy, 18 * cfg.size, 0, Math.PI * 2); g.fill();
        for (let i = 0; i < cfg.count; i++) {
            const r = 36 + i * 19;
            const spd = (1.5 - i * 0.22);
            g.strokeStyle = 'rgba(255,255,255,0.14)';
            g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
            g.fillStyle = i % 2 === 0 ? cfg.actorCol : cfg.accentCol;
            g.beginPath(); g.arc(cx + Math.cos(t * spd + i) * r, cy + Math.sin(t * spd + i) * r, (5 + (i % 3) * 2) * cfg.size, 0, Math.PI * 2); g.fill();
        }
        return;
    }

    if (cfg.key === 'ocean') {
        const sky = g.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, cfg.skyTop); sky.addColorStop(1, cfg.skyBot);
        g.fillStyle = sky; g.fillRect(0, 0, w, h);
        for (let layer = 0; layer < 4; layer++) {
            g.fillStyle = ['#0284c7', '#0369a1', '#0ea5e9', '#38bdf8'][layer];
            const baseY = 104 + layer * 26;
            g.beginPath(); g.moveTo(0, h);
            for (let x = 0; x <= w; x += 12) {
                g.lineTo(x, baseY + Math.sin(x * 0.045 + t * (1.4 + layer * 0.25) + layer) * 9);
            }
            g.lineTo(w, h); g.closePath(); g.fill();
        }
        return;
    }

    if (cfg.key === 'rain') {
        g.fillStyle = '#1e293b'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#64748b';
        for (let i = 0; i < 4; i++) {
            const cx = 42 + i * 78, cy = 44 + (i % 2) * 8;
            g.beginPath(); g.arc(cx, cy, 20, 0, Math.PI * 2); g.arc(cx + 22, cy - 5, 24, 0, Math.PI * 2); g.arc(cx + 44, cy, 18, 0, Math.PI * 2); g.fill();
        }
        g.strokeStyle = 'rgba(125,211,252,0.85)'; g.lineWidth = 2;
        for (let i = 0; i < 28; i++) {
            const rx = (i * 29 + 12) % w;
            const ry = ((t * 140 + i * 37) % (h - 60)) + 56;
            g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 5, ry + 14); g.stroke();
        }
        return;
    }

    if (cfg.key === 'heart') {
        g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h);
        const pulse = 1 + Math.sin(t * 5) * 0.14;
        g.save(); g.translate(w / 2, h / 2 - 18); g.scale(pulse, pulse);
        g.fillStyle = '#f43f5e';
        g.beginPath();
        g.moveTo(0, 22);
        g.bezierCurveTo(-32, -4, -32, -32, 0, -12);
        g.bezierCurveTo(32, -32, 32, -4, 0, 22);
        g.fill(); g.restore();
        g.strokeStyle = '#fb7185'; g.lineWidth = 2.5;
        g.beginPath();
        for (let x = 20; x < w - 20; x += 3) {
            const phase = (x * 0.08 - t * 4);
            g.lineTo(x, h - 42 + Math.sin(phase) * (Math.abs(Math.sin(phase * 0.5)) > 0.85 ? 18 : 3));
        }
        g.stroke();
        return;
    }

    if (cfg.key === 'clock') {
        g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2, r = 70;
        g.fillStyle = '#1e293b'; g.strokeStyle = cfg.actorCol; g.lineWidth = 5;
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.stroke();
        g.strokeStyle = '#f8fafc'; g.lineWidth = 3; g.lineCap = 'round';
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(t * 0.2 - Math.PI / 2) * 34, cy + Math.sin(t * 0.2 - Math.PI / 2) * 34); g.stroke();
        g.strokeStyle = cfg.accentCol; g.lineWidth = 2;
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(t * 1.4 - Math.PI / 2) * 52, cy + Math.sin(t * 1.4 - Math.PI / 2) * 52); g.stroke();
        g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(cx, cy, 4, 0, Math.PI * 2); g.fill();
        return;
    }

    if (cfg.key === 'chart') {
        g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h);
        const cols = [cfg.actorCol, cfg.accentCol, '#34d399', '#fbbf24', '#f472b6'];
        for (let i = 0; i < 5; i++) {
            const bh = 45 + Math.abs(Math.sin(t * 1.3 + i * 0.9)) * 95;
            g.fillStyle = cols[i];
            g.fillRect(46 + i * 54, h - 30 - bh, 34, bh);
        }
        return;
    }

    if (cfg.key === 'car') {
        const sky = g.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, cfg.skyTop); sky.addColorStop(1, cfg.skyBot);
        g.fillStyle = sky; g.fillRect(0, 0, w, h);
        g.fillStyle = '#475569'; g.fillRect(0, h - 55, w, 55);
        g.fillStyle = 'rgba(255,255,255,0.55)';
        const dashX = -((t * 70) % 48);
        for (let x = dashX; x < w; x += 48) g.fillRect(x, h - 29, 24, 4);
        const x = ((t * 58) % (w + 110)) - 90;
        const y = h - 85;
        g.fillStyle = cfg.actorCol;
        g.fillRect(x, y, 80 * cfg.size, 26);
        g.fillRect(x + 14, y - 18, 48 * cfg.size, 20);
        g.fillStyle = '#0f172a';
        g.beginPath(); g.arc(x + 18, y + 28, 10, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(x + 62 * cfg.size, y + 28, 10, 0, Math.PI * 2); g.fill();
        return;
    }

    if (cfg.key === 'pigeon' || cfg.key === 'bird') {
        const sky = g.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, cfg.skyTop); sky.addColorStop(1, cfg.skyBot);
        g.fillStyle = sky; g.fillRect(0, 0, w, h);
        for (let i = 0; i < Math.max(1, cfg.count - 1); i++) {
            const bx = ((t * (42 + i * 11) + i * 95) % (w + 110)) - 55;
            const by = (h / 2 + cfg.yOffset + (i - 1) * 32) + Math.sin(t * 2.5 + i) * 14;
            const flap = Math.sin(t * 9 + i * 1.4) * 16;
            const sc = cfg.size * (i === 0 ? 1 : 0.72);
            g.save(); g.translate(bx, by); g.scale(sc, sc);
            g.fillStyle = cfg.key === 'pigeon' ? '#94a3b8' : cfg.actorCol;
            g.beginPath(); g.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(20, -8, 10, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#f59e0b';
            g.beginPath(); g.moveTo(29, -10); g.lineTo(40, -7); g.lineTo(29, -4); g.closePath(); g.fill();
            g.fillStyle = cfg.key === 'pigeon' ? '#64748b' : cfg.accentCol;
            g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(-12, -26 + flap, 10, -2); g.fill();
            g.restore();
        }
        return;
    }

    // Default: clean kinetic topic motion card (never a random bird!)
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e1b4b');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < cfg.count; i++) {
        const ox = w / 2 + Math.cos(t * (0.7 + i * 0.2) + i * 1.8) * (75 + i * 14);
        const oy = h / 2 + Math.sin(t * (0.8 + i * 0.15) + i * 1.2) * (42 + i * 8);
        g.fillStyle = i % 2 === 0 ? cfg.actorCol + '44' : cfg.accentCol + '44';
        g.beginPath(); g.arc(ox, oy, 26 * cfg.size, 0, Math.PI * 2); g.fill();
    }
    const clean = String(topicTitle || 'Soma Motion').replace(/[^\w\s&.,\-']/g, '').trim() || 'Soma Motion';
    g.fillStyle = '#f8fafc';
    g.font = 'bold 20px sans-serif';
    g.textAlign = 'center';
    g.fillText(clean.length > 22 ? clean.slice(0, 22) + '...' : clean, w / 2, h / 2 + 4);
    g.fillStyle = 'rgba(248,250,252,0.7)';
    g.font = '12px sans-serif';
    g.fillText('Soma AI · 2D Motion Card', w / 2, h / 2 + 26);
    g.textAlign = 'left';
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
    dlBtn.innerText = '⬇ Download';
    dlBtn.onclick = () => {
        const blob = new Blob([contentText], { type: 'text/plain' });
        const link = document.createElement('a');
        link.download = fileName;
        link.href = URL.createObjectURL(blob);
        link.click();
    };
    const btnRow = document.createElement('div');
    btnRow.style.display = 'flex';
    btnRow.style.gap = '6px';
    btnRow.appendChild(dlBtn);

    const openBtn = document.createElement('button');
    openBtn.className = 'soma-media-action-btn';
    openBtn.style.background = '#6c5ce7';
    openBtn.innerText = '📝 Open in Notepad';
    openBtn.onclick = () => {
        if (typeof openNoteInNotepad === 'function') {
            openNoteInNotepad(fileName, 'my-space/documents');
        }
    };
    btnRow.appendChild(openBtn);
    card.appendChild(btnRow);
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
/* --- 🌐 SOMA CUSTOM BROWSER & SEARCH ENGINE (AI OVERVIEW + 4-5 LINKS) --- */
let lastSomaOverviewText = '';

function goSomaHome() {
    const homeView = document.getElementById('soma-browser-home');
    const searchView = document.getElementById('soma-search-results');
    const iframeView = document.getElementById('soma-iframe');
    const urlBar = document.getElementById('browser-url-bar');

    if (homeView) homeView.classList.remove('hidden');
    if (searchView) searchView.classList.add('hidden');
    if (iframeView) {
        iframeView.classList.add('hidden');
        iframeView.src = 'about:blank';
    }
    if (urlBar) urlBar.value = 'soma.com';
    if (typeof toggleBrowserClearBtn === 'function') toggleBrowserClearBtn();
}

function executeHomeSearch() {
    const searchInput = document.getElementById('soma-home-search-input');
    if (!searchInput || !searchInput.value.trim()) return;
    loadWebPage(searchInput.value.trim());
}

function executeResultsSearch() {
    const resInput = document.getElementById('soma-results-search-input');
    if (!resInput || !resInput.value.trim()) return;
    loadWebPage(resInput.value.trim());
}

function navigateSomaBrowser() {
    const urlBar = document.getElementById('browser-url-bar');
    if (!urlBar) return;
    let query = urlBar.value.trim();
    if (!query || query === 'soma://home' || query === 'soma.com' || query === 'soma.com/') {
        goSomaHome();
        return;
    }
    if (query.toLowerCase().startsWith('soma.com/')) {
        query = decodeURIComponent(query.slice(9).replace(/\+/g, ' ')).trim();
    }
    if (!query) goSomaHome();
    else loadWebPage(query);
}

function loadWebPage(query) {
    const homeView = document.getElementById('soma-browser-home');
    const searchView = document.getElementById('soma-search-results');
    const iframeView = document.getElementById('soma-iframe');
    const urlBar = document.getElementById('browser-url-bar');

    const isDirectUrl = /^https?:\/\//i.test(query) || (query.includes('.') && !query.includes(' '));

    if (isDirectUrl) {
        const targetUrl = /^https?:\/\//i.test(query) ? query : 'https://' + query;
        if (urlBar) urlBar.value = targetUrl;
        if (typeof toggleBrowserClearBtn === 'function') toggleBrowserClearBtn();
        if (homeView) homeView.classList.add('hidden');
        if (searchView) searchView.classList.add('hidden');
        if (iframeView) {
            iframeView.classList.remove('hidden');
            iframeView.src = targetUrl;
        }
        return;
    }

    // Text Search -> Original Soma Search with AI Overview + 4-5 links
    const slug = encodeURIComponent(query).replace(/%20/g, '+');
    if (urlBar) urlBar.value = `soma.com/${slug}`;
    const resInput = document.getElementById('soma-results-search-input');
    if (resInput) resInput.value = query;
    if (typeof toggleBrowserClearBtn === 'function') toggleBrowserClearBtn();
    if (homeView) homeView.classList.add('hidden');
    if (iframeView) iframeView.classList.add('hidden');
    if (searchView) searchView.classList.remove('hidden');
    performSomaSearch(query);
}

function filterSomaSearchView(mode) {
    document.getElementById('sr-tab-all')?.classList.toggle('active', mode === 'all');
    document.getElementById('sr-tab-overview')?.classList.toggle('active', mode === 'overview');
    document.getElementById('sr-tab-links')?.classList.toggle('active', mode === 'links');

    const ov = document.getElementById('soma-ai-overview-card');
    const list = document.getElementById('soma-search-links-list');
    if (ov) ov.style.display = (mode === 'links') ? 'none' : 'block';
    if (list) list.style.display = (mode === 'overview') ? 'none' : 'flex';
}

function speakSomaOverview() {
    if (!lastSomaOverviewText || !('speechSynthesis' in window)) return;
    try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(lastSomaOverviewText);
        window.speechSynthesis.speak(utter);
    } catch (e) {}
}

async function performSomaSearch(query) {
    const queryPill = document.getElementById('soma-search-query-pill');
    const ovText = document.getElementById('soma-overview-text');
    const linksList = document.getElementById('soma-search-links-list');
    if (queryPill) queryPill.innerText = `Results for "${query}"`;
    if (ovText) ovText.innerText = `Generating Soma AI Overview for "${query}"...`;
    if (linksList) linksList.innerHTML = '';
    filterSomaSearchView('all');

    let results = [];
    let overview = '';

    // Built-in instant match for Soma OS queries
    if (query.toLowerCase().includes('soma os')) {
        overview = 'Soma OS is a lightweight web-based desktop operating system built with HTML, CSS, and JavaScript. It runs directly in your browser with local persistence via localStorage and IndexedDB, featuring window management, Soma AI, Camera, Photos, Video Player, Audio Studio, Notepad, Paint, Calendar, and more.';
        results = [
            { title: 'SomaOS on GitHub', url: 'https://github.com/Mohith933/SomaOS', domain: 'github.com/Mohith933/SomaOS', snippet: 'Source code, README, and latest updates for the Soma OS web-based desktop project.' },
            { title: 'Wikipedia: Operating System', url: 'https://en.m.wikipedia.org/wiki/Operating_system', domain: 'en.m.wikipedia.org', snippet: 'Overview of how operating systems manage software, files, and hardware resources.' },
            { title: 'MDN Web Docs: IndexedDB API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API', domain: 'developer.mozilla.org', snippet: 'How browsers store photos, videos, and audio locally without a backend server.' },
            { title: 'MDN Web Docs: MediaRecorder', url: 'https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder', domain: 'developer.mozilla.org', snippet: 'Browser API used by Soma Camera and Audio Studio to record video and audio locally.' }
        ];
    } else {
        try {
            const apiUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=5&utf8=&format=json&origin=*&srsearch=${encodeURIComponent(query)}`;
            const resp = await fetch(apiUrl);
            const data = await resp.json();
            const hits = (data?.query?.search || []).slice(0, 5);

            results = hits.map(h => {
                const cleanSnippet = (h.snippet || '').replace(/<[^>]*>/g, '');
                const pageUrl = `https://en.m.wikipedia.org/wiki/${encodeURIComponent(h.title.replace(/ /g, '_'))}`;
                return {
                    title: h.title,
                    url: pageUrl,
                    domain: 'en.m.wikipedia.org',
                    snippet: cleanSnippet + '...'
                };
            });

            if (hits.length > 0) {
                const sumResp = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hits[0].title.replace(/ /g, '_'))}`);
                if (sumResp.ok) {
                    const sumData = await sumResp.json();
                    overview = sumData.extract || '';
                }
            }
        } catch (err) {
            overview = '';
        }

        if (!overview) {
            overview = `Here are quick web links for "${query}". You can open any result inside Soma Browser or launch it in a new browser tab.`;
        }
        if (results.length === 0) {
            results = [
                { title: `Search Wikipedia for "${query}"`, url: `https://en.m.wikipedia.org/w/index.php?search=${encodeURIComponent(query)}`, domain: 'en.m.wikipedia.org', snippet: 'Browse encyclopedia articles and summaries matching your search.' },
                { title: `Search DuckDuckGo for "${query}"`, url: `https://duckduckgo.com/?q=${encodeURIComponent(query)}`, domain: 'duckduckgo.com', snippet: 'Privacy-focused web search results (opens in a new tab).' },
                { title: `Search GitHub for "${query}"`, url: `https://github.com/search?q=${encodeURIComponent(query)}`, domain: 'github.com', snippet: 'Find open-source projects, code, and repositories.' },
                { title: `Search Internet Archive for "${query}"`, url: `https://archive.org/search?query=${encodeURIComponent(query)}`, domain: 'archive.org', snippet: 'Explore free books, media, and archived web pages.' }
            ];
        }
    }

    lastSomaOverviewText = overview;
    if (ovText) ovText.innerText = overview;

    if (linksList) {
        linksList.innerHTML = results.slice(0, 5).map(r => {
            const safeUrl = encodeURIComponent(r.url);
            return `
                <div class="soma-sr-link-card">
                    <div class="soma-sr-domain">${r.domain}</div>
                    <button class="soma-sr-title" onclick="openBookmark(decodeURIComponent('${safeUrl}'))">${r.title}</button>
                    <p class="soma-sr-snippet">${r.snippet}</p>
                    <div class="soma-sr-actions">
                        <button class="soma-sr-open-btn" onclick="openBookmark(decodeURIComponent('${safeUrl}'))">Open in Soma</button>
                        <button class="soma-sr-open-btn" onclick="window.open(decodeURIComponent('${safeUrl}'), '_blank')">New Tab ↗</button>
                    </div>
                </div>
            `;
        }).join('');
    }
}

function openBookmark(url) {
    loadWebPage(url);
}

function reloadSomaBrowser() {
    const iframeView = document.getElementById('soma-iframe');
    const searchView = document.getElementById('soma-search-results');
    const urlBar = document.getElementById('browser-url-bar');
    if (iframeView && !iframeView.classList.contains('hidden')) {
        iframeView.src = iframeView.src;
    } else if (searchView && !searchView.classList.contains('hidden') && urlBar?.value) {
        performSomaSearch(urlBar.value);
    }
}

function openInExternalTab() {
    const urlBar = document.getElementById('browser-url-bar');
    if (!urlBar || !urlBar.value || urlBar.value === 'soma://home') return;
    const val = urlBar.value.trim();
    const target = /^https?:\/\//i.test(val)
        ? val
        : (val.includes('.') && !val.includes(' ') ? 'https://' + val : `https://duckduckgo.com/?q=${encodeURIComponent(val)}`);
    window.open(target, '_blank');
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
// ⤢ FOUR-SIDED + CORNER WINDOW RESIZING (N, S, E, W, NE, NW, SE, SW)
// ============================================================================
let somaResizeState = {
    win: null,
    dir: 'se',
    startX: 0,
    startY: 0,
    startW: 0,
    startH: 0,
    startLeft: 0,
    startTop: 0
};

function startSomaWindowResize(e, win, dir = 'se') {
    if (!win || win.classList.contains('maximized')) return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof focusAppWindow === 'function') focusAppWindow(win.id);

    const rect = win.getBoundingClientRect();
    // Normalize any drag translate3d into explicit left/top so left/top edge resizing never jumps
    win.style.left = `${rect.left}px`;
    win.style.top = `${rect.top}px`;
    win.style.transform = 'none';
    win.setAttribute('data-soma-x', '0');
    win.setAttribute('data-soma-y', '0');
    win.style.width = `${rect.width}px`;
    win.style.height = `${rect.height}px`;

    somaResizeState = {
        win,
        dir,
        startX: e.clientX,
        startY: e.clientY,
        startW: rect.width,
        startH: rect.height,
        startLeft: rect.left,
        startTop: rect.top
    };

    win.classList.add('is-resizing');
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', performSomaWindowResize);
    document.addEventListener('mouseup', stopSomaWindowResize);
}

function performSomaWindowResize(e) {
    const { win, dir, startX, startY, startW, startH, startLeft, startTop } = somaResizeState;
    if (!win) return;

    const minW = 260;
    const minH = 200;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    let nextW = startW;
    let nextH = startH;
    let nextLeft = startLeft;
    let nextTop = startTop;

    if (dir.includes('e')) {
        nextW = Math.max(startW + dx, minW);
    }
    if (dir.includes('s')) {
        nextH = Math.max(startH + dy, minH);
    }
    if (dir.includes('w')) {
        const w = Math.max(startW - dx, minW);
        nextLeft = startLeft + (startW - w);
        nextW = w;
    }
    if (dir.includes('n')) {
        const h = Math.max(startH - dy, minH);
        nextTop = startTop + (startH - h);
        nextH = h;
    }

    win.style.width = `${nextW}px`;
    win.style.height = `${nextH}px`;
    win.style.left = `${nextLeft}px`;
    win.style.top = `${nextTop}px`;

}

function stopSomaWindowResize() {
    const win = somaResizeState.win;
    if (win) {
        win.classList.remove('is-resizing');
        if (win.id === 'app-paint' && typeof initPaint === 'function') {
            initPaint();
        }
    }
    somaResizeState.win = null;
    document.body.style.userSelect = '';
    document.removeEventListener('mousemove', performSomaWindowResize);
    document.removeEventListener('mouseup', stopSomaWindowResize);
}

function attachSomaResizeHandles() {
    const dirs = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
    document.querySelectorAll('.window').forEach(win => {
        dirs.forEach(dir => {
            if (dir === 'se') {
                if (win.querySelector('.soma-resize-handle')) return;
                const handle = document.createElement('div');
                handle.className = 'soma-resize-handle';
                handle.title = 'Resize Window';
                handle.addEventListener('mousedown', (e) => startSomaWindowResize(e, win, 'se'));
                win.appendChild(handle);
                return;
            }
            const cls = `soma-resize-${dir}`;
            if (win.querySelector(`.${cls}`)) return;
            const edge = document.createElement('div');
            edge.className = `soma-resize-edge ${cls}`;
            edge.addEventListener('mousedown', (e) => startSomaWindowResize(e, win, dir));
            win.appendChild(edge);
        });
    });
}

document.addEventListener('DOMContentLoaded', attachSomaResizeHandles);


function toggleBrowserClearBtn() {
    const input = document.getElementById('browser-url-bar');
    const clearBtn = document.getElementById('browser-clear-btn');
    if (!input || !clearBtn) return;
    clearBtn.classList.toggle('hidden', input.value.trim().length === 0);
}

function clearBrowserSearch() {
    const input = document.getElementById('browser-url-bar');
    if (input) {
        input.value = '';
        input.focus();
    }
    const resInput = document.getElementById('soma-results-search-input');
    if (resInput) resInput.value = '';
    toggleBrowserClearBtn();
    goSomaHome();
}

function syncBrowserProfileAvatar() {
    const chip = document.getElementById('browser-profile-chip');
    if (!chip) return;
    const avatar = localStorage.getItem('soma_avatar') || '👤';
    const name = localStorage.getItem('soma_username') || 'Soma User';
    chip.innerText = avatar;
    chip.title = name;
}

document.addEventListener('DOMContentLoaded', () => {
    syncBrowserProfileAvatar();
    toggleBrowserClearBtn();
});


// ============================================================================
// 📋 SOMA TASKS (PERSISTENT TO-DO LIST)
// ============================================================================
const SOMA_TASKS_KEY = 'soma_tasks_simple_v1';
let somaSimpleTasks = [];

function loadSomaSimpleTasks() {
    try {
        const raw = localStorage.getItem(SOMA_TASKS_KEY);
        somaSimpleTasks = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(somaSimpleTasks)) somaSimpleTasks = [];
    } catch (e) {
        somaSimpleTasks = [];
    }
    renderSomaSimpleTasks();
}

function saveSomaSimpleTasks() {
    localStorage.setItem(SOMA_TASKS_KEY, JSON.stringify(somaSimpleTasks));
}

function renderSomaSimpleTasks() {
    const listEl = document.getElementById('kanban-task-list');
    const pillEl = document.getElementById('tasks-count-pill');
    if (!listEl) return;

    const pendingCount = somaSimpleTasks.filter(t => !t.done).length;
    if (pillEl) pillEl.innerText = String(pendingCount);

    if (somaSimpleTasks.length === 0) {
        listEl.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.8rem;padding:24px 10px;">No tasks yet. Add one above!</div>`;
        return;
    }

    listEl.innerHTML = somaSimpleTasks.map((t, idx) => `
        <div class="soma-task-row ${t.done ? 'done' : ''}">
            <input type="checkbox" ${t.done ? 'checked' : ''} onchange="toggleSomaTaskDone(${idx})">
            <span class="soma-task-text">${t.text}</span>
            <button class="soma-task-del" title="Delete Task" onclick="deleteSomaSimpleTask(${idx})">✕</button>
        </div>
    `).join('');
}

function addSomaTask() {
    const input = document.getElementById('kanban-task-input');
    if (!input || !input.value.trim()) return;
    somaSimpleTasks.unshift({ text: input.value.trim(), done: false });
    input.value = '';
    saveSomaSimpleTasks();
    renderSomaSimpleTasks();
    if (typeof playSound === 'function') playSound('click');
}

function toggleSomaTaskDone(idx) {
    if (!somaSimpleTasks[idx]) return;
    somaSimpleTasks[idx].done = !somaSimpleTasks[idx].done;
    saveSomaSimpleTasks();
    renderSomaSimpleTasks();
}

function deleteSomaSimpleTask(idx) {
    somaSimpleTasks.splice(idx, 1);
    saveSomaSimpleTasks();
    renderSomaSimpleTasks();
}

document.addEventListener('DOMContentLoaded', loadSomaSimpleTasks);

// Auto-collapse Soma AI History sidebar when window is narrow (e.g., 2-pane split screen)
function initSomaAiSidebarObserver() {
    const aiWin = document.getElementById('app-soma-ai');
    const sidebar = document.getElementById('soma-ai-history-sidebar');
    const histBtn = document.getElementById('soma-ai-history-btn');
    if (!aiWin || !sidebar || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver((entries) => {
        const w = entries[0]?.contentRect?.width || aiWin.clientWidth;
        const isCompact = w > 0 && w <= 620;
        const wasCompact = aiWin.classList.contains('compact-sidebar');
        aiWin.classList.toggle('compact-sidebar', isCompact);
        if (isCompact && !wasCompact) {
            sidebar.classList.add('hidden');
            if (histBtn) histBtn.classList.remove('active');
        }
    });
    ro.observe(aiWin);

    // Click/touch outside the drawer in compact mode closes the sidebar
    aiWin.addEventListener('pointerdown', (e) => {
        if (!aiWin.classList.contains('compact-sidebar')) return;
        if (sidebar.classList.contains('hidden')) return;
        if (sidebar.contains(e.target)) return;
        if (histBtn && histBtn.contains(e.target)) return;
        sidebar.classList.add('hidden');
        if (histBtn) histBtn.classList.remove('active');
    });
}

function closeSomaAiSidebarIfCompact() {
    const aiWin = document.getElementById('app-soma-ai');
    const sidebar = document.getElementById('soma-ai-history-sidebar');
    const histBtn = document.getElementById('soma-ai-history-btn');
    if (aiWin && aiWin.classList.contains('compact-sidebar') && sidebar) {
        sidebar.classList.add('hidden');
        if (histBtn) histBtn.classList.remove('active');
    }
}
document.addEventListener('DOMContentLoaded', initSomaAiSidebarObserver);

// ============================================================================
// ⚙️ SETTINGS 4-TAB HELPERS (HOME, SYSTEM, PERSONALIZATION, ABOUT)
// ============================================================================
function openSettingsQuickTab(tabName) {
    const btn = document.querySelector(`.settings-nav-btn[data-tab="${tabName}"]`);
    if (typeof switchSettingsTab === 'function') {
        switchSettingsTab(tabName, btn);
    }
    if (tabName === 'system') refreshSettingsSystemInfo();
    if (tabName === 'home') refreshSettingsHomeInfo();
}

function refreshSettingsHomeInfo() {
    const av = document.getElementById('set-home-avatar');
    const nm = document.getElementById('set-home-name');
    const th = document.getElementById('set-home-theme-label');
    if (av) av.textContent = localStorage.getItem('soma_avatar') || '👤';
    if (nm) nm.textContent = localStorage.getItem('soma_username') || 'Soma User';
    if (th) {
        const isDark = document.body.classList.contains('dark-theme') || document.documentElement.getAttribute('data-theme') === 'dark';
        th.textContent = isDark ? 'Dark Theme' : 'Light Theme';
    }
}

function refreshSettingsSystemInfo() {
    const net = document.getElementById('set-sys-net');
    const bat = document.getElementById('set-sys-bat');
    const res = document.getElementById('set-sys-res');
    const st = document.getElementById('set-sys-storage');

    if (net) net.textContent = navigator.onLine ? 'Online' : 'Offline';
    if (res) res.textContent = `${window.innerWidth} × ${window.innerHeight}`;
    if (st) {
        let bytes = 0;
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i) || '';
            bytes += (k.length + (localStorage.getItem(k) || '').length) * 2;
        }
        st.textContent = bytes > 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${bytes} B`;
    }
    if (bat) {
        if (navigator.getBattery) {
            navigator.getBattery().then(b => {
                bat.textContent = `${Math.round(b.level * 100)}%${b.charging ? ' ⚡' : ''}`;
            }).catch(() => { bat.textContent = 'Ready'; });
        } else {
            bat.textContent = 'Plugged / N/A';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    refreshSettingsHomeInfo();
    refreshSettingsSystemInfo();
});

// ============================================================================
// ◧◨ 2-PANE SPLIT SCREEN (DRAG-TO-EDGE + ALT + LEFT/RIGHT)
// ============================================================================
let _somaPendingSnapSide = null;

function getOrCreateSomaSnapPreview() {
    let el = document.getElementById('soma-snap-preview');
    if (!el) {
        el = document.createElement('div');
        el.id = 'soma-snap-preview';
        el.className = 'soma-snap-preview hidden';
        document.body.appendChild(el);
    }
    return el;
}

function updateSomaSnapPreview(clientX) {
    const preview = getOrCreateSomaSnapPreview();
    if (clientX <= 24) {
        _somaPendingSnapSide = 'left';
        preview.classList.remove('hidden', 'right');
        preview.classList.add('left');
    } else if (clientX >= window.innerWidth - 24) {
        _somaPendingSnapSide = 'right';
        preview.classList.remove('hidden', 'left');
        preview.classList.add('right');
    } else {
        hideSomaSnapPreview();
    }
}

function hideSomaSnapPreview() {
    _somaPendingSnapSide = null;
    const el = document.getElementById('soma-snap-preview');
    if (el) {
        el.classList.add('hidden');
        el.classList.remove('left', 'right');
    }
}

function applySomaWindowSnap(win, side) {
    if (!win || (side !== 'left' && side !== 'right')) return;
    if (!win.classList.contains('snap-left') && !win.classList.contains('snap-right') && !win.classList.contains('maximized')) {
        const rect = win.getBoundingClientRect();
        win.setAttribute('data-pre-snap-w', `${rect.width}px`);
        win.setAttribute('data-pre-snap-h', `${rect.height}px`);
    }
    win.classList.remove('maximized', 'snap-left', 'snap-right');
    win.style.transform = 'none';
    win.setAttribute('data-soma-x', '0');
    win.setAttribute('data-soma-y', '0');
    win.classList.add(side === 'left' ? 'snap-left' : 'snap-right');
    if (typeof focusAppWindow === 'function') focusAppWindow(win.id);
    if (win.id === 'app-paint' && typeof initPaint === 'function') {
        setTimeout(initPaint, 60);
    }
}

function getTopVisibleSomaWindow() {
    let topWin = null;
    let maxZ = -1;
    document.querySelectorAll('.window').forEach(w => {
        if (w.classList.contains('hidden') || w.classList.contains('minimized')) return;
        const z = parseInt(window.getComputedStyle(w).zIndex, 10) || 0;
        if (z >= maxZ) { maxZ = z; topWin = w; }
    });
    return topWin;
}

document.addEventListener('keydown', (e) => {
    if (!e.altKey) return;
    if (e.key === 'ArrowLeft') {
        const top = getTopVisibleSomaWindow();
        if (top) { e.preventDefault(); applySomaWindowSnap(top, 'left'); }
    } else if (e.key === 'ArrowRight') {
        const top = getTopVisibleSomaWindow();
        if (top) { e.preventDefault(); applySomaWindowSnap(top, 'right'); }
    }
});

// ============================================================================
// 🚀 MODERN START MENU & 🎛️ CONTROL CENTER HELPERS
// ============================================================================
function filterStartMenuApps(query) {
    const q = (query || '').trim().toLowerCase();
    const tiles = document.querySelectorAll('#start-menu-apps-grid .soma-sm-tile');
    let visibleCount = 0;
    tiles.forEach(tile => {
        const hay = `${tile.getAttribute('data-name') || ''} ${tile.textContent || ''}`.toLowerCase();
        const show = !q || hay.includes(q);
        tile.style.display = show ? 'flex' : 'none';
        if (show) visibleCount++;
    });
    const emptyEl = document.getElementById('start-menu-no-match');
    if (emptyEl) emptyEl.classList.toggle('hidden', visibleCount > 0);
}

function syncStartMenuUser() {
    const name = localStorage.getItem('soma_username') || localStorage.getItem('soma-user-name') || 'Soma User';
    const avatar = localStorage.getItem('soma_avatar') || '👨‍💻';
    const nameEl = document.getElementById('start-user-name');
    const avEl = document.getElementById('start-user-avatar');
    if (nameEl) nameEl.textContent = name;
    if (avEl) avEl.textContent = avatar;
}

function toggleControlCenter(forceState = null) {
    const cc = document.getElementById('soma-control-center');
    if (!cc) return;
    const willOpen = forceState !== null ? forceState : cc.classList.contains('hidden');
    cc.classList.toggle('hidden', !willOpen);
    if (willOpen) {
        const sm = document.getElementById('start-menu');
        if (sm) sm.classList.add('hidden');
        refreshControlCenterStatus();
        if (typeof playSound === 'function') playSound('click');
    }
}

function refreshControlCenterStatus() {
    const wifiLabel = document.getElementById('cc-wifi-label');
    const wifiTile = document.getElementById('cc-wifi-tile');
    const online = navigator.onLine;
    if (wifiLabel) wifiLabel.textContent = online ? 'Online' : 'Offline';
    if (wifiTile) wifiTile.classList.toggle('active', online);

    const nightLabel = document.getElementById('cc-night-label');
    const nightTile = document.getElementById('cc-night-tile');
    const isDark = document.body.classList.contains('dark-theme') || document.body.classList.contains('dark-mode') || localStorage.getItem('soma-theme') === 'dark';
    if (nightLabel) nightLabel.textContent = isDark ? 'On' : 'Off';
    if (nightTile) nightTile.classList.toggle('active', isDark);

    const batBadge = document.getElementById('cc-battery-badge');
    if (batBadge) {
        if (navigator.getBattery) {
            navigator.getBattery().then(b => {
                batBadge.innerHTML = `<i class="fas ${b.charging ? 'fa-bolt' : 'fa-battery-three-quarters'}"></i> ${Math.round(b.level * 100)}%`;
            }).catch(() => { batBadge.innerHTML = '<i class="fas fa-battery-three-quarters"></i> Ready'; });
        } else {
            batBadge.innerHTML = '<i class="fas fa-plug"></i> AC';
        }
    }
}

function setSomaBrightness(val) {
    const pct = Math.max(35, Math.min(100, parseInt(val, 10) || 100));
    const overlay = document.getElementById('soma-brightness-overlay');
    const label = document.getElementById('cc-brightness-val');
    if (overlay) {
        overlay.style.opacity = String(((100 - pct) / 100) * 0.75);
    }
    if (label) label.textContent = `${pct}%`;
    localStorage.setItem('soma-brightness', String(pct));
}

document.addEventListener('pointerdown', (e) => {
    const cc = document.getElementById('soma-control-center');
    const trig = document.getElementById('taskbar-cc-trigger');
    if (cc && !cc.classList.contains('hidden')) {
        if (!cc.contains(e.target) && (!trig || !trig.contains(e.target))) {
            cc.classList.add('hidden');
        }
    }
});

document.addEventListener('DOMContentLoaded', () => {
    syncStartMenuUser();
    const savedBri = localStorage.getItem('soma-brightness') || '100';
    const slider = document.getElementById('cc-brightness-slider');
    if (slider) slider.value = savedBri;
    setSomaBrightness(savedBri);
});
// ============================================================================
// 🌤️ SOMA WEATHER (FREE OPEN-METEO API, ZERO KEY REQUIRED)
// ============================================================================
const SOMA_WEATHER_KEY = 'soma_weather_city_v1';

function somaWmoInfo(code) {
    if (code === 0) return { icon: '☀️', label: 'Clear Sky' };
    if (code <= 3) return { icon: '⛅', label: 'Partly Cloudy' };
    if (code <= 48) return { icon: '🌫️', label: 'Foggy' };
    if (code <= 67) return { icon: '🌧️', label: 'Rain' };
    if (code <= 77) return { icon: '❄️', label: 'Snow' };
    if (code <= 82) return { icon: '🌦️', label: 'Showers' };
    return { icon: '⛈️', label: 'Thunderstorm' };
}

async function searchSomaWeatherCity() {
    const input = document.getElementById('weather-city-input');
    const q = (input?.value || '').trim();
    if (!q) return;
    localStorage.setItem(SOMA_WEATHER_KEY, q);
    await loadSomaWeather(q);
}

async function loadSomaWeather(cityOverride = null) {
    const cityName = (cityOverride || localStorage.getItem(SOMA_WEATHER_KEY) || 'Nellore').trim();
    const cityEl = document.getElementById('weather-city');
    const descEl = document.getElementById('weather-desc');
    const tempEl = document.getElementById('weather-temp');
    const iconEl = document.getElementById('weather-icon');
    const hlEl = document.getElementById('weather-hl');
    const humEl = document.getElementById('weather-humidity');
    const windEl = document.getElementById('weather-wind');
    const fcEl = document.getElementById('weather-forecast-row');

    if (cityEl) cityEl.textContent = cityName;
    if (descEl) descEl.textContent = 'Loading...';

    try {
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`);
        const geo = await geoRes.json();
        const place = geo?.results?.[0];
        if (!place) {
            if (descEl) descEl.textContent = 'City not found';
            return;
        }

        const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&timezone=auto&forecast_days=5`;
        const wRes = await fetch(wUrl);
        const w = await wRes.json();
        const cur = w.current || {};
        const daily = w.daily || {};
        const info = somaWmoInfo(cur.weather_code ?? 0);

        if (iconEl) iconEl.textContent = info.icon;
        if (tempEl) tempEl.textContent = `${Math.round(cur.temperature_2m ?? 0)}°C`;
        if (cityEl) cityEl.textContent = `${place.name}${place.country_code ? ', ' + place.country_code : ''}`;
        if (descEl) descEl.textContent = info.label;
        if (humEl) humEl.textContent = `${cur.relative_humidity_2m ?? '--'}%`;
        if (windEl) windEl.textContent = `${Math.round(cur.wind_speed_10m ?? 0)} km/h`;
        if (hlEl && daily.temperature_2m_max?.length) {
            hlEl.textContent = `${Math.round(daily.temperature_2m_max[0])}° / ${Math.round(daily.temperature_2m_min[0])}°`;
        }
        const feelsEl = document.getElementById('weather-feels');
        const rainEl = document.getElementById('weather-rain');
        const sunEl = document.getElementById('weather-sun');
        const hrEl = document.getElementById('weather-hourly-row');
        if (feelsEl) feelsEl.textContent = `${Math.round(cur.apparent_temperature ?? cur.temperature_2m ?? 0)}°C`;
        if (rainEl) rainEl.textContent = `${daily.precipitation_probability_max?.[0] ?? 0}%`;
        if (sunEl && daily.sunrise?.[0] && daily.sunset?.[0]) {
            const sr = daily.sunrise[0].slice(11, 16);
            const ss = daily.sunset[0].slice(11, 16);
            sunEl.textContent = `${sr} / ${ss}`;
        }
        if (hrEl && Array.isArray(w.hourly?.time)) {
            const nowIso = (cur.time || '').slice(0, 13);
            let startIdx = w.hourly.time.findIndex(t => t.slice(0, 13) >= nowIso);
            if (startIdx < 0) startIdx = 0;
            hrEl.innerHTML = w.hourly.time.slice(startIdx, startIdx + 6).map((tStr, i) => {
                const idx = startIdx + i;
                const hi = somaWmoInfo(w.hourly.weather_code?.[idx] ?? 0);
                const lbl = i === 0 ? 'Now' : tStr.slice(11, 16);
                return `
                    <div class="soma-w-hour">
                        <small>${lbl}</small>
                        <span>${hi.icon}</span>
                        <b>${Math.round(w.hourly.temperature_2m?.[idx] ?? 0)}°</b>
                    </div>
                `;
            }).join('');
        }

        if (fcEl && Array.isArray(daily.time)) {
            fcEl.innerHTML = daily.time.slice(0, 5).map((dateStr, i) => {
                const d = new Date(dateStr + 'T00:00:00');
                const day = i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
                const wi = somaWmoInfo(daily.weather_code?.[i] ?? 0);
                return `
                    <div class="soma-w-day">
                        <small>${day}</small>
                        <span>${wi.icon}</span>
                        <b>${Math.round(daily.temperature_2m_max?.[i] ?? 0)}°</b>
                        <small class="low">${Math.round(daily.temperature_2m_min?.[i] ?? 0)}°</small>
                    </div>
                `;
            }).join('');
        }
    } catch (err) {
        if (descEl) descEl.textContent = 'Offline — check connection';
    }
}

// ============================================================================
// 💽 REAL INDEXEDDB STORAGE / C: DRIVE PROGRESS CALCULATOR
// ============================================================================
function formatSomaBytes(bytes) {
    if (!bytes || bytes <= 0) return '0 KB';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

async function computeSomaStorageUsage() {
    let used = 0;
    const quota = 50 * 1024 * 1024; // 50 MB Soma OS web IndexedDB quota

    try {
        // Sum real IndexedDB blob sizes
        if (typeof idbGetAllMedia === 'function') {
            const recs = await idbGetAllMedia();
            recs.forEach(r => {
                if (r && r.blob && typeof r.blob.size === 'number') used += r.blob.size;
            });
        }
        // Add localStorage text size
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i) || '';
            used += (k.length + (localStorage.getItem(k) || '').length) * 2;
        }
    } catch (e) {}

    const pct = quota > 0 ? Math.min(100, Math.max(used > 0 ? 1 : 0, (used / quota) * 100)) : 0;
    return { used, quota, pct };
}

async function updateExplorerStorageUI() {
    const { used, quota, pct } = await computeSomaStorageUsage();
    const pctText = `${pct < 1 && pct > 0 ? '<1' : Math.round(pct)}%`;
    const labelText = `${formatSomaBytes(used)} used of ${formatSomaBytes(quota)}`;

    const escPct = document.getElementById('esc-pct');
    const escFill = document.getElementById('esc-bar-fill');
    const escLabel = document.getElementById('esc-label');
    if (escPct) escPct.textContent = pctText;
    if (escFill) escFill.style.width = `${Math.max(pct, used > 0 ? 3 : 0)}%`;
    if (escLabel) escLabel.textContent = labelText;

    // Also update inline C: Drive bar if Computer view is open
    const cdFill = document.getElementById('c-drive-bar-fill');
    const cdLabel = document.getElementById('c-drive-bar-label');
    if (cdFill) cdFill.style.width = `${Math.max(pct, used > 0 ? 3 : 0)}%`;
    if (cdLabel) cdLabel.textContent = labelText;
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(updateExplorerStorageUI, 300);
});
