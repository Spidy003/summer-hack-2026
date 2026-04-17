import { app, BrowserWindow, globalShortcut, ipcMain } from 'electron';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));

let mainWindow;
let trackingInterval = null;
let lockdownTimer = null;
let isViolationActive = false;

function killDistractions(allowedApps = []) {
  const blocked = [
    'chrome.exe',
    'msedge.exe',
    'firefox.exe',
    'notepad.exe'
  ];

  blocked.forEach(app => {
    // Don't kill if the app is in the allowed list
    const appName = app.replace('.exe', '');
    if (allowedApps.includes(appName)) return;

    exec(`taskkill /F /IM ${app}`, () => { });
  });
}

function triggerDistraction() {
  if (isViolationActive) return;
  isViolationActive = true;
  mainWindow.setIgnoreMouseEvents(false);
  mainWindow.setOpacity(1.0);
  mainWindow.setKiosk(true);
  mainWindow.setAlwaysOnTop(true, 'screen-saver');
  mainWindow.show();
  mainWindow.restore();
  mainWindow.focus();
  mainWindow.webContents.send('violation', {
    app: 'PRIMARY APP CLOSED OR UNAUTHORIZED APP'
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    backgroundColor: '#000000',
    center: true,
    show: true,
    transparent: false,
    frame: false,
    alwaysOnTop: true,
    webPreferences: {
      preload: join(__dirname, 'preload.mjs'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ─── LOCKDOWN ENGINE ───────────────────────────────────────────────────────

ipcMain.on('initiate-lockdown', (event, config) => {
  const { allowedApps, primaryApp, duration, strictMode } = config;

  if (strictMode) {
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
    const keys = [
      'Alt+Tab',
      'Alt+F4',
      'CommandOrControl+Tab',
      'CommandOrControl+Esc',
      'F11',
      'F12'
    ];
    keys.forEach(k => {
      try { globalShortcut.register(k, () => { }); } catch (e) { }
    });
    try { globalShortcut.register('Super', () => { }); } catch (e) { }
  }

  globalShortcut.register('CommandOrControl+Shift+X', () => { app.quit(); });

  const appMap = {
    'vscode': { cmd: 'code', name: 'Visual Studio Code', search: 'code' },
    'word': { cmd: 'start winword', name: 'Word', search: 'winword' },
    'ppt': { cmd: 'start powerpnt', name: 'PowerPoint', search: 'powerpnt' },
    'excel': { cmd: 'start excel', name: 'Excel', search: 'excel' },
    'notepad': { cmd: 'notepad', name: 'Notepad', search: 'notepad' },
    'calculator': { cmd: 'calc', name: 'Calculator', search: 'calculator' },
    'git': { cmd: 'start "" "C:\\Program Files\\Git\\git-bash.exe"', name: 'Git Bash', search: 'sh' },
    'snippingtool': { cmd: 'snippingtool', name: 'Snipping Tool', search: 'snippingtool' }
  };

  // Launch all allowed apps
  allowedApps.forEach(appKey => {
    const target = appMap[appKey];
    if (target) {
      exec(target.cmd, (err) => {
        if (err) exec(`start ${target.cmd}`);
      });
    }
  });

  const primary = appMap[primaryApp] || appMap['vscode'];

  mainWindow.setOpacity(0.0);
  mainWindow.setIgnoreMouseEvents(true);
  mainWindow.minimize();

  setTimeout(() => {
    const ps = `
      $wshell = New-Object -ComObject WScript.Shell;
      $wshell.AppActivate('${primary.name}');
      Sleep 1;
      $wshell.SendKeys('{F11}');
    `;
    exec(`powershell -Command "${ps.replace(/\n/g, '')}"`);
  }, 2000);

  const getActiveWindowPS = `
    Add-Type '[DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();' -Name Window -Namespace Win32;
    $hwnd = [Win32.Window]::GetForegroundWindow();
    if ($hwnd -ne [IntPtr]::Zero) {
      $proc = Get-Process | Where-Object { $_.MainWindowHandle -eq $hwnd };
      if ($proc) { $proc.ProcessName + "|" + $proc.MainWindowTitle }
      else { "unknown|unknown" }
    } else { "none|none" }
  `.replace(/\n/g, ' ');

  if (trackingInterval) clearInterval(trackingInterval);

  setInterval(() => {
    killDistractions(allowedApps);
  }, 3000);

  setTimeout(() => {
    trackingInterval = setInterval(() => {
      exec('tasklist', (err, stdout) => {
        const running = stdout.toLowerCase();
        const primaryRunning = running.includes(primary.search);

        if (!primaryRunning) {
          console.log('[WARDEN] PRIMARY APP CLOSED!');
          triggerDistraction();
          return;
        }

        exec(`powershell -Command "${getActiveWindowPS}"`, (err, stdout) => {
          if (err || !stdout) return;

          const output = stdout.toString().trim().toLowerCase();
          if (!output.includes('|')) return;
          const [activeApp, activeTitle] = output.split('|');

          const isAllowed = allowedApps.some(appKey => {
            const app = appMap[appKey];
            return app && activeApp.includes(app.search);
          });

          const isSelf = activeTitle.includes('focus os') || activeApp.includes('electron') || activeApp.includes('none');

          if (isAllowed) {
            isViolationActive = false;
            mainWindow.setOpacity(0.0);
            mainWindow.setIgnoreMouseEvents(true);
            mainWindow.setKiosk(false);
          } else if (isSelf) {
            if (!isViolationActive) {
              mainWindow.setOpacity(0.0);
              mainWindow.setIgnoreMouseEvents(true);
              mainWindow.setKiosk(false);
            }
          } else {
            console.log('[VIOLATION]', activeApp);
            if (strictMode) {
              triggerDistraction();
            }
          }
        });
      });
    }, 800);
  }, 5000);

  const sessionMs = (duration || 30) * 60 * 1000;
  if (lockdownTimer) clearInterval(lockdownTimer);
  lockdownTimer = setInterval(() => {
    isViolationActive = true;
    mainWindow.setOpacity(1.0);
    mainWindow.setIgnoreMouseEvents(false);
    mainWindow.setKiosk(true);
    mainWindow.restore();
    mainWindow.focus();
    mainWindow.webContents.send('trigger-break');
  }, sessionMs);
});

ipcMain.on('end-break', () => { app.quit(); });