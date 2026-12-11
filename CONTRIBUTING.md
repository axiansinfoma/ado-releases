# Contributing

Thanks for your interest. Issues and pull requests are welcome.

- **Bugs and ideas:** open an [issue](https://github.com/axiansinfoma/ado-releases/issues). For bugs, include what you did, what you expected and what happened, and the extension version.
- **Pull requests:** keep them focused. Use a [Conventional Commits](https://www.conventionalcommits.org/) title (`feat:`, `fix:`, `docs:`, …), since release notes are generated from them. Update the README and [AGENTS.md](AGENTS.md) in the same pull request when your change makes them outdated.
- **No organization-specific content:** no organization, project or package names of real Azure DevOps organizations, except fake names in tests.

## Development

Requirements: Node.js 20 or later (CI uses 24) and npm.

```sh
npm ci
npm run typecheck   # all workspaces
npm test            # vitest
npm run build       # core, CLI, task and Releases page
npx tfx-cli@0.24.2 extension create --manifest-globs vss-extension.json   # package the .vsix
```

[AGENTS.md](AGENTS.md) describes the structure, the conventions and the pitfalls of the Azure DevOps APIs.

### Dev extension

Every push to `main` (and every GitHub pre-release) publishes the private extension **Releases (dev)** (`ado-releases-dev`), so changes can be tried in Azure DevOps before a release. It is built from the same code by `scripts/dev-manifest.mjs`:

- its own extension ID, name and pipeline task (`PublishReleaseDev@0`, own task ID), so it can be installed next to the public extension;
- the Releases page appears as **Releases (dev)**;
- version `0.0.<workflow run number>`, which only grows.

Share it once by hand under **Manage publisher** (the trusted publishing credential can upload and update extensions, but not share them), then install it from **Organization settings › Extensions › Shared**. Sharing and installation are kept across updates, which install automatically.

To try a change from a fork, publish the `.vsix` under your own Marketplace publisher (set `publisher` in `vss-extension.json`).

## Releasing

Maintainers release from GitHub:

1. Set the version and merge it to `main` before you create the release. The script updates the extension, the pipeline task and the CLI together, because Azure DevOps agents only download a task again when its version is higher:

   ```sh
   node scripts/version.mjs set 1.2.3
   ```

2. Publish a GitHub release with the tag `v1.2.3`. The [Publish](.github/workflows/publish.yml) workflow then:
   - checks that the tag matches all three versions;
   - tests, builds and packages the extension;
   - publishes it to the Visual Studio Marketplace and waits up to 12 minutes for the Marketplace validation (a validation error fails the run; a validation that is still pending only warns);
   - attaches the `.vsix` to the release, also when the Marketplace publish fails or the release is a pre-release;
   - in a separate job, publishes the CLI to npm as [`ado-releases`](https://www.npmjs.com/package/ado-releases) with a provenance attestation (not for pre-releases). Before that it attaches the CLI to the release as `ado-releases-<version>.mjs`, so the release carries it also when npm refuses the version.

   For a pre-release, the workflow publishes the dev extension instead (see below). Run it manually to package only (`dry_run`, the default) or to publish either channel without a release.

Publishing uses no stored secret. It uses the Marketplace's [trusted publishing](https://learn.microsoft.com/en-us/azure/devops/extend/publish/overview?view=azure-devops#publish-with-oidc-trusted-publishing): the workflow exchanges a GitHub OIDC token for a publisher credential that is valid for 15 minutes and passes it to `tfx` where it expects a personal access token. One-time setup:

1. In the Marketplace, open the publisher (**Manage publisher**), select **Trusted Publishing** and create a policy:
   - provider: GitHub Actions
   - repository owner and repository: this repository
   - workflow: `publish.yml`
   - environment: `marketplace`
2. Create the GitHub environment `marketplace`. Optionally restrict it to tags and require reviewers.

For npm, the workflow uses npm's [trusted publishing](https://docs.npmjs.com/trusted-publishers) (npm 11.5.1 or later): npm exchanges the GitHub OIDC token itself. A trusted publisher is configured on an existing package, so the first version is published by hand. One-time setup:

1. Publish the first version from a maintainer's npm account: `npm ci && npm run build && npm publish --workspace packages/cli`.
2. On npmjs.com, open the package's **Settings**, section **Trusted Publisher**, choose **GitHub Actions** and enter:
   - organization and repository: this repository
   - workflow filename: `publish.yml`
   - environment name: `npm`
   - allowed actions: **npm publish** (new configurations allow only `npm stage publish` by default)

   The first publish through the workflow must follow within 2 days, otherwise the configuration expires.
3. Create the GitHub environment `npm`. Optionally restrict it to tags and require reviewers.
4. Optionally, under **Publishing access**, require two-factor authentication and disallow tokens, so only the workflow can publish.

The extension is public (`"public": true` in `vss-extension.json`); a Marketplace listing can't be made private again, only unpublished. The dev extension stays private and is shared by hand, see [Dev extension](#dev-extension).
