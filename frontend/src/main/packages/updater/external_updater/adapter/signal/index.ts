import UpdaterAdapterInterface, {
    CreateUpdaterArgs,
    Logger,
    UpdateCheckResult,
} from "../../index";
import { MacOSUpdater } from "./source/macos";

export default class SignalUpdaterAdapter extends UpdaterAdapterInterface {
    // private logger: Logger = console;
    // // private cancellationToken: CancellationToken;
    // private isCurrentlyDownloading: boolean = false;
    private readonly updater: MacOSUpdater;

    constructor(args: CreateUpdaterArgs) {
        super(args);

        if (process.platform !== "darwin") {
            throw new Error(
                `*****l Updater is only available on MacOS!!! Current platform: ${process.platform}`,
            );
        }

        this.updater = new MacOSUpdater({
            canRunSilently: args.canRunSilently,
            getApp: args.getApp,
            logger: args.logger,
            onDownloadUpdateCallback: args.onDownloadUpdateCallback,
            version: args.version,
        });
    }

    protected setLogger(logger: Logger): void {
        this.updater.setLogger(logger);
    }

    protected setAutoDownload(shouldAutoDownload: boolean): void {
        this.updater.setAutoDownload(shouldAutoDownload);
    }

    protected setAutoInstallOnAppQuit(
        shouldAutoInstallOnAppQuit: boolean,
    ): void {
        // TODO: Need to adapt flow
    }

    protected setAllowPrerelease(shouldAllowPrerelease: boolean): void {
        // TODO:
    }

    async checkForUpdates(): Promise<UpdateCheckResult | null> {
        // TODO: Adapt
        await this.updater.start();
        return null;
    }

    async downloadUpdate(): Promise<void> {
        // TODO: Adapt for this
    }

    cancelUpdate(): void {
        // TODO: Adapt
    }

    quitAndInstall(isSilent?: boolean, isForceRunAfter?: boolean): void {
        // TODO: Adapt
    }
}
