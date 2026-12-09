import { safeInvoke } from "@cybearl/cypack/electron/preload"
import CONSTANTS from "@main/lib/constants"
import type { GitgameApi } from "@preload/index"
import { ipcRenderer } from "electron"
import type { AutoLockState } from "@/main/types/autoLock"

const autoLockApiRoutes: GitgameApi["autoLock"] = {
    previewTargets: (dir: string) => safeInvoke(CONSTANTS.ipc.autoLockPreviewTargets, dir),
    reconcile: (dir: string) => safeInvoke(CONSTANTS.ipc.autoLockReconcile, dir),
    getState: () => safeInvoke(CONSTANTS.ipc.autoLockGetState),
    onStateChange: callback => {
        /**
         * Forwards a broadcast auto-lock state to the subscriber.
         * @param _ The Electron event, unused.
         * @param state The auto-lock state the main process broadcast.
         */
        const listener = (_: unknown, state: AutoLockState) => {
            callback(state)
        }
        ipcRenderer.on(CONSTANTS.ipc.autoLockStateChanged, listener)
        return () => ipcRenderer.off(CONSTANTS.ipc.autoLockStateChanged, listener)
    },
    start: (dir: string) => safeInvoke(CONSTANTS.ipc.autoLockStart, dir),
    stop: () => safeInvoke(CONSTANTS.ipc.autoLockStop),
}

export default autoLockApiRoutes
