import UpdaterAdapterInterface, { CreateUpdaterArgs, Logger, UpdateCheckResult } from "../index";
import { autoUpdater, CancellationToken } from "electron-updater";

export default class ElectronUpdaterAdapter extends UpdaterAdapterInterface {
    private logger: Logger = console;
    private cancellationToken: CancellationToken;
    private isCurrentlyDownloading: boolean = false;

    constructor(args: CreateUpdaterArgs) {
        super(args);
        autoUpdater.autoInstallOnAppQuit

        autoUpdater.on("download-progress", () => {
            if (!this.isCurrentlyDownloading)
                this.isCurrentlyDownloading = true;
        });
        autoUpdater.on("update-downloaded", () => {
            this.isCurrentlyDownloading = false;
        });
        autoUpdater.on("update-cancelled", () => {
            this.isCurrentlyDownloading = false;
        });
    }

    protected setLogger(logger: Logger): void {
        autoUpdater.logger = logger;
    }

    protected setAutoDownload(shouldAutoDownload: boolean): void {
        autoUpdater.autoDownload = shouldAutoDownload;
    }

    protected setAutoInstallOnAppQuit(
        shouldAutoInstallOnAppQuit: boolean,
    ): void {
        autoUpdater.autoInstallOnAppQuit = shouldAutoInstallOnAppQuit;
    }

    protected setAllowPrerelease(shouldAllowPrerelease: boolean): void {
        autoUpdater.allowPrerelease = shouldAllowPrerelease;
    }

    async checkForUpdates(): Promise<UpdateCheckResult | null> {
        const result = await autoUpdater.checkForUpdates();

        if (result?.isUpdateAvailable)
            // Guaranteed to be defined when an update is available
            this.cancellationToken =
                result?.cancellationToken as CancellationToken;

        return result;
    }

    // async checkForUpdatesAndNotify(): Promise<UpdateCheckResult | null> {
    //     return await autoUpdater.checkForUpdatesAndNotify();
    // }

    async downloadUpdate(): Promise<void> {
        // TODO: CHECK THE CANCEL TOKEN FLOW!!!
        // this.cancellationToken = new CancellationToken();
        await autoUpdater.downloadUpdate(this.cancellationToken);
    }

    cancelUpdate(): void {
        if (!this.cancellationToken) {
            this.logger.warn(
                "[Updater] (cancelUpdate) Uninitialized cancellation token, is-downloading status: ",
                this.isCurrentlyDownloading,
            );
        } else this.cancellationToken.cancel();
    }

    quitAndInstall(isSilent?: boolean, isForceRunAfter?: boolean): void {
        return autoUpdater.quitAndInstall(isSilent, isForceRunAfter);
    }
}
