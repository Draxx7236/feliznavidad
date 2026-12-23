import type { NextConfig } from "next";

// On GitHub Pages the site lives at username.github.io/<repo>, so every URL
// needs that prefix. Locally there is no prefix.
const repo = process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "";
const basePath = repo && !repo.endsWith(".github.io") ? `/${repo}` : "";

const config: NextConfig = {
  output: "export",
  basePath,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default config;
