// Making data shared by several chapters (exploded-3d-q `make`). Contract: README.md, "Kendin dene sahneleri".
import type { Make } from '../../exhibits/parts.ts'

/** The safety line of every cut with a saw or a knife. */
export const cutting = 'Keserken parçayı işkence (sıkıştırma aleti) ya da mengeneyle sabitle, bıçağı vücuduna doğru çekme, koruyucu gözlük tak. Kesimden sonra çapakları zımparala.'

/** A drawn or stuck mark on paper or card: arrows, lines, rings, labels. */
export function mark(o: { materials: string[]; steps: string[]; check: string; joins: string; connects: string[]; time?: string; why?: string; bomName?: string }): Make {
  return {
    mode: 'diy', difficulty: 1, time: o.time ?? '10 dk', why: o.why ?? 'Bir işarettir: kalem, kâğıt ve bantla yapılır.', ...(o.bomName ? { bomName: o.bomName } : {}),
    materials: o.materials, tools: ['cetvel', 'makas'], steps: o.steps, check: o.check, joins: o.joins, connects: o.connects,
  }
}

/** The legged board of the tabletop benches (Deney tahtası). */
export function board(connects: string[], use: string): Make {
  return {
    mode: 'diy', difficulty: 2, time: '1,5 saat',
    why: 'Düz bir tahta ve dört ayak yeter; kesimi hırdavatçıya yaptırırsan iş kısalır.',
    materials: ['18 mm kontrplak, 60 × 30 cm', '4 adet kauçuk mobilya ayağı (vidalı)', 'zımpara kâğıdı (120 numara)'],
    tools: ['el testeresi ya da hırdavatın kesim hizmeti', 'tornavida', 'cetvel ve kurşun kalem'],
    steps: [
      'Kontrplağı 60 × 30 cm ölçüsünde kes ya da kestir.',
      'Kenarları ve köşeleri zımparayla yuvarlat.',
      'Ayakları köşelerden 3 cm içeriye vidala.',
      'Tahtayı masaya koy ve dört ayağın da yere bastığını denetle.',
    ],
    check: 'Tahtanın bir köşesine bastırınca sallanmıyor; üstüne konan bir kalem yuvarlanmıyor.',
    joins: 'Düz bir masaya ya da zemine ayakları üstüne koy. ' + use,
    connects,
    safety: cutting,
  }
}

/** The fixed work table of the measuring and workshop benches (Tezgâh). */
export function workbench(connects: string[], use: string): Make {
  return {
    mode: 'mod', difficulty: 2, time: '30 dk',
    why: 'Sağlam bir masa ya da çalışma tezgâhı zaten vardır; yalnız üstünü deneye hazırlarsın.',
    materials: ['sağlam ve düz bir masa', 'kesim matı ya da 4 mm sert karton, 60 × 40 cm', 'kâğıt bant'],
    tools: ['su terazisi ya da düz bir şişe su', 'cetvel'],
    steps: [
      'Masanın sallanmadığını iki köşesine bastırarak denetle.',
      'Masanın üstünü su terazisiyle yokla, eğikse kısa ayağın altına karton koy.',
      'Kesim matını ya da kartonu masanın ortasına yatır ve dört köşesinden bantla.',
    ],
    check: 'Masanın üstüne konan su terazisinin kabarcığı ortada duruyor, masa itince kıpırdamıyor.',
    joins: 'Masayı duvara yakın, ışık alan bir yere koy. ' + use,
    connects,
    source: {
      names: ['çalışma masası', 'workbench', 'kesim matı (cutting mat)'],
      spec: 'Üstü düz olsun, ağırlık konunca esnemesin; kesim matı A3 ya da daha büyük olsun.',
      search: ['çalışma tezgahı', 'A2 kesim matı'],
      where: ['mobilya mağazaları', 'hırdavatlar', 'kırtasiyeler'],
      alt: 'Masa yoksa yere serilmiş düz bir kontrplak da olur.',
    },
  }
}

/** A plain, steady table for the science and planning benches. */
export function table(connects: string[], use: string): Make {
  return {
    mode: 'mod', difficulty: 1, time: '15 dk',
    why: 'Evde ya da sınıfta düz bir masa vardır; yalnız deneye uygun hâle getirilir.',
    materials: ['düz ve sallanmayan bir masa', 'temiz bir bez', 'kâğıt bant'],
    tools: ['su terazisi ya da düz bir şişe su'],
    steps: [
      'Masanın üstünü boşalt ve bezle sil.',
      'Masanın sallanmadığını iki köşesine bastırarak denetle.',
      'Deney alanının sınırını kâğıt bantla işaretle.',
    ],
    check: 'Masanın üstüne konan bir kalem yuvarlanmıyor, masa itince kıpırdamıyor.',
    joins: 'Masayı ışık alan, geçiş yolunda olmayan bir yere koy. ' + use,
    connects,
    source: {
      names: ['çalışma masası', 'work table'],
      spec: 'Üstü düz ve kuru olsun, en az 80 × 50 cm.',
      search: ['katlanır çalışma masası'],
      where: ['mobilya mağazaları', 'ikinci el eşya satıcıları'],
      alt: 'Masa yoksa yere serilmiş düz bir tahta.',
    },
  }
}

/** A sheet of card on which a part of a paper model is drawn. */
export function card(o: { size: string; steps: string[]; check: string; joins: string; connects: string[]; time?: string }): Make {
  return {
    mode: 'diy', difficulty: 1, time: o.time ?? '15 dk',
    materials: ['beyaz karton, ' + o.size, 'kurşun kalem ve renkli kalem'],
    tools: ['cetvel', 'makas'],
    steps: o.steps, check: o.check, joins: o.joins, connects: o.connects,
  }
}
