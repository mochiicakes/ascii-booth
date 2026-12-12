# ascii-booth

A browser photo booth with ASCII-animated goldfish swimming in front of the camera. Runs fully in the browser; nothing is uploaded.

## Setup

Needs Node 26 (see `.nvmrc`), npm 12 and [gitleaks](https://github.com/gitleaks/gitleaks) (`winget install Gitleaks.Gitleaks` on Windows, `brew install gitleaks` on macOS).

```sh
npm install   # also installs the git hooks
npm run dev
```

To test the production build with the same security headers as the live site (from `vercel.json`):

```sh
npm run build && npm run preview
```

## Checks

`npm run check` runs every gate, fastest first. CI runs the same command.

| Gate               | Command                        | Tool                                  |
| ------------------ | ------------------------------ | ------------------------------------- |
| Format and lint    | `biome ci --error-on-warnings` | Biome                                 |
| Type check         | `npm run typecheck`            | TypeScript (strict)                   |
| Tests and coverage | `npm run test`                 | Vitest                                |
| Build              | `npm run build`                | Vite                                  |
| Dependency audit   | `npm run audit`                | npm audit (fails on high or critical) |
| Secret scan        | `npm run secrets`              | gitleaks (full git history)           |

To fix format and lint problems automatically: `npm run fix`.

**When they run**

- On commit (lefthook): Biome on staged files, gitleaks on staged changes, and a block on files over 1 MB.
- On every pull request and push to `main` (GitHub Actions): `npm run check`, plus CodeQL code scanning.
- Weekly: dependency audit, full-history secret scan and CodeQL. Dependabot opens grouped update PRs weekly.

## Security

See [SECURITY.md](SECURITY.md) to report a problem and [docs/THREAT-MODEL.md](docs/THREAT-MODEL.md) for the threat model. Security headers are set in [vercel.json](vercel.json).
