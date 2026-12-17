const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');

let mainWindow = null;
let pythonProcess = null;
const BACKEND_PORT = 8000;
const AUTH_TOKEN = crypto.randomBytes(32).toString('hex');

function getPythonExecutable() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'osu-backend', 'main.exe');
  } else {
    return path.join(__dirname, '..', '..', 'osu-backend', 'dist', 'main', 'main.exe');
  }
}

function startPythonBackend() {
  const pythonExecutable = getPythonExecutable();
  const args = [];
  
  // Resolve Electron user data directory for SQLite & Downloads isolation outside installation dir
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'osu_recommendations.db');
  const downloadPath = path.join(userDataPath, 'Downloads');
  const logPath = path.join(userDataPath, 'logs');

  if (!fs.existsSync(downloadPath)) {
    fs.mkdirSync(downloadPath, { recursive: true });
  }
  if (!fs.existsSync(logPath)) {
    fs.mkdirSync(logPath, { recursive: true });
  }

  // Load OSU_CLIENT_ID and OSU_CLIENT_SECRET from userData .env or dev osu-backend/.env
  const envVarsFromFile = {};
  const candidateEnvPaths = [
    path.join(userDataPath, '.env'),
    ...(app.isPackaged ? [] : [path.join(__dirname, '..', '..', 'osu-backend', '.env')]),
  ];
  for (const envFile of candidateEnvPaths) {
    if (fs.existsSync(envFile)) {
      const content = fs.readFileSync(envFile, 'utf8');
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx > 0) {
          const k = trimmed.slice(0, eqIdx).trim();
          const v = trimmed.slice(eqIdx + 1).trim();
          if (!(k in envVarsFromFile)) {
            envVarsFromFile[k] = v;
          }
        }
      }
    }
  }

  const env = {
    ...process.env,
    ...envVarsFromFile,
    PORT: BACKEND_PORT.toString(),
    OSU_API_AUTH_TOKEN: AUTH_TOKEN,
    FRONTEND_ORIGIN: `http://127.0.0.1:${BACKEND_PORT}`,
    DATABASE_URL: `sqlite:///${dbPath.replace(/\\/g, '/')}`,
    DEFAULT_DOWNLOAD_PATH: downloadPath.replace(/\\/g, '/'),
    LOG_DIR: logPath.replace(/\\/g, '/')
  };

  console.log(`Starting Python backend with userData: ${userDataPath}`);

  try {
    pythonProcess = spawn(pythonExecutable, args, { env });

    const logFileStream = fs.createWriteStream(path.join(logPath, 'backend_stdout.log'), { flags: 'a' });

    pythonProcess.stdout.on('data', (data) => {
      const msg = data.toString();
      console.log(`[FastAPI stdout]: ${msg}`);
      logFileStream.write(msg);
    });

    pythonProcess.stderr.on('data', (data) => {
      const msg = data.toString();
      console.error(`[FastAPI stderr]: ${msg}`);
      logFileStream.write(`[STDERR] ${msg}`);
    });

    pythonProcess.on('close', (code) => {
      console.log(`FastAPI process exited with code ${code}`);
      logFileStream.end();
    });
  } catch (err) {
    console.error('Failed to start Python backend process:', err);
  }
}

function checkBackendHealth(retries = 30, interval = 1000) {
  return new Promise((resolve, reject) => {
    let attempts = 0;

    const timer = setInterval(() => {
      attempts++;
      http.get(`http://127.0.0.1:${BACKEND_PORT}/api/health`, (res) => {
        if (res.statusCode === 200) {
          clearInterval(timer);
          resolve(true);
        } else {
          if (attempts >= retries) {
            clearInterval(timer);
            reject(new Error('Backend health check returned non-200 status'));
          }
        }
      }).on('error', () => {
        if (attempts >= retries) {
          clearInterval(timer);
          reject(new Error('Backend health check connection failed'));
        }
      });
    }, interval);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  startPythonBackend();

  try {
    await checkBackendHealth();
    console.log('FastAPI backend is healthy and responding.');
  } catch (err) {
    console.error('Warning: FastAPI backend did not respond in time:', err);
  }

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (pythonProcess) {
    console.log('Terminating FastAPI backend process...');
    pythonProcess.kill();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('get-backend-config', () => {
  return {
    baseUrl: `http://127.0.0.1:${BACKEND_PORT}/api`,
    authToken: AUTH_TOKEN,
  };
});
