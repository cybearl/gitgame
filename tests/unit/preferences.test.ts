import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import DEFAULT_APP_CONFIG from "@main/config/app"
import STORE_CONFIG from "@main/config/store"
import { loadPreferences, setPreferences } from "@main/lib/preferences/service"
import { preferencesStore } from "@main/lib/stores/preferences"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

const storeDir = vi.hoisted(() => ({ path: "" }))

// The store files live in a temporary folder instead of Electron's app data folder
vi.mock("@main/lib/utils/stores", () => ({
    getStorePath: (fileName: string) => `${storeDir.path}/${fileName}`,
}))

describe("preferences with a config file that can't be read", () => {
    let configPath: string

    beforeAll(async () => {
        storeDir.path = await mkdtemp(path.join(tmpdir(), "gitgame-preferences-"))
        configPath = path.join(storeDir.path, STORE_CONFIG.configFileName)

        // A folder in place of the file fails to read without being corrupt, like a locked file
        await mkdir(configPath)
    })

    afterAll(async () => {
        await rm(storeDir.path, { recursive: true, force: true })
    })

    it("starts on the defaults instead of failing", async () => {
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined)

        await expect(loadPreferences()).resolves.toEqual(DEFAULT_APP_CONFIG.preferences)
        expect(preferencesStore.get()).toEqual(DEFAULT_APP_CONFIG.preferences)
        expect(consoleError).toHaveBeenCalledOnce()

        consoleError.mockRestore()
    })

    it("leaves the file in place and refuses a change while it still can't be read", async () => {
        await expect(setPreferences({ isCompileDbAutoRegenEnabled: true })).rejects.toThrow()

        expect((await stat(configPath)).isDirectory()).toBe(true)
        expect(await readdir(storeDir.path)).toEqual([STORE_CONFIG.configFileName])
    })

    it("keeps what the file holds once it can be read again", async () => {
        await rm(configPath, { recursive: true })
        await writeFile(
            configPath,
            JSON.stringify({
                version: STORE_CONFIG.configVersion,
                preferences: { ...DEFAULT_APP_CONFIG.preferences, unrealEngineRoot: "C:/UE_5.6" },
            }),
        )

        const updated = await setPreferences({ isCompileDbAutoRegenEnabled: true })

        expect(updated.unrealEngineRoot).toBe("C:/UE_5.6")
        expect(updated.isCompileDbAutoRegenEnabled).toBe(true)
        expect(preferencesStore.get()).toEqual(updated)
        expect(JSON.parse(await readFile(configPath, "utf-8")).preferences).toEqual(updated)
    })
})
