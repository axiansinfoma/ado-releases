# ado-releases

Command line for [Releases for Azure DevOps](https://github.com/axiansinfoma/ado-releases): GitHub-style releases for Azure Repos, stored in the project wiki, with a Renovate-compatible `releases.json` per package.

It generates release notes from the pull requests between two tags and publishes them as wiki pages. The Releases page of the [Azure DevOps extension](https://marketplace.visualstudio.com/items?itemName=AxiansInfoma.ado-releases) shows them next to the repository's tags.

Needs Node.js 20 or later.

```sh
npm install --global ado-releases   # or: npx ado-releases ...
export ADO_TOKEN=...                # Microsoft Entra bearer token, or ADO_PAT=... for a personal access token

ado-releases notes    --org https://dev.azure.com/myorg --project MyProject --repository MyRepo --tag tools/acme/v1.2.3
ado-releases publish  --org https://dev.azure.com/myorg --project MyProject --repository MyRepo --tag tools/acme/v1.2.3 --path /src/tools/acme
ado-releases backfill --org https://dev.azure.com/myorg --project MyProject --repository MyRepo --prefix tools/acme
ado-releases --help
```

Documentation: [README](https://github.com/axiansinfoma/ado-releases#cli). License: MPL-2.0.
