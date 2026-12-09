import { safeInvoke } from "@cybearl/cypack/electron/preload"
import CONSTANTS from "@main/lib/constants"
import type { GitgameApi } from "@preload/index"
import { ipcRenderer } from "electron"
import type { McpState } from "@/main/types/mcp"

const mcpApiRoutes: GitgameApi["mcp"] = {
    getState: () => safeInvoke(CONSTANTS.ipc.mcpGetState),
    onStateChange: callback => {
        /**
         * Forwards a broadcast MCP state to the subscriber.
         * @param _ The Electron event, unused.
         * @param state The MCP state the main process broadcast.
         */
        const listener = (_: unknown, state: McpState) => {
            callback(state)
        }
        ipcRenderer.on(CONSTANTS.ipc.mcpStateChanged, listener)
        return () => ipcRenderer.off(CONSTANTS.ipc.mcpStateChanged, listener)
    },
    probe: () => safeInvoke(CONSTANTS.ipc.mcpProbe),
    getEditorActivity: () => safeInvoke(CONSTANTS.ipc.mcpGetEditorActivity),
    listTools: () => safeInvoke(CONSTANTS.ipc.mcpListTools),
    callTool: (toolset, name, args) => safeInvoke(CONSTANTS.ipc.mcpCallTool, toolset, name, args),
}

export default mcpApiRoutes
