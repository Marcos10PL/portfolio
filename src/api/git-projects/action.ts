import { repositories } from "@/data";
import { RepositoriesGithub } from "@/types";

export async function fetchRepositories(): Promise<RepositoriesGithub[]> {
  const keys = Object.keys(repositories);

  const fragments = keys
    .map(
      key =>
        `${key.replace(/[^a-zA-Z0-9]/g, "_")}: repository(owner: "Marcos10PL", name: "${key}") { id databaseId url homepageUrl }`,
    )
    .join("\n");

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${process.env.GITHUB_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: `{ ${fragments} }` }),
  });

  const json = res.ok ? await res.json() : { data: {} };
  const gqlData = json.data ?? {};

  return keys.map(key => {
    const repoData = repositories[key];
    const alias = key.replace(/[^a-zA-Z0-9]/g, "_");
    const apiRepo = gqlData[alias] ?? null;

    return {
      id: apiRepo?.databaseId || repoData.name,
      name: repoData.name,
      html_url: apiRepo?.url,
      homepage: apiRepo?.homepageUrl,
      image: repoData.image,
    };
  });
}
