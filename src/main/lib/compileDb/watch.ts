import { type FSWatcher, watch } from "node:fs"
import { pathExists } from "@cybearl/cypack/backend"
import { resolveWatchRoots } from "@main/lib/compileDb/paths"

/**
 * Attaches a recursive watcher to each source tree that exists, scoped to those
 * rather than the repository root so the trees the build tool churns through
 * never reach us, the callback carries no path because an event only means
 * "re-scan".
 * @param root The absolute repository root path.
 * @param onChange Called on every event inside a watched tree.
 * @returns The attached watchers, to be closed by the caller.
 */
export async function watchSourceTrees(root: string, onChange: () => void): Promise<FSWatcher[]> {
    const watchers: FSWatcher[] = []

    for (const watchRoot of resolveWatchRoots(root)) {
        // A tree can be out of reach or go away before the watch call, and a watcher can die
        // later, none of it worth taking the main process down over, the next bind retries
        try {
            if (!(await pathExists(watchRoot))) continue

            const watcher = watch(watchRoot, { recursive: true, persistent: false }, () => onChange())

            watcher.on("error", () => watcher.close())
            watchers.push(watcher)
        } catch (error) {
            console.error(`[compileDb] could not watch "${watchRoot}":`, error)
        }
    }

    return watchers
}
