import { safeInvoke } from "@cybearl/cypack/electron/preload"
import CONSTANTS from "@main/lib/constants"
import type { GitgameApi } from "@preload/index"
import type { OpenProjectResult, Project } from "@/main/types/projects"

const projectsApiRoutes: GitgameApi["projects"] = {
    addLocal: () => safeInvoke<OpenProjectResult>(CONSTANTS.ipc.projectsAddLocal),
    open: dir => safeInvoke<OpenProjectResult>(CONSTANTS.ipc.projectsOpen, dir),
    getRecent: () => safeInvoke<Project[]>(CONSTANTS.ipc.projectsGetRecent),
    removeRecent: dir => safeInvoke<Project[]>(CONSTANTS.ipc.projectsRemoveRecent, dir),
    clearRecent: () => safeInvoke<Project[]>(CONSTANTS.ipc.projectsClearRecent),
}

export default projectsApiRoutes
