export abstract class Provider {
    constructor() {}

    // abstract Download<T>(url: string): Promise<T>;

    abstract DownloadDifferentially(
        url: string,
        range: { start: number; end: number },
    ): Promise<Buffer>;

    abstract DownloadToBuffer(url: string): Promise<Buffer>;

    abstract DownloadToDisk(url: string, destPath: string): Promise<void>;

    // abstract DownloadLatestYaml(): Promise<UpdateMetadataYaml>;
}
