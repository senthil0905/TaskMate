const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // App info
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  getPlatform: () => ipcRenderer.invoke('app:getPlatform'),
  quit: () => ipcRenderer.invoke('app:quit'),

  // Dialogs
  showSaveDialog: (options) => ipcRenderer.invoke('dialog:showSaveDialog', options),
  showOpenDialog: (options) => ipcRenderer.invoke('dialog:showOpenDialog', options),

  // Window controls
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),

  // Auto-updater events
  onUpdateAvailable: (callback) => {
    ipcRenderer.on('update:available', callback);
    return () => ipcRenderer.off('update:available', callback);
  },
  onUpdateDownloaded: (callback) => {
    ipcRenderer.on('update:downloaded', callback);
    return () => ipcRenderer.off('update:downloaded', callback);
  },

  // Platform info
  platform: process.platform,
  isElectron: true,

  // API Configuration
  getApiUrl: () => window.__TASKMATE_API_URL__ || 'http://localhost:5000/api'
});

// Notify the renderer that Electron is ready
window.addEventListener('DOMContentLoaded', () => {
  window.dispatchEvent(new CustomEvent('electron-ready'));
  
  // Also listen for API URL injection
  window.addEventListener('taskmate-api-url-ready', () => {
    window.dispatchEvent(new CustomEvent('electron-api-ready'));
  });
});