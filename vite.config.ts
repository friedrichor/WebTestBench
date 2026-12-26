import { defineConfig, type Connect } from 'vite'

function directoryRedirects({
  middlewares,
  config,
}: {
  middlewares: Connect.Server
  config: { base: string }
}) {
  const directories = ['overview', 'leaderboard', 'visitors'].map((page) => config.base + page)
  middlewares.use((req, res, next) => {
    const url = req.url ?? ''
    const path = url.split('?')[0]
    if (!directories.includes(path)) return next()
    res.writeHead(302, { Location: path + '/' + url.slice(path.length) })
    res.end()
  })
}

export default defineConfig(({ command }) => ({
  root: 'src',
  publicDir: '../public',
  base: command === 'build' ? './' : '/WebTestBench/',
  appType: 'mpa',
  plugins: [
    {
      name: 'page-directories',
      configureServer: directoryRedirects,
      configurePreviewServer: directoryRedirects,
    },
  ],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rolldownOptions: {
      input: ['src/index.html', 'src/leaderboard/index.html', 'src/overview/index.html', 'src/visitors/index.html'],
    },
  },
}))
