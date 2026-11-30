const REPOSITORY_NAME = /^[A-Za-z0-9._-]+$/;

function repositoryName(source: string | undefined): string | undefined {
  const trimmed = source?.trim().replace(/\.git$/, "");
  if (!trimmed || trimmed.includes("\\")) return undefined;
  const parts = trimmed.split(/[/:]/).filter((part) => part.length > 0);
  if (parts.length === 0 || parts.some((part) => part === "." || part === "..")) return undefined;
  const name = parts[parts.length - 1];
  if (!name || !REPOSITORY_NAME.test(name)) return undefined;
  return name;
}

export function resolvePagesBase(env: {
  PAGES_BASE?: string;
  GITHUB_PAGES?: string;
  GITHUB_REPOSITORY?: string;
}): string {
  const fromEnv = env.PAGES_BASE?.trim();
  if (fromEnv) {
    const withSlash = fromEnv.endsWith("/") ? fromEnv : `${fromEnv}/`;
    if (!withSlash.startsWith("/") || withSlash.startsWith("//")) {
      throw new Error("PAGES_BASE must be an absolute path");
    }
    return withSlash;
  }
  if (env.GITHUB_PAGES === "true") {
    const name = repositoryName(env.GITHUB_REPOSITORY);
    if (!name) throw new Error("GITHUB_PAGES builds need a repository name");
    return `/${name}/`;
  }
  return "/";
}
