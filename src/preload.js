const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Config operations
  readConfig: () => ipcRenderer.invoke('read-config'),
  writeConfig: (config) => ipcRenderer.invoke('write-config', config),
  getConfigPath: () => ipcRenderer.invoke('get-config-path'),

  // Package management
  installNpmPackage: (packageName) => ipcRenderer.invoke('install-npm-package', packageName),
  checkPackageInstalled: (packageName) => ipcRenderer.invoke('check-package-installed', packageName),
  getInstalledPackages: () => ipcRenderer.invoke('get-installed-packages'),

  // UI operations
  selectDirectory: () => ipcRenderer.invoke('select-directory'),

  // Claude Desktop operations
  restartClaude: () => ipcRenderer.invoke('restart-claude')
});
