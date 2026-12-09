import { bindStoreToChannel } from "@cybearl/cypack/electron"
import CONSTANTS from "@main/lib/constants"
import { mcpService } from "@main/lib/mcp/service"
import { mcpStore } from "@main/lib/mcp/store"
import { preferencesStore } from "@main/lib/stores/preferences"

/**
 * Starts the MCP client, mirroring its connection state onto every window and
 * launching the periodic probe loop that keeps that state fresh.
 */
export function startMcp() {
    // The status bar and any later auto-lock UI follow the same transitions
    bindStoreToChannel(mcpStore, CONSTANTS.ipc.mcpStateChanged)
    preferencesStore.subscribe(next => mcpService.reconfigure(next))
    mcpService.start()
}
