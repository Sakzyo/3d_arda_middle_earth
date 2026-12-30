// Same build as the website, with local textures, fonts and code in one file.
import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const result = await build({
  logLevel:'error',
  build: { write:false, assetsInlineLimit:Infinity, modulePreload:false, reportCompressedSize:false },
})
const entry = result.output.find(file=>file.isEntry)
const css = result.output.find(file=>file.fileName.endsWith('.css'))
const index = result.output.find(file=>file.fileName==='index.html')
const credits = await readFile('public/THIRD-PARTY-NOTICES.txt','utf8')
const icon = await readFile('src/tree.svg','base64')
const html = index.source
  .replace(/href="[^"]+\.svg"/, 'href="data:image/svg+xml;base64,'+icon+'"')
  .replace(/<script type="module" [^>]+><\/script>/, () => '<script type="module">'+entry.code+'</script>')
  .replace(/<link rel="stylesheet" [^>]+>/, () => '<style>'+css.source+'</style>')
  .replace('</body>', () => '<script type="text/plain" id="licenses">'+credits+'</script></body>')

await mkdir('output',{recursive:true})
await writeFile('output/Atlas-of-Arda.html',html)
console.log('Wrote output/Atlas-of-Arda.html ('+(html.length/1e6).toFixed(1)+' MB)')
