import { readFile, writeFile } from 'node:fs/promises'

const config = JSON.parse(await readFile(new URL('../profile.config.json', import.meta.url), 'utf8'))

function escapeCell(value) {
  return String(value).replaceAll('|', '\\|')
}

function projectRow(project) {
  const name = project.page
    ? `[${project.name}](${project.page})`
    : `[${project.name}](${project.repo})`
  const repo = `[repo](${project.repo})`
  const launch = project.page ? `[launch](${project.page})` : 'repo only'

  return `| ${project.track} | ${name} | ${launch} | ${repo} | \`${escapeCell(project.stack)}\` | ${escapeCell(project.description)} |`
}

function badge(label, color = 'D7A83B') {
  const encoded = encodeURIComponent(label)
  return `<img alt="${label}" src="https://img.shields.io/badge/${encoded}-111111?style=flat-square&labelColor=${color}&color=111111">`
}

const liveRows = config.livePages.map(projectRow).join('\n')
const pinnedRows = config.pinnedProjects.map(projectRow).join('\n')
const quickLaunch = config.livePages
  .map(
    (project) =>
      `<a href="${project.page}"><img alt="Launch ${project.name}" src="https://img.shields.io/badge/${encodeURIComponent(
        `Launch ${project.track}`,
      )}-${encodeURIComponent(project.name)}-D7A83B?style=for-the-badge&labelColor=090909"></a>`,
  )
  .join('\n  ')
const stackBadges = config.stack.map((item) => badge(item)).join('\n  ')

const readme = `<p align="center">
  <img src="assets/ram-console.svg" alt="${config.theme.description}" width="100%" />
</p>

# ${config.theme.name}

**${config.name}** — ${config.tagline}  
${config.intro}

<p>
  ${quickLaunch}
</p>

## Live

| Track | Project | Launch | Source | Stack | Signal |
| --- | --- | --- | --- | --- | --- |
${liveRows}

## Pinned

| Track | Project | Launch | Source | Stack | Signal |
| --- | --- | --- | --- | --- | --- |
${pinnedRows}

## Stack

${config.signalChain.map((item) => `\`${item}\``).join(' / ')}

<p>
  ${stackBadges}
</p>

## Add

Edit \`profile.config.json\`, then run:

\`\`\`bash
node scripts/render-profile.mjs
\`\`\`
`

await writeFile(new URL('../README.md', import.meta.url), readme)
