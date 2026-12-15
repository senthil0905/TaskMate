import { useState, useEffect } from 'react';

/**
 * Hook to detect Electron environment and access Electron APIs
 */
export function useElectron() {
  const [isElectron, setIsElectron] = useState(false);
  const [electronAPI, setElectronAPI] = useState(null);
  const [apiUrl, setApiUrl] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Check if already available
    if (window.electronAPI?.isElectron) {
      setIsElectron(true);
      setElectronAPI(window.electronAPI);
      setApiUrl(window.electronAPI.getApiUrl());
      setIsReady(true);
      return;
    }

    // Wait for electron-ready event
    const handleReady = () => {
      if (window.electronAPI?.isElectron) {
        setIsElectron(true);
        setElectronAPI(window.electronAPI);
        setApiUrl(window.electronAPI.getApiUrl());
      }
      setIsReady(true);
    };

    const handleApiReady = () => {
      if (window.electronAPI?.isElectron) {
        setApiUrl(window.electronAPI.getApiUrl());
      }
    };

    window.addEventListener('electron-ready', handleReady);
    window.addEventListener('electron-api-ready', handleApiReady);

    // Timeout fallback
    const timeout = setTimeout(() => {
      setIsReady(true);
    }, 1000);

    return () => {
      window.removeEventListener('electron-ready', handleReady);
      window.removeEventListener('electron-api-ready', handleApiReady);
      clearTimeout(timeout);
    };
  }, []);

  return {
    isElectron,
    electronAPI,
    apiUrl,
    isReady,
    // Convenience methods
    minimize: () => electronAPI?.minimize?.(),
    maximize: () => electronAPI?.maximize?.(),
    close: () => electronAPI?.close?.(),
    showSaveDialog: (options) => electronAPI?.showSaveDialog?.(options),
    showOpenDialog: (options) => electronAPI?.showOpenDialog?.(options),
    onUpdateAvailable: (callback) => electronAPI?.onUpdateAvailable?.(callback),
    onUpdateDownloaded: (callback) => electronAPI?.onUpdateDownloaded?.(callback),
  };
}

export default useElectron;