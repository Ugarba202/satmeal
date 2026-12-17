# Rebrand and Rename Guide — SatsMeal to SatsPerks

This is a rename of the product/repository identity, not a destructive rewrite. Preserve Git history, existing SatsMeal docs, database migrations, branches and working code.

## 0. Inspect before changing anything

Run from the current project directory:

```bash
pwd
git status --short --branch
git remote -v
git branch --show-current
git log -1 --oneline
ls -la
test -f package.json && cat package.json
```

If this is not a Git repository or `package.json` is missing, stop and inspect the setup before running rename commands.

If there are uncommitted changes:
- Review `git diff` and `git status`.
- Do not blindly discard them.
- Commit a reviewed checkpoint or stash intentionally.
- Confirm `.env.local`, wallet connection strings, tokens and private keys are not staged.

Optional committed-history backup:

```bash
git bundle create ../satsmeal-before-rebrand.bundle --all
```

A Git bundle does not include uncommitted or untracked files; keep a normal backup of those separately if needed.

## 1. Rename the GitHub repository

On GitHub:
1. Open the existing SatsMeal repository.
2. Open **Settings**.
3. Under **General**, find **Repository name**.
4. Change `satsmeal` to `satsperks`.
5. Confirm **Rename**.

GitHub redirects most links and Git operations from the old repository name, but update local clones and team instructions to avoid confusion. GitHub Pages URLs and GitHub Actions that call this repository as an action need separate attention.

Official guide: https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository

## 2. Update the existing local clone's remote

First copy the new URL from the GitHub repository's **Code** button. Then, inside the local project:

```bash
git remote -v
git remote set-url origin https://github.com/YOUR_GITHUB_USERNAME/satsperks.git
git remote -v
git fetch origin
```

If your existing remote uses SSH, use:

```bash
git remote set-url origin git@github.com:YOUR_GITHUB_USERNAME/satsperks.git
```

Do not run `git remote add origin` if `origin` already exists.

Official guide: https://docs.github.com/en/get-started/git-basics/managing-remote-repositories

## 3. Rename the local folder (optional)

Close VS Code and stop the dev server first. Run this from the folder that contains the project:

```bash
cd ..
mv satsmeal satsperks
cd satsperks
```

If your actual folder is not named `satsmeal`, substitute its real name. This only renames the local directory; it does not rename the GitHub repository.

## 4. Update package metadata

Only if `package.json` exists:

```bash
npm pkg set name="satsperks"
npm install --package-lock-only
```

Check both `package.json` and `package-lock.json` after the command.

Do not change dependency versions as part of a branding-only rename.

## 5. Update the app's displayed name

Inspect `src/app/layout.tsx` (or `app/layout.tsx`). Update the Next.js metadata, for example:

```ts
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "SatsPerks | Student Rewards",
    template: "%s | SatsPerks",
  },
  description:
    "Student rewards, campus offers and Bitcoin cashback powered by iPayBTC.",
};
```

Also review:
- Header and footer brand text.
- Login and dashboard headings.
- Favicon and app icons.
- Open Graph/social preview image.
- README and documentation titles.
- GitHub repository description and social preview.
- Vercel project display name, if one already exists.

Next.js metadata guide: https://nextjs.org/docs/app/getting-started/metadata-and-og-images

## 6. Search references before replacing them

Run:

```bash
git grep -n -i "satsmeal"
```

Do not run a blind global replacement. Keep `SatsMeal` wherever it refers to the retained meal sponsorship module, existing database objects, migration history, API compatibility or historical documentation.

Update only references that mean the overall product/repository brand:
- Root README title and product description.
- Shared agent instructions.
- Contribution guide.
- App metadata and global navigation.
- Product landing page and brand assets.
- Root package name.
- GitHub repository description.

## 7. Do NOT rename these yet

- Supabase database tables and migration names.
- Existing `meal_packages`, `meal_vouchers`, `sponsorships`, `claim_usage` or `redemptions` tables.
- Existing API routes used by SatsMeal.
- Existing environment variable names that are already deployed.
- Git branches used by teammates or open pull requests.
- Supabase project reference/URL.
- Existing Vercel environment variables.

Use additive migrations and new SatsPerks feature modules instead.

## 8. Team members

After the GitHub repository is renamed, every teammate should update their existing clone:

```bash
git remote set-url origin https://github.com/YOUR_GITHUB_USERNAME/satsperks.git
git fetch origin
git remote -v
```

Do not ask teammates to delete their clones and reclone unless their local repository is broken.

## 9. Verify the rebrand

```bash
git status --short --branch
git remote -v
npm run lint
npm run typecheck
npm run test
npm run build
```

Run only scripts that actually exist in `package.json`; do not claim a missing test script passed.

Commit the reviewed rebrand:

```bash
git add README.md package.json package-lock.json src docs tasks
git diff --cached
git commit -m "chore: rebrand SatsMeal project as SatsPerks"
git push
```

Adjust the staged paths to match the actual changed files. Never stage `.env.local` or secrets.
