import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const posters = {
  'iron-man': 'https://cdn.marvel.com/content/1x/ironman_lob_crd_01_3.webp',
  'the-incredible-hulk': 'https://cdn.marvel.com/content/1x/theincrediblehulk_lob_crd_03.webp',
  'iron-man-2': 'https://cdn.marvel.com/content/1x/ironman2_lob_crd_01_3.webp',
  thor: 'https://cdn.marvel.com/content/1x/thor_lob_crd_01.webp',
  'captain-america-the-first-avenger': 'https://cdn.marvel.com/content/1x/captainamerica_lob_crd_01.webp',
  'the-avengers': 'https://cdn.marvel.com/content/1x/theavengers_lob_crd_03.webp',
  'iron-man-3': 'https://cdn.marvel.com/content/1x/ironman3_lob_crd_01_10.webp',
  'thor-the-dark-world': 'https://cdn.marvel.com/content/1x/thorthedarkworld_lob_crd_02_1.webp',
  'captain-america-the-winter-soldier': 'https://cdn.marvel.com/content/1x/captainamericathewintersoldier_lob_crd_01_1.webp',
  'guardians-of-the-galaxy': 'https://cdn.marvel.com/content/1x/guardiansofthegalaxy_lob_crd_03.webp',
  'avengers-age-of-ultron': 'https://cdn.marvel.com/content/1x/avengersageofultron_lob_crd_03.webp',
  'ant-man': 'https://cdn.marvel.com/content/1x/ant-man_lob_crd_01_8.webp',
  'captain-america-civil-war': 'https://cdn.marvel.com/content/1x/captainamericacivilwar_lob_crd_01_9.webp',
  'doctor-strange': 'https://cdn.marvel.com/content/1x/doctorstrange_lob_crd_01_6.webp',
  'guardians-of-the-galaxy-vol-2': 'https://cdn.marvel.com/content/1x/guardiansofthegalaxyvol.2_lob_crd_01.webp',
  'spider-man-homecoming': 'https://cdn.marvel.com/content/1x/spider-manhomecoming_lob_crd_02.webp',
  'thor-ragnarok': 'https://cdn.marvel.com/content/1x/thorragnarok_lob_crd_03.webp',
  'black-panther': 'https://cdn.marvel.com/content/1x/blackpanther_lob_crd_01_4.webp',
  'avengers-infinity-war': 'https://cdn.marvel.com/content/1x/avengersinfinitywar_lob_crd_02_1.webp',
  'ant-man-and-the-wasp': 'https://cdn.marvel.com/content/1x/ant-manthewasp_lob_crd_01.webp',
  'captain-marvel': 'https://cdn.marvel.com/content/1x/captainmarvel_lob_crd_06.webp',
  'avengers-endgame': 'https://cdn.marvel.com/content/1x/avengersendgame_lob_crd_05_2.webp',
  'spider-man-far-from-home': 'https://cdn.marvel.com/content/1x/spider-manfarfromhome_lob_crd_04_3.webp',
  'black-widow': 'https://cdn.marvel.com/content/1x/blackwidow_lob_crd_06.webp',
  'shang-chi': 'https://cdn.marvel.com/content/1x/shangchi_lob_crd_07.webp',
  eternals: 'https://cdn.marvel.com/content/1x/eternals_lob_crd_06.webp',
  'spider-man-no-way-home': 'https://cdn.marvel.com/content/1x/spider-mannowayhome_lob_crd_03.webp',
  'doctor-strange-multiverse-of-madness': 'https://cdn.marvel.com/content/1x/doctorstrangeinthemultiverseofmadness_lob_crd_02_3.webp',
  'thor-love-and-thunder': 'https://cdn.marvel.com/content/1x/thorloveandthunder_lob_crd_04.webp',
  'black-panther-wakanda-forever': 'https://cdn.marvel.com/content/1x/blackpantherwakandaforever_lob_crd_06.webp',
  'ant-man-and-the-wasp-quantumania': 'https://cdn.marvel.com/content/1x/antmanandthewaspquantumania_lob_crd_03.webp',
  'guardians-of-the-galaxy-vol-3': 'https://cdn.marvel.com/content/1x/guardiansofthegalaxyvolume3_lob_crd_03.webp',
  'the-marvels': 'https://cdn.marvel.com/content/1x/themarvels_lob_crd_05.webp',
  'deadpool-and-wolverine': 'https://cdn.marvel.com/content/1x/deadpoolandwolverine_lob_crd_03.webp',
  'captain-america-brave-new-world': 'https://cdn.marvel.com/content/1x/captainamericabravenewworld_lob_crd_05.webp',
  thunderbolts: 'https://cdn.marvel.com/content/1x/thenewavengers_lob_crd_01.webp',
  'the-fantastic-four-first-steps': 'https://cdn.marvel.com/content/1x/thefantasticfourfirststeps_lob_crd_03.webp',
  'spider-man-brand-new-day': 'https://cdn.marvel.com/content/1x/spidermanbrandnewday_lob_crd_02.webp',
  'avengers-doomsday': 'https://cdn.marvel.com/content/1x/avengersdoomsday_lob_crd_03.webp',
  wandavision: 'https://cdn.marvel.com/content/1x/wandavision_lob_crd_06.webp',
  'the-falcon-and-the-winter-soldier': 'https://cdn.marvel.com/content/1x/falcws_lob_crd_03.webp',
  'loki-s1': 'https://cdn.marvel.com/content/1x/loki_lob_crd_04.webp',
  'loki-s2': 'https://cdn.marvel.com/content/1x/lokis2_lob_crd_04.webp',
  'what-if-s1': 'https://cdn.marvel.com/content/1x/whatif_lob_crd_01.webp',
  'what-if-s2': 'https://cdn.marvel.com/content/1x/whatifs2_lob_crd_02.webp',
  'what-if-s3': 'https://cdn.marvel.com/content/1x/whatifs3_lob_crd_01.webp',
  hawkeye: 'https://cdn.marvel.com/content/1x/hawkeye_lob_crd_04.webp',
  'moon-knight': 'https://cdn.marvel.com/content/1x/moonknight_lob_crd_05.webp',
  'ms-marvel': 'https://cdn.marvel.com/content/1x/msmarvel_lob_crd_04.webp',
  'i-am-groot-s1': 'https://cdn.marvel.com/content/1x/iamgroot_lob_crd_04.webp',
  'i-am-groot-s2': 'https://cdn.marvel.com/content/1x/iamgroots2_lob_crd_01.webp',
  'she-hulk': 'https://cdn.marvel.com/content/1x/shehulk_lob_crd_04.webp',
  'secret-invasion': 'https://cdn.marvel.com/content/1x/secretinvasion_lob_crd_04.webp',
  echo: 'https://cdn.marvel.com/content/1x/echo_lob_crd_02.webp',
  'x-men-97-s1': 'https://cdn.marvel.com/content/1x/xmen97_lob_crd_02.webp',
  'x-men-97-s2': 'https://cdn.marvel.com/content/1x/xmen97s2_lob_crd_02_0.webp',
  'agatha-all-along': 'https://cdn.marvel.com/content/1x/agathaallalong_lob_crd_02.webp',
  'your-friendly-neighborhood-spider-man': 'https://cdn.marvel.com/content/1x/yourfriendlyneighborhoodspiderman_lob_crd_03_0.webp',
  'daredevil-born-again-s1': 'https://cdn.marvel.com/content/1x/daredevilbornagain_lob_crd_03.webp',
  'daredevil-born-again-s2': 'https://cdn.marvel.com/content/1x/daredevilbornagains2_lob_crd_01.webp',
  ironheart: 'https://cdn.marvel.com/content/1x/ironheart_lob_crd_04.webp',
  'eyes-of-wakanda': 'https://cdn.marvel.com/content/1x/eyesofwakanda_lob_crd_02.webp',
  'marvel-zombies': 'https://cdn.marvel.com/content/1x/marvelzombies_lob_crd_03.webp',
  'wonder-man': 'https://cdn.marvel.com/content/1x/wonderman_lob_crd_03.webp',
  visionquest: 'https://cdn.marvel.com/content/1x/visionquest_lob_crd_02.webp',
}

const dir = path.resolve('public/posters')
await mkdir(dir, { recursive: true })

const entries = Object.entries(posters)
const queue = [...entries]
const failed = []
const saved = []

async function worker() {
  while (queue.length) {
    const next = queue.shift()
    if (!next) return
    const [id, url] = next
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Referer: 'https://www.marvel.com/',
      },
    })
    if (!response.ok) {
      failed.push(`${id} ${response.status}`)
      continue
    }
    const bytes = Buffer.from(await response.arrayBuffer())
    const isWebp = bytes.subarray(0, 4).toString() === 'RIFF'
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8
    if (bytes.length < 2000 || (!isWebp && !isJpeg)) {
      failed.push(`${id} invalid ${bytes.length}`)
      continue
    }
    const ext = isJpeg ? 'jpg' : 'webp'
    await writeFile(path.join(dir, `${id}.${ext}`), bytes)
    saved.push(`  '${id}': '/posters/${id}.${ext}',`)
  }
}

await Promise.all(Array.from({ length: 6 }, () => worker()))
if (failed.length || saved.length !== entries.length) {
  console.error(failed.join('\n'))
  console.error(`saved ${saved.length} of ${entries.length}`)
  process.exit(1)
}
saved.sort()
await writeFile(
  path.resolve('src/data/posters.ts'),
  `export const posterSrcById: Record<string, string> = {\n${saved.join('\n')}\n}\n`,
)
console.log(`saved ${entries.length} posters`)
