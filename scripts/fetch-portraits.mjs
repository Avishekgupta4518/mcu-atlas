import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

/** Official on-screen portraits from Marvel.com character pages. */
const portraits = {
  'agatha-harkness': '875aga_com_cut_dsk_01.webp',
  'bruce-banner': '006hbb_ons_cut_dsk_01_2.webp',
  'bucky-barnes': '015wsb_ons_cut_dsk_01_1.webp',
  'carol-danvers': '008cmv_ons_cut_dsk_03_0.webp',
  'clint-barton': '018hcb_ons_cut_dsk_01_1.webp',
  gamora: '022gam_ons_cut_dsk_01_1_1.webp',
  groot: '024grt_ons_cut_dsk_01_1.webp',
  'hope-van-dyne': '321whv_ons_cut_dsk_01.webp',
  'jennifer-walters': '123shh_ons_mas_dsk_02.webp',
  'kamala-khan': '038mmk_ons_mas_dsk_02.webp',
  kang: '301kng_ons_mas_dsk_01.webp',
  'kate-bishop': 'kate_ons_mas_dsk_01.webp',
  logan: '034wlv_com_character_imgonleftdesktop.webp',
  loki: '017lok_ons_cut_dsk_01_1.webp',
  'marc-spector': '343mkn_ons_cut_dsk_01.webp',
  'matt-murdock': '026ddm_ons_cut_dsk_02.webp',
  'maya-lopez': '862eml_ons_mas_dsk_01.webp',
  'monica-rambeau': '180mrb_ons_mas_dsk_02_0.webp',
  'natasha-romanoff': '011blw_ons_cut_dsk_03.webp',
  nebula: '043neb_ons_cut_dsk_01_2.webp',
  'nick-fury': '016nfj_ons_cut_dsk_01_1.webp',
  okoye: '110oky_ons_cut_dsk_01_1.webp',
  'peggy-carter': '158peg_com_cut_dsk_01.webp',
  'peter-parker': '005smp_ons_cut_dsk_01_5.webp',
  'peter-quill': '021slq_ons_cut_dsk_01_0.webp',
  'reed-richards': '212rdr_com_cut_dsk_01.webp',
  'riri-williams': '124irh_ons_mas_dsk_01.webp',
  rocket: '023rra_ons_cut_dsk_01_2.webp',
  'sam-wilson': 'cap_com_cut_dsk_01.webp',
  'scott-lang': '010ant_ons_cut_dsk_01_0.webp',
  'shang-chi': '242shc_ons_mas_dsk_01.webp',
  shuri: '107shr_ons_cut_dsk_01_1.webp',
  'simon-williams': '390wsw_ons_mas_dsk_01.webp',
  'stephen-strange': '009drs_ons_cut_dsk_01_0.webp',
  'steve-rogers': '003cap_ons_cut_dsk_01_1.webp',
  't-challa': '007blp_ons_cut_dsk_01_2.webp',
  thanos: '019tha_ons_cut_dsk_01_1.webp',
  thor: '004tho_ons_cut_dsk_01.webp',
  'tony-stark': '002irm_ons_cut_dsk_01_1.webp',
  valkyrie: '090vsp_ons_cut_dsk_01_0.webp',
  vision: '013vis_ons_cut_dsk_01_1.webp',
  'wade-wilson': '036dpl_com_cut_dsk_02_0.webp',
  'wanda-maximoff': '012scw_ons_cut_dsk_02.webp',
  'wilson-fisk': '032kgp_ons_cut_dsk_01.webp',
  wong: '079wng_ons_cut_dsk_01_1.webp',
  'yelena-belova': '433ybv_ons_mas_dsk_04.webp',
}

const dir = path.resolve('public/characters')
await mkdir(dir, { recursive: true })

const entries = Object.entries(portraits)
const queue = [...entries]
const failed = []
const saved = []

async function download(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://www.marvel.com/' },
  })
  if (!response.ok) return null
  const bytes = Buffer.from(await response.arrayBuffer())
  const isWebp = bytes.subarray(0, 4).toString() === 'RIFF'
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8
  if (bytes.length < 2000 || (!isWebp && !isJpeg)) return null
  return { bytes, ext: isJpeg ? 'jpg' : 'webp' }
}

async function worker() {
  while (queue.length) {
    const next = queue.shift()
    if (!next) return
    const [id, file] = next
    const oneX = `https://cdn.marvel.com/content/1x/${file}`
    const twoX = `https://cdn.marvel.com/content/2x/${file}`
    const image = (await download(oneX)) || (await download(twoX))
    if (!image) {
      failed.push(id)
      continue
    }
    await writeFile(path.join(dir, `${id}.${image.ext}`), image.bytes)
    const crop = file.includes('_cut_') || file.includes('imgonleft') ? 'left' : 'right'
    saved.push(`  '${id}': { src: '/characters/${id}.${image.ext}', crop: '${crop}' },`)
  }
}

await Promise.all(Array.from({ length: 6 }, () => worker()))
if (failed.length || saved.length !== entries.length) {
  console.error('failed', failed.join(', '))
  console.error(`saved ${saved.length} of ${entries.length}`)
  process.exit(1)
}
saved.sort()
await writeFile(
  path.resolve('src/data/character-portraits.ts'),
  `export type PortraitCrop = 'left' | 'right'\n\nexport const characterPortraitById: Record<string, { src: string; crop: PortraitCrop }> = {\n${saved.join('\n')}\n}\n`,
)
console.log(`saved ${entries.length} portraits`)
