import { bindStoreToChannel } from "@cybearl/cypack/electron"
import { autoLockService } from "@main/lib/autoLock/service"
import CONSTANTS from "@main/lib/constants"
import { autoLockStore } from "@main/lib/stores/autoLock"
import { preferencesStore } from "@main/lib/stores/preferences"

/**
 * Starts the auto-lock subsystem, subscribes the store to the broadcast so
 * every window follows the loop, the service itself is started by the
 * renderer through the project lifecycle.
 */
export function startAutoLock() {
    // The status chip and any manual controls follow the same transitions the loop records
    bindStoreToChannel(autoLockStore, CONSTANTS.ipc.autoLockStateChanged)
    preferencesStore.subscribe(() => autoLockService.reconfigure())
}

export { autoLockService }
