import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  initiateLockdown: (config) => ipcRenderer.send('initiate-lockdown', config),
  endBreak: () => ipcRenderer.send('end-break'),
  onTriggerBreak: (callback) => ipcRenderer.on('trigger-break', (_event, ...args) => callback(...args)),
  onViolation: (callback) => ipcRenderer.on('violation', (event, data) => callback(data))
})
