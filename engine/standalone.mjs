// Pre-bundle the three local images and the fonts for direct offline file:// play.
import { readFileSync as read, writeFileSync as write } from 'node:fs'
let html = read('dist/index.html', 'utf8')
const script = html.match(/<script [^>]*src="([^"]+)"[^>]*><\/script>/)
const style = html.match(/<link [^>]*href="([^"]+\.css)"[^>]*>/)
const js = read('dist/' + script[1], 'utf8')
const css = read('dist/' + style[1], 'utf8')
html = html.replace(script[0], '').replace(style[0], () => '<style>' + css + '</style>')
html = html.replace(
  '</body>',
  () => '<script type="module">' + js.replaceAll('</script', '<\\/script') + '</script></body>',
)
for (const name of ['title', 'actors', 'arena']) {
  const data = 'data:image/png;base64,' + read('public/' + name + '.png').toString('base64')
  html = html.replaceAll('../' + name + '.png', data).replaceAll('./' + name + '.png', data)
}
const notices = ['KAPLAY.md', 'Jersey-10.txt']
  .map((name) => read('public/licenses/' + name, 'utf8'))
  .join('\n\n')
html = html.replace('</head>', () => '<!--\n' + notices + '\n-->\n</head>')
write('Snowball Siege.html', html)
