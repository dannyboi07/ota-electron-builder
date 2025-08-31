import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Readable } from "stream";
import { createWriteStream } from "fs";
import { pipeline } from "stream/promises";
import { Provider } from "./impl";

interface S3ProviderConfig {
    endpoint: string;
    accessKey: string;
    secretKey: string;
    bucket: string;
    region: "ap-south-1";
}

export default class S3Provider implements Provider {
    private config: S3ProviderConfig;
    private client: S3Client;

    constructor(config: S3ProviderConfig) {
        this.config = config;
        this.client = new S3Client({
            credentials: {
                accessKeyId: this.config.accessKey,
                secretAccessKey: this.config.secretKey,
            },
            endpoint: this.config.endpoint,
        });
    }

    private static isValidByRangeForRequest(
        start: number = 0,
        end: number = 0,
    ): boolean {
        return start < end;
    }

    private getObjectCommand(
        key: string,
        range?: {
            start: number;
            end: number;
        },
    ) {
        return new GetObjectCommand({
            Bucket: this.config.bucket,
            Key: key,
            Range: S3Provider.isValidByRangeForRequest(range?.start, range?.end)
                ? `bytes=${range.start}-${range.end}`
                : undefined,
        });
    }

    private async downloadToBuffer(
        key: string,
        range?: {
            start: number;
            end: number;
        },
    ): Promise<Buffer> {
        const response = await this.client.send(
            this.getObjectCommand(key, range),
        );
        const stream = response.Body as Readable;

        // const allocBufferOfSize = (
        //     S3Provider.isValidByRangeForRequest(range?.start, range?.end)
        //         ? response.ContentRange?.split("/")[1] // response header format is of ContentRange: "bytes 0-9/43" - 43 being the total size
        //         : response.ContentLength
        // ) as number;

        const chunks: Buffer[] = [];

        for await (const chunk of stream) {
            chunks.push(chunk);
        }

        const buffer = Buffer.concat(chunks);

        return buffer;
    }

    private async downloadToDisk(key: string, destPath: string): Promise<void> {
        const response = await this.client.send(this.getObjectCommand(key));
        const writeStreamToDiskFile = createWriteStream(destPath);

        return await pipeline(response.Body as Readable, writeStreamToDiskFile);
    }

    // async Download<T>(
    //     key: string,
    //     parserFunc: (buffer: Buffer) => T,
    //     range?: { start: number; end: number },
    // ): Promise<T> {
    //     const buffer = await this.download(key, range);
    //     return parserFunc(buffer);
    // }

    async DownloadDifferentially(
        url: string,
        range: { start: number; end: number },
    ): Promise<Buffer> {
        return await this.downloadToBuffer(url, range);
    }

    async DownloadToBuffer(url: string): Promise<Buffer> {
        return await this.downloadToBuffer(url);
    }

    async DownloadToDisk(url: string, destPath: string): Promise<void> {
        return await this.downloadToDisk(url, destPath);
    }

    // DownloadLatestYaml() {}
}
