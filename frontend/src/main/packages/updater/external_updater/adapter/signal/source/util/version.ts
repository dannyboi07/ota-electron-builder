import { parse } from "semver";

export const isBeta = (version: string): boolean =>
    parse(version)?.prerelease[0] === "beta";
export const isNightly = (version: string): boolean =>
    isAlpha(version) || isAxolotl(version);
export const isAlpha = (version: string): boolean =>
    parse(version)?.prerelease[0] === "alpha";
export const isAxolotl = (version: string): boolean =>
    parse(version)?.prerelease[0] === "axolotl";
export const isStaging = (version: string): boolean =>
    parse(version)?.prerelease[0] === "staging";
export const isAdhoc = (version: string): boolean =>
    parse(version)?.prerelease[0] === "adhoc";

export const isNotUpdatable = (version: string): boolean => isAdhoc(version);
