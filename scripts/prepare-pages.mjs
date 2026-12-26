import { dirname } from 'node:path'
import { cp, mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises'

await mkdir('assets', { recursive: true })
await cp('dist/assets', 'assets', { recursive: true })
for (const page of ['index.html', 'leaderboard/index.html', 'overview/index.html', 'visitors/index.html']) {
  const html = await readFile('dist/' + page, 'utf8')
  await mkdir(dirname(page), { recursive: true })
  await writeFile(
    page,
    html
      .replace('<html lang="en">', '<html lang="en" data-branch-root>')
      .replace('mark.svg"', 'public/mark.svg"'),
  )
}
const current = new Set(await readdir('dist/assets'))
for (const name of await readdir('assets')) {
  if (!current.has(name) && /-[\w-]{8}\.(js|css|woff2?)$/.test(name)) {
    await unlink('assets/' + name)
  }
}

const packages = ['react', 'react-dom', 'scheduler', '@fontsource/oxanium', '@fontsource/fraunces']
const licenses = await Promise.all(
  packages.map(async (name) => {
    const text = await readFile('node_modules/' + name + '/LICENSE', 'utf8')
    return name + '\n\n' + text.trim().replace(/[ \t]+$/gm, '')
  }),
)
await writeFile('assets/LICENSES.txt', licenses.join('\n\n') + '\n')
