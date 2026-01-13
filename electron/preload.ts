import { ipcRenderer, contextBridge } from 'electron'

// Soporte para contextIsolation: true
if (process.contextIsolated) {
    contextBridge.exposeInMainWorld('ipcRenderer', {
        on: (channel: string, listener: any) => ipcRenderer.on(channel, listener),
        off: (channel: string, listener: any) => ipcRenderer.off(channel, listener),
        send: (channel: string, ...args: any[]) => ipcRenderer.send(channel, ...args),
        invoke: (channel: string, ...args: any[]) => ipcRenderer.invoke(channel, ...args),
    })
} else {
    // Si contextIsolation está en false
    (window as any).ipcRenderer = ipcRenderer;
}
