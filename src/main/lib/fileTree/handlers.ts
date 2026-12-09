import { safeHandle } from "@cybearl/cypack/electron"
import CONSTANTS from "@main/lib/constants"
import { getFileTree } from "@main/lib/fileTree/service"

/**
 * Registers the IPC handler for the repository file tree.
 */
export function registerFileTreeHandlers() {
    safeHandle(CONSTANTS.ipc.fileTreeGet, (_event, dir: string) => getFileTree(dir))
}
