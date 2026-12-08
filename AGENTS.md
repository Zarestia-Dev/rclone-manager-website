# RClone Manager website

## GitHub integrations

- Use verified GitHub IDs for API requests. Keep the RClone Manager repository ID and roadmap project node ID in `src/app/shared/github/repos.ts`.
- Use the numeric repository ID with `/repositories/{id}` for repository REST requests where the endpoint supports it. Use the project node ID with `node(id: ...)` for GitHub Projects v2 GraphQL queries. Check endpoint changes against GitHub and the production proxy.
- Use `GithubService` for GitHub API calls so proxy routing and REST caching stay consistent. GitHub page links and raw file URLs use `owner/repo`.

## Community page

- Use the shared RClone Manager theme tokens for colors, spacing, and card radii. Check the Desktop and Server palettes at mobile, tablet, and desktop widths.
- Show placeholders while contributors load and offer a retry on failure. Keep successful results for the lifetime of the current tab document, reveal the list once, and honor `prefers-reduced-motion`.
