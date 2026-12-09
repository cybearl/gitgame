import DEFAULT_APP_CONFIG from "@main/config/app"
import STORE_CONFIG from "@main/config/store"
import { configStore } from "@main/lib/stores/config"
import { preferencesStore } from "@main/lib/stores/preferences"
import type { AppPreferences } from "@/main/types/store"

/**
 * Hydrates the in-memory preferences from disk, awaited once at startup so the
 * synchronous preload bridge and every later read see the persisted values.
 * @returns The loaded preferences, or the defaults when the file can't be read.
 */
export async function loadPreferences(): Promise<AppPreferences> {
    let preferences: AppPreferences

    try {
        preferences = (await configStore.get()).preferences
    } catch (error) {
        // The file exists but can't be read (e.g. locked or not permitted), so the app starts on the
        // defaults while the file stays untouched, the next change retries the read before saving
        console.error(`[preferences] could not read "${STORE_CONFIG.configFileName}", using the defaults:`, error)
        preferences = structuredClone(DEFAULT_APP_CONFIG.preferences)
    }

    preferencesStore.set(preferences)

    return preferences
}

/**
 * Merges the given fields into the preferences, persists them, and notifies
 * every subscriber.
 * @param patch The preference fields to update.
 * @returns The updated preferences.
 */
export async function setPreferences(patch: Partial<AppPreferences>): Promise<AppPreferences> {
    const updated = await configStore.update(config => {
        config.preferences = {
            ...config.preferences,
            ...patch,
        }
    })

    preferencesStore.set(updated.preferences)

    return updated.preferences
}
