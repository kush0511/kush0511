import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises'

const config = JSON.parse(await readFile(new URL('../profile.config.json', import.meta.url), 'utf8'))
const assetsDir = new URL('../assets/', import.meta.url)

const livePages = config.livePages.map((project) => ({ ...project, kind: 'live' }))
const pinnedProjects = config.pinnedProjects.map((project) => ({ ...project, kind: 'repo' }))
const projects = [...livePages, ...pinnedProjects]

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function projectUrl(project) {
  return project.page || project.repo
}

function projectLabel(project) {
  return project.shortName || project.name
}

function compactLabel(project, maxLength = 14) {
  const label = projectLabel(project).toUpperCase()
  return label.length > maxLength ? `${label.slice(0, maxLength - 1)}.` : label
}

function renderTrackDeck(projectsToRender) {
  const maxColumns = projectsToRender.length > 6 ? 6 : Math.max(projectsToRender.length, 1)
  const rows = Math.ceil(projectsToRender.length / maxColumns)
  const panelX = 92
  const panelY = rows > 1 ? 296 : 318
  const panelWidth = 1216
  const panelHeight = rows > 1 ? 104 : 80
  const gap = 10
  const innerX = panelX + 24
  const innerWidth = panelWidth - 48
  const slotWidth = Math.floor((innerWidth - gap * (maxColumns - 1)) / maxColumns)
  const slotHeight = rows > 1 ? 27 : 34
  const firstRowY = panelY + 35
  const rowGap = 8

  const cards = projectsToRender
    .map((project, index) => {
      const col = index % maxColumns
      const row = Math.floor(index / maxColumns)
      const x = innerX + col * (slotWidth + gap)
      const y = firstRowY + row * (slotHeight + rowGap)
      const live = project.kind === 'live'
      const accent = live ? '#D7A83B' : '#C9D0D7'
      const label = compactLabel(project, slotWidth > 170 ? 13 : 10)
      const action = live ? `Launch ${project.name}` : `Open ${project.name}`

      return `    <a href="${escapeXml(projectUrl(project))}" target="_blank" rel="noopener noreferrer" aria-label="${escapeXml(action)}">
      <g style="cursor:pointer">
        <title>${escapeXml(action)}</title>
        <rect x="${x}" y="${y}" width="${slotWidth}" height="${slotHeight}" rx="9" fill="#080808" stroke="${accent}" stroke-opacity="${live ? '0.9' : '0.58'}"/>
        <rect x="${x}" y="${y}" width="42" height="${slotHeight}" rx="9" fill="${accent}"/>
        <path d="M${x + 33} ${y}H${x + 51}V${y + slotHeight}H${x + 33}Z" fill="${accent}"/>
        <text x="${x + 13}" y="${y + (rows > 1 ? 18 : 22)}" fill="#050505" font-family="Arial, Helvetica, sans-serif" font-size="${rows > 1 ? 11 : 12}" font-weight="900">${escapeXml(project.track)}</text>
        <text x="${x + 58}" y="${y + (rows > 1 ? 18 : 22)}" fill="${live ? '#F6E4A3' : '#EDF2F6'}" font-family="Arial, Helvetica, sans-serif" font-size="${rows > 1 ? 10 : 11}" font-weight="900" letter-spacing="2">${escapeXml(label)}</text>
        <path d="M${x + slotWidth - 18} ${y + slotHeight / 2 - 4}L${x + slotWidth - 12} ${y + slotHeight / 2}L${x + slotWidth - 18} ${y + slotHeight / 2 + 4}" stroke="${accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </a>`
    })
    .join('\n')

  return `<g id="project-track-deck">
    <rect x="${panelX}" y="${panelY}" width="${panelWidth}" height="${panelHeight}" rx="18" fill="#080808" stroke="#AEB7C1" stroke-opacity="0.36"/>
    <text x="${innerX}" y="${panelY + 22}" fill="#D7A83B" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="900" letter-spacing="3">LIVE PAGES</text>
    <text x="${panelX + panelWidth - 202}" y="${panelY + 22}" fill="#C9D0D7" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="900" letter-spacing="3">PINNED TRACKS</text>
${cards}
  </g>`
}

function renderHeroSvg() {
  return `<svg width="1400" height="430" viewBox="0 0 1400 430" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc">
  <title id="title">Random Access Projects console</title>
  <desc id="desc">A black, gold, and chrome GitHub profile banner with robot helmets and linked project tracks.</desc>
  <defs>
    <linearGradient id="gold" x1="130" y1="12" x2="674" y2="398" gradientUnits="userSpaceOnUse">
      <stop stop-color="#FFF6B8"/>
      <stop offset="0.18" stop-color="#D7A83B"/>
      <stop offset="0.5" stop-color="#7D5519"/>
      <stop offset="0.78" stop-color="#EAC35C"/>
      <stop offset="1" stop-color="#FFF1AD"/>
    </linearGradient>
    <linearGradient id="silver" x1="734" y1="33" x2="1270" y2="395" gradientUnits="userSpaceOnUse">
      <stop stop-color="#FFFFFF"/>
      <stop offset="0.2" stop-color="#8C98A8"/>
      <stop offset="0.47" stop-color="#F7FAFF"/>
      <stop offset="0.72" stop-color="#5E6875"/>
      <stop offset="1" stop-color="#EEF3F7"/>
    </linearGradient>
    <linearGradient id="chrome" x1="52" y1="33" x2="1359" y2="381" gradientUnits="userSpaceOnUse">
      <stop stop-color="#F7FAFF"/>
      <stop offset="0.16" stop-color="#717B87"/>
      <stop offset="0.36" stop-color="#F9FBFF"/>
      <stop offset="0.59" stop-color="#626C78"/>
      <stop offset="0.83" stop-color="#F2F5F7"/>
      <stop offset="1" stop-color="#6F7883"/>
    </linearGradient>
    <radialGradient id="goldGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(466 202) rotate(90) scale(250 420)">
      <stop stop-color="#D7A83B" stop-opacity="0.72"/>
      <stop offset="0.45" stop-color="#15100A" stop-opacity="0.42"/>
      <stop offset="1" stop-color="#050505" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="silverGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(949 202) rotate(90) scale(250 420)">
      <stop stop-color="#D9E1EA" stop-opacity="0.52"/>
      <stop offset="0.48" stop-color="#10141A" stop-opacity="0.38"/>
      <stop offset="1" stop-color="#050505" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow" x="-20%" y="-40%" width="140%" height="190%" color-interpolation-filters="sRGB">
      <feDropShadow dx="0" dy="22" stdDeviation="20" flood-color="#000000" flood-opacity="0.58"/>
    </filter>
    <clipPath id="visorGold">
      <path d="M183 204C196 142 251 100 329 93C395 88 455 112 494 156C515 180 520 211 504 234C465 246 410 253 342 254C278 255 224 247 183 232C179 223 179 214 183 204Z"/>
    </clipPath>
    <clipPath id="visorSilver">
      <path d="M895 156C934 112 994 88 1060 93C1138 100 1193 142 1206 204C1210 214 1210 223 1206 232C1165 247 1111 255 1047 254C979 253 924 246 885 234C869 211 874 180 895 156Z"/>
    </clipPath>
  </defs>

  <rect width="1400" height="430" rx="34" fill="#050505"/>
  <rect x="1" y="1" width="1398" height="428" rx="33" stroke="url(#chrome)" stroke-opacity="0.55" stroke-width="2"/>
  <rect width="1400" height="430" rx="34" fill="url(#goldGlow)"/>
  <rect width="1400" height="430" rx="34" fill="url(#silverGlow)"/>

  <g opacity="0.22">
    <path d="M0 346H1400" stroke="#C8CED6"/>
    <path d="M0 294H1400" stroke="#C8CED6"/>
    <path d="M0 242H1400" stroke="#C8CED6"/>
    <path d="M0 190H1400" stroke="#C8CED6"/>
    <path d="M0 138H1400" stroke="#C8CED6"/>
    <path d="M0 86H1400" stroke="#C8CED6"/>
    <path d="M152 0V430" stroke="#C8CED6"/>
    <path d="M332 0V430" stroke="#C8CED6"/>
    <path d="M512 0V430" stroke="#C8CED6"/>
    <path d="M692 0V430" stroke="#C8CED6"/>
    <path d="M872 0V430" stroke="#C8CED6"/>
    <path d="M1052 0V430" stroke="#C8CED6"/>
    <path d="M1232 0V430" stroke="#C8CED6"/>
  </g>

  <path d="M86 306C193 244 303 225 450 246C582 265 652 330 795 294C934 259 1007 149 1314 111" stroke="url(#gold)" stroke-width="3" stroke-opacity="0.95"/>
  <path d="M86 330C221 285 347 284 475 307C604 330 705 351 838 320C982 287 1092 226 1315 202" stroke="url(#silver)" stroke-width="1.6" stroke-opacity="0.74"/>

  <g filter="url(#shadow)">
    <path d="M156 228C160 129 227 62 327 54C428 46 510 97 539 188C554 237 530 294 484 324C437 354 231 353 187 322C164 305 153 266 156 228Z" fill="#0A0A0A" stroke="url(#gold)" stroke-width="2.5"/>
    <path d="M183 204C196 142 251 100 329 93C395 88 455 112 494 156C515 180 520 211 504 234C465 246 410 253 342 254C278 255 224 247 183 232C179 223 179 214 183 204Z" fill="url(#gold)"/>
    <g clip-path="url(#visorGold)" opacity="0.34">
      <path d="M193 233L514 139" stroke="#FFF9C9" stroke-width="12"/>
      <path d="M182 257L507 166" stroke="#2D1B06" stroke-width="18"/>
      <path d="M232 105L391 257" stroke="#FFE37C" stroke-width="8"/>
    </g>
    <path d="M214 286C276 302 428 302 483 281" stroke="#D7A83B" stroke-width="8" stroke-linecap="round" opacity="0.72"/>
    <path d="M225 314C285 326 420 327 471 312" stroke="#FFF2A8" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
  </g>

  <g filter="url(#shadow)">
    <path d="M861 188C890 97 972 46 1073 54C1173 62 1240 129 1244 228C1247 266 1236 305 1213 322C1169 353 963 354 916 324C870 294 846 237 861 188Z" fill="#0A0A0A" stroke="url(#silver)" stroke-width="2.5"/>
    <path d="M895 156C934 112 994 88 1060 93C1138 100 1193 142 1206 204C1210 214 1210 223 1206 232C1165 247 1111 255 1047 254C979 253 924 246 885 234C869 211 874 180 895 156Z" fill="url(#silver)"/>
    <g clip-path="url(#visorSilver)" opacity="0.36">
      <path d="M884 144L1214 241" stroke="#FFFFFF" stroke-width="13"/>
      <path d="M892 174L1210 270" stroke="#252B33" stroke-width="18"/>
      <path d="M1006 92L1156 252" stroke="#FFFFFF" stroke-width="8"/>
    </g>
    <path d="M916 281C971 302 1123 302 1185 286" stroke="#C9D0D7" stroke-width="8" stroke-linecap="round" opacity="0.72"/>
    <path d="M928 312C979 327 1114 326 1174 314" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
  </g>

  <g transform="translate(520 44)" filter="url(#shadow)">
    <rect x="0" y="0" width="360" height="82" rx="18" fill="#0C0C0C" stroke="url(#chrome)" stroke-opacity="0.44"/>
    <text x="24" y="34" fill="#D7A83B" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="800" letter-spacing="4">RANDOM ACCESS</text>
    <text x="24" y="66" fill="#F7FAFF" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="900">PROJECTS</text>
    <rect x="230" y="21" width="18" height="38" rx="4" fill="#D7A83B"/>
    <rect x="258" y="12" width="18" height="47" rx="4" fill="#F1D37A"/>
    <rect x="286" y="29" width="18" height="30" rx="4" fill="#C9D0D7"/>
    <rect x="314" y="18" width="18" height="41" rx="4" fill="#FFFFFF"/>
  </g>

  ${renderTrackDeck(projects)}
</svg>
`
}

function renderChip(project) {
  const label = compactLabel(project, 18)
  const live = project.kind === 'live'
  const accent = live ? '#D7A83B' : '#C9D0D7'
  const labelFill = live ? '#D7A83B' : '#EDF2F6'
  const width = Math.max(172, Math.min(320, 92 + label.length * 13))

  return `<svg width="${width}" height="42" viewBox="0 0 ${width} 42" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(project.track)} ${escapeXml(projectLabel(project))}">
  <rect width="${width}" height="42" rx="0" fill="#050505"/>
  <rect x="1" y="1" width="${width - 2}" height="40" stroke="${accent}" stroke-opacity="${live ? '0.95' : '0.65'}" stroke-width="2"/>
  <rect x="0" y="0" width="66" height="42" fill="${accent}"/>
  <text x="18" y="27" fill="#050505" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="900" letter-spacing="2">${escapeXml(project.track)}</text>
  <text x="84" y="27" fill="${labelFill}" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="900" letter-spacing="2">${escapeXml(label)}</text>
</svg>
`
}

async function renderChips() {
  await mkdir(assetsDir, { recursive: true })

  for (const fileName of await readdir(assetsDir)) {
    if (/^project-\d+\.svg$/.test(fileName)) {
      await unlink(new URL(fileName, assetsDir))
    }
  }

  await Promise.all(
    projects.map((project) =>
      writeFile(new URL(`project-${project.track}.svg`, assetsDir), renderChip(project)),
    ),
  )
}

function renderReadme() {
  const heroUrl = 'https://raw.githubusercontent.com/kush0511/kush0511/main/assets/ram-console.svg'
  const projectChips = projects
    .map(
      (project) =>
        `<a href="${projectUrl(project)}"><img alt="${project.kind === 'live' ? 'Launch' : 'Open'} ${project.name}" src="assets/project-${project.track}.svg" height="34"></a>`,
    )
    .join('\n  ')

  return `<p align="center">
  <a href="${heroUrl}">
    <img src="assets/ram-console.svg" alt="${config.theme.description}" width="100%" />
  </a>
</p>

# ${config.theme.name}

**${config.name}** — ${config.tagline}

<p>
  ${projectChips}
</p>

<!-- Add projects in profile.config.json, then run: node scripts/render-profile.mjs -->
`
}

await mkdir(assetsDir, { recursive: true })
await writeFile(new URL('../assets/ram-console.svg', import.meta.url), renderHeroSvg())
await renderChips()
await writeFile(new URL('../README.md', import.meta.url), renderReadme())
