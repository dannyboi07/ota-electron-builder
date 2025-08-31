import { access, mkdir, rm, stat } from "fs/promises";
import { join, resolve, sep } from "path";
import type { App as ElectronApp } from "electron";
import { homedir as getHomeDir } from "os";
import { v4 as getGuid } from "uuid";
import { LoggerType } from "../types/Logging";
import { sleep } from "../util/sleep";
import { isOlderThan } from "../util/timestamp";
import { MINUTE, SECOND } from "../util/durations";

const TEMP_PATH = "temp";

export async function pathExists(path: string) {
    return access(path)
        .then(() => true)
        .catch(() => false);
}

// export async function createTempDir(): Promise<string> {
//     const targetDir = await getTempDir();

//     await mkdir(targetDir, { recursive: true });

//     return targetDir;
// }

function getBaseTempDir(app: ElectronApp) {
    // We only use tmpdir() when this code is run outside of an Electron app (as in: tests)
    return join(app.getPath("userData"), TEMP_PATH);
    // return app ? getTempPath(app.getPath("userData")) : tmpdir();
}
export async function getTempDir(app: ElectronApp): Promise<string> {
    const baseTempDir = getBaseTempDir(app);
    const uniqueName = getGuid();

    // Create parent folder if not already present
    if (!(await pathExists(baseTempDir))) {
        await mkdir(baseTempDir, { recursive: true });
    }

    return join(baseTempDir, uniqueName);
}

export async function createTempDir(app: ElectronApp): Promise<string> {
    const targetDir = await getTempDir(app);

    await mkdir(targetDir, { recursive: true });

    return targetDir;
}

// From Electron-Updater
export function getAppCacheDir() {
    const homedir = getHomeDir();
    // https://github.com/electron/electron/issues/1404#issuecomment-194391247
    let result: string;
    if (process.platform === "win32") {
        result =
            process.env["LOCALAPPDATA"] || join(homedir, "AppData", "Local");
    } else if (process.platform === "darwin") {
        result = join(homedir, "Library", "Caches");
    } else {
        result = process.env["XDG_CACHE_HOME"] || join(homedir, ".cache");
    }
    return result;
}

export async function createUpdateCacheDirIfNeeded(appName?: string) {
    // TODO: Change the dir to electron-updater's pattern after adapting disk IO
    const targetDir = join(
        getAppCacheDir(),
        `${appName || "test-signal-build-ota-electron-builder"}-signal-updater`,
    );
    await mkdir(targetDir, {recursive: true})

    return targetDir
}

export async function deleteTempDir(
    logger: LoggerType,
    targetDir: string,
    app: ElectronApp,
): Promise<void> {
    if (await pathExists(targetDir)) {
        const pathInfo = await stat(targetDir);
        if (!pathInfo.isDirectory()) {
            throw new Error(
                `deleteTempDir: Cannot delete path '${targetDir}' because it is not a directory`,
            );
        }
    }

    const baseTempDir = getBaseTempDir(app);
    if (!isPathInside(targetDir, baseTempDir)) {
        throw new Error(
            `deleteTempDir: Cannot delete path '${targetDir}' since it is not within base temp dir`,
        );
    }

    await gracefulRmRecursive(logger, targetDir);
}

export function isPathInside(childPath: string, parentPath: string): boolean {
    const childPathResolved = resolve(childPath);

    let parentPathResolved = resolve(parentPath);
    if (!parentPathResolved.endsWith(sep)) {
        parentPathResolved += sep;
    }

    return (
        childPathResolved !== parentPathResolved &&
        childPathResolved.startsWith(parentPathResolved)
    );
}

function rmRecursive(path: string): Promise<void> {
    return rm(path, { recursive: true, force: true });
}
export async function gracefulRmRecursive(
    logger: LoggerType,
    path: string,
): Promise<void> {
    return doGracefulFSOperation({
        name: "rmRecursive",
        operation: rmRecursive,
        args: [path],
        logger,
        startedAt: Date.now(),
        retryCount: 0,
    });
}

async function doGracefulFSOperation<Args extends ReadonlyArray<unknown>>({
    name,
    operation,
    args,
    logger,
    startedAt,
    retryCount,
    retryAfter = 5 * SECOND,
    timeout = 5 * MINUTE,
}: {
    name: string;
    operation: (...args: Args) => Promise<void>;
    args: Args;
    logger: LoggerType;
    startedAt: number;
    retryCount: number;
    retryAfter?: number;
    timeout?: number;
}): Promise<void> {
    const logId = `gracefulFS(${name})`;
    try {
        await operation(...args);

        if (retryCount !== 0) {
            logger.info(
                `${logId}: succeeded after ${retryCount} retries, ${args.join(
                    ", ",
                )}`,
            );
        }
    } catch (error) {
        if (error.code !== "EACCES" && error.code !== "EPERM") {
            throw error;
        }

        if (isOlderThan(startedAt, timeout)) {
            logger.warn(`${logId}: timed out, ${args.join(", ")}`);
            throw error;
        }

        logger.warn(
            `${logId}: got ${error.code} when running on ${args.join(", ")}; ` +
                `retrying in one second. (retryCount=${retryCount})`,
        );

        await sleep(retryAfter);

        return doGracefulFSOperation({
            name,
            operation,
            args,
            logger,
            startedAt,
            retryCount: retryCount + 1,
            retryAfter,
            timeout,
        });
    }
}
