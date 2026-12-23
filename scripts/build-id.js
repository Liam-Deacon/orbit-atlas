// Names a build after the commit it was made from. GitHub Actions sets GITHUB_SHA, so
// building one commit twice gives the same name. A build made anywhere else may hold
// changes that no commit has, so it says "local" and does not guess. There is no clock
// here: a time would make every build of the same commit different.

export function buildId({ GITHUB_SHA = '' } = {}) {
  return /^[0-9a-f]{40}$/.test(GITHUB_SHA) ? GITHUB_SHA.slice(0, 7) : 'local';
}
