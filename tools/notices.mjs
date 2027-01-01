import fs from 'node:fs/promises'
const read = (path) => fs.readFile('node_modules/' + path + '/LICENSE', 'utf8')
const lines = ['파도우체국 · TIDEPOST', 'Third-party notices', '']
for (const [name, pkg] of [
  ['Three.js', 'three'],
  ['Lucide', 'lucide'],
]) {
  lines.push(name, '='.repeat(name.length), '', (await read(pkg)).trim(), '')
}
lines.push(
  'Fonts',
  '=====',
  '',
  'The Tidepost Port, Heading, Letter and Book faces are in-game subsets of Pretendard Variable, Do Hyeon, Gamja Flower and Gowun Batang respectively. Full Korean Gamja Flower is used for user-written cards.',
  '',
  'Pretendard Variable',
  'Copyright © 2023 Kil Hyung-jin',
  'Base glyphs from Inter by Rasmus Andersson. Hangeul glyphs from Noto Sans CJK (Source Han Sans) by Jang Soo-young and Kang Joo-yeon, Sandoll Communications. Kana glyphs from M PLUS 1p by Coji Morishita, UNDERFOREST DESIGN. Combined and redesigned to Pretendard by Kil Hyung-jin.',
  '',
)
for (const [name, pkg] of [
  ['Do Hyeon', '@fontsource/do-hyeon'],
  ['Gamja Flower', '@fontsource/gamja-flower'],
  ['Gowun Batang', '@fontsource/gowun-batang'],
  ['Nunito', '@fontsource-variable/nunito'],
]) {
  const license = await read(pkg)
  lines.push(name, license.slice(0, license.indexOf('This Font Software')).trim(), '')
}
const license = await read('@fontsource/do-hyeon')
lines.push(license.slice(license.indexOf('This Font Software')).trim(), '')
await fs.writeFile('src/assets/THIRD_PARTY_NOTICES.txt', lines.join('\n'))
