// Copyright 2019 Signal Messenger, LLC
// SPDX-License-Identifier: AGPL-3.0-only

import type { StrictOptions as GotOptions } from "got";
// import config from "config";
// import { Agent as HTTPAgent } from "http";

// import * as packageJson from "../../package.json";
// import { getUserAgent } from "../util/getUserAgent";
import { MINUTE } from "./util/durations";
import { LoggerType } from "./types/Logging";
// import { createHTTPSAgent } from "../util/createHTTPSAgent";
// import { createProxyAgent } from "../util/createProxyAgent";

export const GOT_CONNECT_TIMEOUT = MINUTE;
export const GOT_LOOKUP_TIMEOUT = MINUTE;
export const GOT_SOCKET_TIMEOUT = MINUTE;
const GOT_RETRY_LIMIT = 3;

export function getProxyUrl(): string | undefined {
    return process.env.HTTPS_PROXY || process.env.https_proxy;
}

// export function getCertificateAuthority(): string {
//     return config.get("certificateAuthority");
// }

export type { GotOptions };

export function getGotOptions(logger: LoggerType): GotOptions {
    // const certificateAuthority = getCertificateAuthority();
    // const proxyUrl = getProxyUrl();
    // const agent = proxyUrl
    //     ? {
    //           http: await createProxyAgent(proxyUrl),
    //           https: await createProxyAgent(proxyUrl),
    //       }
    //     : {
    //           http: new HTTPAgent(),
    //           https: createHTTPSAgent(),
    //       };

    return {
        // agent,
        // https: {
        //     certificateAuthority,
        // },
        hooks: {
            beforeRequest: [
                (options) => {
                    const startTime = Date.now();
                    // Store start time for duration calculation
                    options.context = { startTime };

                    logger.debug(`→ ${options.method} ${options.url}`, {
                        method: options.method,
                        url: options.url,
                        headers: options.headers,
                        userAgent: options.headers?.["user-agent"],
                    });
                },
            ],
            afterResponse: [
                (response) => {
                    const duration =
                        Date.now() -
                        ((response.request.options.context
                            ?.startTime as number) || 0);
                    logger.info(
                        `← ${response.statusCode} ${response.requestUrl} (${duration}ms)`,
                        {
                            statusCode: response.statusCode,
                            duration,
                            contentLength: response.headers["content-length"],
                            contentType: response.headers["content-type"],
                        },
                    );

                    return response;
                },
            ],
            beforeError: [
                (error) => {
                    const duration = error.options?.context?.startTime
                        ? Date.now() -
                          ((error.options.context.startTime as number) || 0)
                        : "unknown";

                    logger.error(
                        `✗ HTTP Error (${duration}ms): ${error.message}`,
                        {
                            method: error.options?.method,
                            url: error.options?.url,
                            statusCode: error.response?.statusCode,
                            errorCode: error.code,
                            duration,
                        },
                    );

                    return error;
                },
            ],
        },
        headers: {
            "Cache-Control": "no-cache",
            // "User-Agent": getUserAgent(packageJson.version),
        },
        timeout: {
            connect: GOT_CONNECT_TIMEOUT,
            lookup: GOT_LOOKUP_TIMEOUT,

            // This timeout is reset whenever we get new data on the socket
            socket: GOT_SOCKET_TIMEOUT,
        },
        retry: {
            limit: GOT_RETRY_LIMIT,
            errorCodes: [
                "ETIMEDOUT",
                "ECONNRESET",
                "ECONNREFUSED",
                "EPIPE",
                "ENOTFOUND",
                "ENETUNREACH",
                "EAI_AGAIN",
            ],
            methods: ["GET", "HEAD"],
            statusCodes: [413, 429, 503],
        },
    };
}
