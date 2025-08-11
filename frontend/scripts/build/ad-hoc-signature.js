// scripts/ad-hoc-sign.js
const { execSync } = require("child_process");
const path = require("path");

/**
 * @typedef {import('electron-builder').AfterPackContext} AfterPackContext
 */

/**
 * Ad-hoc sign the app using `codesign -s -`
 *
 * @param {AfterPackContext} context
 */
exports.default = async function (context) {
    if (process.platform === "darwin") {
        const appPath = path.join(
            context.appOutDir,
            `${context.packager.appInfo.productFilename}.app`,
        );
        console.log("🔏 Signing app at:", appPath);
        execSync(`codesign --force --sign "ota-electron-builder" "${appPath}"`);
        console.log("✅ Signature applied");
    } else console.log("Non-Darwin platform, skipping signature");
};
