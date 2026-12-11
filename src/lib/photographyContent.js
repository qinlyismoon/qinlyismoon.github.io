/**
 * Photography — ordinary days, held up to the light.
 * Photos live in public/photography/ (full size + a -thumb.webp for the
 * Home notebook). Ported from the standalone gallery site (2026).
 */

const P = "/photography";

const CATEGORIES = {
  en: { all: "All", outdoors: "Outdoors", food: "Food", plants: "Plants", travel: "Travel" },
  zh: { all: "全部", outdoors: "户外", food: "食物", plants: "植物", travel: "旅行" },
};

// `ratio` is the photo's own w / h so the frame is reserved before load.
const PHOTOS = [
  {
    id: "red-in-winter",
    file: "berries-sky",
    ratio: "934 / 1400",
    category: "outdoors",
    year: "2026",
    en: {
      title: "Red in Winter",
      alt: "Red berries on bare branches against a blue sky",
      story: [
        "Most of the trees along the road had already lost their leaves. Then I noticed a few bare branches still holding on to small red berries, bright against the cold blue sky.",
        "A song was playing in my earphones as I stopped to take the photo. It felt like the winter had kept a little colour, just for whoever happened to look up.",
      ],
    },
    zh: {
      title: "冬天里的红",
      alt: "蓝天下，光秃的枝头挂着红色的小果子",
      story: [
        "路边的树大多已经落光了叶子。抬头时，我看见几根光秃的枝条上还挂着小小的红果子，在冷冷的蓝天下格外亮。",
        "停下来拍照的时候，耳机里正放着一首歌。那一刻觉得，冬天特意留了一点颜色，给碰巧抬头的人。",
      ],
    },
  },
  {
    id: "flowers-without-a-name",
    file: "coneflowers",
    ratio: "934 / 1400",
    category: "outdoors",
    year: "2026",
    en: {
      title: "Flowers Without a Name",
      alt: "Small pink wildflowers standing in the grass on a sunny day",
      story: [
        "It was one of those clear, sunny days that make you want to stay outside a little longer. Along the side of the road, a few small pink flowers were standing in the grass. I didn’t know what they were called, but I stopped anyway.",
        "I crouched down in the grass to take the photo. I never found out their name, and somehow that made them feel more like mine.",
      ],
    },
    zh: {
      title: "叫不出名字的花",
      alt: "晴天里，草地上几朵粉色的小野花",
      story: [
        "那种让人想在外面多待一会儿的晴天。路边的草丛里站着几朵粉色的小花，我不知道它们叫什么，但还是停了下来。",
        "我蹲进草里拍了这张。后来也没查到它们的名字，反倒觉得它们更像是我的了。",
      ],
    },
  },
  {
    id: "waiting-for-the-lilies",
    file: "plant-corner",
    ratio: "1050 / 1400",
    category: "plants",
    year: "2026",
    en: {
      title: "Waiting for the Lilies",
      alt: "A vase of closed lily buds on a lace-covered side table beside a lamp and a shelf of houseplants",
      story: [
        "They were on the discount shelf at the supermarket, still tightly closed and a little sorry-looking. I brought them home anyway, trimmed the stems and set them in a vase by the lamp.",
        "For a few days I changed the water and checked on them every morning. Then one by one the buds opened, and the whole corner smelled like lilies.",
      ],
    },
    zh: {
      title: "等百合开",
      alt: "台灯旁铺着蕾丝的小桌上，一瓶还没开的百合，旁边是一架绿植",
      story: [
        "它们摆在超市的打折架上，花苞紧紧闭着，看起来有点可怜。我还是把它们带回了家，修了修花茎，插在台灯边的花瓶里。",
        "接下来几天，每天早上换水、看一看。然后花苞一朵一朵打开，整个角落都是百合的香味。",
      ],
    },
  },
  {
    id: "papaya-and-oats",
    file: "smoothie",
    ratio: "1050 / 1400",
    category: "food",
    year: "2026",
    en: {
      title: "Papaya & Oats",
      alt: "A hand holding a glass of papaya oat smoothie at home",
      story: [
        "I had half a papaya and some oats left, so I put them in the blender together just to see what would happen. It came out thick, creamy and a soft sunset orange.",
        "It tasted even better than it looked. I held the glass up to the light for a photo before the first sip, and it became a small new favourite.",
      ],
    },
    zh: {
      title: "木瓜和燕麦",
      alt: "在家里，手里拿着一杯木瓜燕麦奶昔",
      story: [
        "家里剩半个木瓜和一点燕麦，我把它们一起丢进搅拌机，想看看会变成什么。结果又浓又滑，是很温柔的落日橙色。",
        "喝起来比看起来还好。第一口之前，我把杯子举到光下拍了一张——它就这样成了我的新宠。",
      ],
    },
  },
  {
    id: "a-long-way-home",
    file: "ginkgo-curb",
    ratio: "934 / 1400",
    category: "outdoors",
    year: "2026",
    song: {
      url: "https://www.youtube.com/watch?v=tv95k0zqnaA",
      title: "旅行的意义",
      artist: "陈绮贞",
    },
    en: {
      title: "A Long Way Home",
      alt: "Yellow ginkgo leaves gathered along a curb in afternoon sun",
      story: [
        "I took the longer route home because there was still some daylight left. I stopped when the view opened up.",
        "The ginkgo leaves had piled up along the curb, bright yellow in the late sun. That was the part of the walk I wanted to remember.",
      ],
    },
    zh: {
      title: "绕远路回家",
      alt: "午后阳光里，银杏叶堆在马路牙子边",
      story: [
        "天还没黑，我就绕了远路回家。走到视野一下子开阔的地方，停了下来。",
        "银杏叶沿着路边堆了一层，在斜阳里黄得发亮。那是这段路上我最想记住的部分。",
      ],
    },
  },
  {
    id: "something-on-the-stove",
    file: "stir-fry",
    ratio: "1050 / 1400",
    category: "food",
    year: "2026",
    en: {
      title: "Something on the Stove",
      alt: "Beef stir-fried with ginger, dried chilies and coriander in a pan on the stove",
      story: [
        "The oil was already hot when I remembered to put the music on. Ginger, dried chilies, then the beef, all in the time it took one song to play.",
        "Cooking goes faster when there is something to keep the rhythm. I was still humming it while I washed the pan.",
      ],
    },
    zh: {
      title: "灶上的一锅",
      alt: "锅里是姜丝、干辣椒和香菜炒的牛肉",
      story: [
        "油已经热了，我才想起来放歌。姜丝、干辣椒、再下牛肉，一首歌的时间就炒好了。",
        "有个节奏跟着，做饭都快一些。洗锅的时候，我还在哼那首歌。",
      ],
    },
  },
  {
    id: "lights-in-the-rain",
    file: "night-window",
    ratio: "933 / 1400",
    category: "travel",
    year: "2026",
    song: {
      url: "https://www.youtube.com/watch?v=kOCkne-Bku4",
      title: "Paris in the Rain",
      artist: "Lauv",
    },
    en: {
      title: "Lights in the Rain",
      alt: "Rain on a dark airplane window, with blurred gold airport lights beyond the glass",
      story: [
        "It was dark and raining outside the plane window. The airport lights blurred into small gold dots on the wet glass.",
        "I took one photo with the cabin lights turned low, then just watched the raindrops for a while.",
      ],
    },
    zh: {
      title: "雨里的灯",
      alt: "夜里机舱窗上的雨，窗外是模糊的金色机场灯光",
      story: [
        "舷窗外又黑又下着雨，机场的灯在湿玻璃上晕成一颗颗小小的金点。",
        "机舱灯调暗的时候我拍了一张，然后就只是看着雨滴，看了好一会儿。",
      ],
    },
  },
  {
    id: "life-meets-life",
    file: "whale-shark",
    ratio: "1600 / 1200",
    category: "travel",
    year: "2026",
    en: {
      title: "Life Meets Life",
      alt: "A whale shark and rays swimming in a huge blue aquarium tank, with visitors in silhouette in front",
      story: [
        "The whole room went quiet in front of the big tank. A whale shark drifted past slowly, with rays gliding above it and small fish everywhere. On our side of the glass, people stood still and looked up.",
        "Life on one side, life on the other, meeting for a moment. Next to the whale shark we were tiny, and next to the ocean, so was it. Every life in that room felt great and small at the same time.",
      ],
    },
    zh: {
      title: "生命遇见生命",
      alt: "巨大的蓝色水族箱里游着鲸鲨和鳐鱼，前面是观众的剪影",
      story: [
        "大水箱前，整个展厅都安静了。一条鲸鲨慢慢游过，鳐鱼在它上方滑行，小鱼到处都是。玻璃这一边，人们站着不动，抬头看。",
        "一边是生命，另一边也是，短暂地相遇。在鲸鲨旁边我们很小，而在海洋旁边，它也一样。那一刻，屋里的每个生命都既伟大又渺小。",
      ],
    },
  },
  {
    id: "just-below-the-surface",
    file: "waterline-fish",
    ratio: "1600 / 900",
    category: "travel",
    year: "2026",
    en: {
      title: "Just Below the Surface",
      alt: "Small silver fish with red tails swimming just below the waterline of a planted tank, green leaves above the surface",
      story: [
        "A small tank where the glass showed two worlds at once: green leaves above the water and a few little fish below, red tails flicking.",
        "I waited until they swam into the light, and got this one before they turned away.",
      ],
    },
    zh: {
      title: "水面之下",
      alt: "水草缸的水面下游着几条红尾巴的银色小鱼，水面上是绿叶",
      story: [
        "一个小小的水缸，玻璃同时装着两个世界：水面上是绿叶，水面下是几条小鱼，红尾巴一摆一摆。",
        "我等它们游进光里，在它们转身之前拍下了这一张。",
      ],
    },
  },
  {
    id: "morning-in-the-smokies",
    file: "smokies-dew",
    ratio: "1050 / 1400",
    category: "outdoors",
    year: "2026",
    en: {
      title: "Morning in the Smokies",
      alt: "Close-up of green grass blades covered in morning dew drops, lit by low sun",
      story: [
        "An early morning in the Great Smoky Mountains. The grass was still soaked with dew, and every blade was covered in tiny drops catching the light.",
        "I got down low, close enough to get my knees wet, and took the photo before the sun climbed higher and dried it all away.",
      ],
    },
    zh: {
      title: "大雾山的早晨",
      alt: "低低的阳光下，挂满露珠的青草特写",
      story: [
        "大雾山（Great Smoky Mountains）的清晨。草还湿漉漉的，每一片叶子上都挂满了小露珠，接住了光。",
        "我蹲得很低，膝盖都湿了，赶在太阳升高、把露水晒干之前拍下了它。",
      ],
    },
  },
  {
    id: "waiting-for-the-bus",
    file: "maple-bus-stop",
    ratio: "900 / 1200",
    category: "outdoors",
    year: "2026",
    song: {
      url: "https://www.youtube.com/results?search_query=%E6%96%B9%E5%A4%A7%E5%90%8C%20%E6%94%BE%E4%B8%8D%E8%BF%87%E8%87%AA%E5%B7%B1",
      title: "放不过自己",
      artist: "方大同",
    },
    en: {
      title: "Waiting for the Bus",
      alt: "Looking down at brown loafers on wet grass covered in red and pink maple leaves, one hand holding an umbrella handle",
      story: [
        "On my way to school, waiting for the bus. It had rained overnight, and the grass by the stop was covered in maple leaves, red, pink and a little gold, all still wet.",
        "The bus was late, so I looked down instead of at my phone. 放不过自己 by 方大同 was in my earphones — a sad song, nothing to do with the leaves or the stop. For a few minutes that was the whole morning.",
      ],
    },
    zh: {
      title: "等公交",
      alt: "低头看，棕色乐福鞋踩在铺满红色和粉色枫叶的湿草地上，一只手握着伞柄",
      story: [
        "去学校的路上，在等公交。前一晚下过雨，站牌旁的草地上铺满了枫叶，红的、粉的，还有一点金色，都还湿着。",
        "车晚了，我没有看手机，而是低头看脚下。耳机里放着方大同的《放不过自己》——就是一首很伤感的歌，跟脚下的叶子和这个站台都没关系。那几分钟，早上就只剩这一首歌了。",
      ],
    },
  },
];

const COPY = {
  en: {
    title: "Photography",
    tagline: "Ordinary days, held up to the light.",
    note: "Ordinary days, held up to the light.",
    count: (n) => `${n} ${n === 1 ? "photo" : "photos"}`,
    filterLabel: "Filter by category",
    close: "Close",
    prev: "Previous photo",
    next: "Next photo",
    listen: "Listen",
    back: "Back to home",
  },
  zh: {
    title: "摄影",
    tagline: "把平常的日子，举到光下看看。",
    note: "把平常的日子，举到光下看看。",
    count: (n) => `${n} 张照片`,
    filterLabel: "按类别筛选",
    close: "关闭",
    prev: "上一张",
    next: "下一张",
    listen: "听这首歌",
    back: "返回首页",
  },
};

export function getPhotographyCopy(language) {
  const lang = language === "zh" ? "zh" : "en";
  return {
    ...COPY[lang],
    categories: CATEGORIES[lang],
    photos: PHOTOS.map(({ en, zh, file, ...photo }) => ({
      ...photo,
      ...(lang === "zh" ? zh : en),
      src: `${P}/${file}.webp`,
      thumb: `${P}/${file}-thumb.webp`,
    })),
  };
}

/** The photo taped to the Home notebook's first page (thumb size). */
export const NOTEBOOK_PHOTO = `${P}/berries-sky-thumb.webp`;
