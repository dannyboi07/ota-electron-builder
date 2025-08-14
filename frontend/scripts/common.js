const path = require("path");

const pathToRootOfRepo = path.join(__dirname, "../", "../");

function chDirToRootOfRepoAndThenSomeMore(...pathFromRoot) {
    process.chdir(path.join(pathToRootOfRepo, ...(pathFromRoot || [])));
}

module.exports = {
    pathToRootOfRepo,
    chDirToRootOfRepoAndThenSomeMore,
};
