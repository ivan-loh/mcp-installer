const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);
const os = require('os');

let mainWindow;

// Get Claude Desktop config path based on platform
function getClaudeConfigPath() {
  const platform = process.platform;
  const homeDir = os.homedir();

  if (platform === 'darwin') {
    return path.join(homeDir, 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json');
  } else if (platform === 'win32') {
    return path.join(homeDir, 'AppData', 'Roaming', 'Claude', 'claude_desktop_config.json');
  } else {
    // Linux
    return path.join(homeDir, '.config', 'Claude', 'claude_desktop_config.json');
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    icon: path.join(__dirname, '../assets/icon.png')
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // Open DevTools in development mode
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers

// Read Claude Desktop config
ipcMain.handle('read-config', async () => {
  try {
    const configPath = getClaudeConfigPath();
    const configDir = path.dirname(configPath);

    // Ensure directory exists
    await fs.mkdir(configDir, { recursive: true });

    try {
      const data = await fs.readFile(configPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      if (error.code === 'ENOENT') {
        // Config file doesn't exist, return default structure
        return { mcpServers: {} };
      }
      throw error;
    }
  } catch (error) {
    console.error('Error reading config:', error);
    throw error;
  }
});

// Write Claude Desktop config
ipcMain.handle('write-config', async (event, config) => {
  try {
    const configPath = getClaudeConfigPath();
    const configDir = path.dirname(configPath);

    // Ensure directory exists
    await fs.mkdir(configDir, { recursive: true });

    // Write config with pretty formatting
    await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf8');

    return { success: true };
  } catch (error) {
    console.error('Error writing config:', error);
    throw error;
  }
});

// Get config file path
ipcMain.handle('get-config-path', async () => {
  return getClaudeConfigPath();
});

// Install NPM package
ipcMain.handle('install-npm-package', async (event, packageName) => {
  try {
    const { stdout, stderr } = await execPromise(`npm install -g ${packageName}`);
    return { success: true, stdout, stderr };
  } catch (error) {
    console.error('Error installing package:', error);
    throw error;
  }
});

// Check if NPM package is installed
ipcMain.handle('check-package-installed', async (event, packageName) => {
  try {
    const { stdout } = await execPromise(`npm list -g ${packageName} --depth=0`);
    return { installed: true, output: stdout };
  } catch (error) {
    return { installed: false };
  }
});

// Get installed NPM packages
ipcMain.handle('get-installed-packages', async () => {
  try {
    const { stdout } = await execPromise('npm list -g --depth=0 --json');
    const packages = JSON.parse(stdout);
    return packages.dependencies || {};
  } catch (error) {
    console.error('Error getting packages:', error);
    return {};
  }
});

// Select directory dialog
ipcMain.handle('select-directory', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// Restart Claude Desktop (if running)
ipcMain.handle('restart-claude', async () => {
  try {
    const platform = process.platform;

    if (platform === 'darwin') {
      await execPromise('killall Claude 2>/dev/null || true');
      await execPromise('open -a Claude 2>/dev/null || true');
    } else if (platform === 'win32') {
      await execPromise('taskkill /IM Claude.exe /F 2>nul || echo.');
      // Windows users need to manually restart
    } else {
      // Linux - Claude Desktop might not be running
      await execPromise('pkill -f claude 2>/dev/null || true');
    }

    return { success: true };
  } catch (error) {
    console.error('Error restarting Claude:', error);
    return { success: false, error: error.message };
  }
});
