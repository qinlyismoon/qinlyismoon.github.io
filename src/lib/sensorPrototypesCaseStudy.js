/**
 * Sensor Prototypes for DESIGN 3106 — physical computing process log
 * (EN + ZH). Rewritten from the Notion page (Dec 2026). GTA for DESIGN
 * 3106: Introduction to Experiential Media Design, Aug–Dec 2025.
 *
 * Shown on the Spatial & physical shelf and opened from the Teaching page.
 * Told as a chain: each input's finding sets up the next step
 * (light → unreliable → button → what a press means → distance →
 * continuous control → playback built on the restart logic).
 *
 * Clips stay on YouTube (no-cookie embeds). Shorts (9:16) sit beside copy
 * or in a ClipRail; the 16:9 clips pair up in a two-up rail.
 */

const BASE = "/work/sensor-prototypes";
const YT = (id) => `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
const short = (id, title) => ({ src: YT(id), aspect: "portrait", title });

export const SENSOR_SUMMARY = [
  "As the graduate teaching associate for DESIGN 3106: Introduction to Experiential Media Design, I tested which physical inputs can reliably start an animation: light, a button, and distance. Each test shaped the next, and the steadiest logic became the way students’ videos are played from Arduino.",
];

export const SENSOR_SUMMARY_ZH = [
  "作为 DESIGN 3106《体验媒体设计导论》的研究生助教，我测试了哪些实体输入能稳定地触发动画：光线、按钮和距离。每一轮测试的发现决定了下一步，最稳定的那种逻辑，最后成了用 Arduino 播放学生视频的方式。",
];

export const SENSOR_FACTS = [
  { label: "Role", lines: ["Graduate Teaching Associate", "Developer"] },
  { label: "Course", lines: ["DESIGN 3106", "Experiential Media Design"] },
  { label: "Tools", lines: ["Arduino Uno", "Processing", "p5.js"] },
  { label: "Timeline", lines: ["Aug – Dec 2025"] },
];

export const SENSOR_FACTS_ZH = [
  { label: "角色", lines: ["研究生助教", "开发"] },
  { label: "课程", lines: ["DESIGN 3106", "体验媒体设计"] },
  { label: "工具", lines: ["Arduino Uno", "Processing", "p5.js"] },
  { label: "时间", lines: ["2025 年 8 – 12 月"] },
];

export const SENSOR_DETAIL_CHAPTERS = [
  { id: "start", label: "Starting point", labelZh: "起点", sections: ["start"] },
  { id: "light", label: "Light", labelZh: "光线", sections: ["light"] },
  { id: "button", label: "Button", labelZh: "按钮", sections: ["button"] },
  { id: "distance", label: "Distance", labelZh: "距离", sections: ["distance"] },
  { id: "playback", label: "Playback", labelZh: "播放", sections: ["playback"] },
  { id: "takeaways", label: "Takeaways", labelZh: "收获", sections: ["takeaways"] },
];

/* ---------- shared media ---------- */

const LIGHT_CLIPS = (t) => [
  { src: YT("B4M_NjfrRBE"), title: `${t} 1`, caption: `${t} 1` },
  { src: YT("sjGfISgcvuw"), title: `${t} 2`, caption: `${t} 2` },
];

const BUTTON_CLIP_IDS = ["zCXInXGaJxw", "mV-1D3ck4FI", "obrKA1D-Wz4", "XXqpo1r3IkM", "P-uDCnHjWG8"];

const BUTTON_LOGICS_EN = [
  ["Press to play once", "Pressing starts playback; releasing does nothing.", "Holding can send several PLAY signals, so it retriggers."],
  ["Release to play", "Holding does nothing; releasing starts playback.", "Sometimes sends more than one PLAY, but steadier than pressing."],
  ["Hold to play", "Plays while pressed, pauses on release.", "Does the piece need a pause at all?"],
  ["Toggle with each press", "Press to play, press to pause, and so on.", "Same question: is pause part of the experience?"],
  ["Restart on each press", "The first press plays; every later press restarts. No pause.", "The steadiest output, and the clearest logic to repeat."],
];

const BUTTON_LOGICS_ZH = [
  ["按下播放一次", "按下开始播放，松开没有反应。", "按住时可能连续发出多个 PLAY，造成重复触发。"],
  ["松开播放", "按住没有反应，松开才开始播放。", "偶尔会发出多个 PLAY，但比“按下播放”稳定。"],
  ["按住播放", "按住时播放，松开就暂停。", "这个作品需要暂停吗？"],
  ["每按一次切换", "按一次播放，再按一次暂停，依此类推。", "同样的问题：暂停是不是体验的一部分？"],
  ["每按一次重新开始", "第一次按下开始播放，之后每次按下都从头播放，没有暂停。", "输出最稳定，逻辑也最清楚、最容易重复。"],
];

const buttonClips = (rows, [howLabel, sawLabel], tag) =>
  rows.map(([name, how, saw], i) => ({
    src: YT(BUTTON_CLIP_IDS[i]),
    title: name,
    caption: name,
    notes: [
      { label: howLabel, text: how },
      { label: sawLabel, text: saw },
    ],
    tag: i === rows.length - 1 ? tag : undefined,
  }));

/* ---------- EN ---------- */

export const SENSOR_DETAIL_SECTIONS = [
  {
    id: "start",
    label: "Starting point",
    lead: "Students needed something in the room to start their animations. I tested the options before suggesting any.",
    paragraphs: [
      "Students in DESIGN 3106 make animations in After Effects and show them as experiential pieces. I picked three inputs a person could act on, tested each one on its own, and then connected the steadiest one to video playback.",
    ],
    quote: "Which physical inputs can reliably start an animation, and what should each action mean?",
    tables: [
      {
        headers: ["Input", "Sensor", "What a person does"],
        headerColumn: true,
        rows: [
          ["Light", "Photocell", "Covers it, or shines light on it"],
          ["Button", "Momentary push button", "Presses, holds, or releases"],
          ["Distance", "HC-SR04 ultrasonic sensor", "Moves a hand closer or away"],
        ],
      },
    ],
  },
  {
    id: "light",
    label: "Light: a photocell",
    lead: "Light was easy to read, but the room changed the numbers.",
    items: [
      {
        title: "1.1 · Hearing the light",
        split: true,
        mediaLeft: true,
        paragraphs: [
          "I started from Adafruit’s Making Sounds lesson, so I could hear the sensor before using it as a trigger. A brighter light plays a higher pitch.",
        ],
        list: [
          "Input: a photocell, whose resistance drops as light gets stronger.",
          "Output: a passive buzzer, which can play different pitches. An active buzzer only plays one fixed tone.",
        ],
        image: {
          src: `${BASE}/light-circuit.webp`,
          alt: "Arduino on a breadboard with the photocell marked as input and the buzzer as output",
          caption: "Photocell in, passive buzzer out.",
        },
      },
      {
        title: "What the tests showed",
        paragraphs: [
          "Changing the lighting moved the pitch a lot. Covering the sensor with a hand, the way a visitor would touch it, moved it far less.",
        ],
        clips: LIGHT_CLIPS("Test"),
        clipsAspect: "landscape",
        clipsNumbered: false,
        after: ["To see why, I stopped listening and read the raw values."],
      },
      {
        title: "1.2 · Reading the numbers",
        paragraphs: [
          "Covered, the value stays steady. Under room light it depends on the room, and a flashlight is far brighter than either.",
        ],
        tables: [
          {
            headers: ["Condition", "Reading"],
            headerColumn: true,
            rows: [
              ["iPhone flashlight", "≈ 770"],
              ["Normal indoor light", "≈ 86"],
              ["Finger covering the sensor", "≈ 15"],
            ],
          },
        ],
        after: [
          "A threshold set in one room won’t hold in another unless the mapping is tuned for each space. So I moved on to inputs the room affects less.",
        ],
      },
    ],
  },
  {
    id: "button",
    label: "Button: what should a press mean?",
    lead: "A press is never ambiguous. What it should do to the video was the real question.",
    items: [
      {
        title: "1.3 · Wiring",
        split: true,
        mediaLeft: true,
        paragraphs: [
          "A momentary button with a 10 kΩ pull-down resistor: open, the pin reads LOW; pressed, it connects to 5 V and reads HIGH.",
          "The signal was clean. So I tested meaning instead: five versions of what one press could do, each recorded.",
        ],
        image: {
          src: `${BASE}/button-breadboard.webp`,
          alt: "A push button wired to an Arduino Uno through a breadboard",
          caption: "The button with a 10 kΩ pull-down resistor.",
        },
      },
      {
        title: "Five meanings for one press",
        clips: buttonClips(BUTTON_LOGICS_EN, ["What happens", "What I saw"], "Kept"),
        clipsCompare: true,
        after: [
          "Pressing to play retriggered; holding and toggling raised whether a piece needs pause at all. Restart on each press was the steadiest and the easiest for a visitor to get, so it became the signal Arduino sends: PLAY on the first press, RESTART after.",
        ],
      },
    ],
    closingQuote: "A button only says on or off. Next I wanted an input that could say how much.",
  },
  {
    id: "distance",
    label: "Distance: an ultrasonic sensor",
    lead: "Distance gave continuous control, once bad readings were caught.",
    items: [
      {
        title: "1.4 · Three zones",
        split: true,
        mediaLeft: true,
        paragraphs: ["With an HC-SR04 sensor I mapped how close a hand is to three states:"],
        list: [
          "Very close: start the video.",
          "In between: set the playback speed. Closer is slower, farther is faster.",
          "Beyond a far threshold: stop the video.",
        ],
        image: {
          src: `${BASE}/distance-build.webp`,
          alt: "An HC-SR04 ultrasonic sensor on a breadboard, wired to an Arduino Uno",
          caption: "The HC-SR04 on the breadboard.",
        },
      },
      {
        title: "Why it read 1200 cm",
        split: true,
        mediaLeft: true,
        paragraphs: [
          "The sensor measures about 2 to 400 cm. A reading like 1200 cm meant no echo came back: the hand was closer than 2 cm, it was angled so the sound bounced away, or noise made the wait time out.",
          "So any value outside 2–400 cm now prints “Out of range” and is ignored.",
        ],
        video: short("NvVIKjj9_NQ", "Distance readings"),
      },
      {
        title: "What distance could control",
        split: true,
        mediaLeft: true,
        paragraphs: ["With clean readings, distance can drive more than speed:"],
        list: [
          "Playback speed and position (scrubbing)",
          "Volume",
          "Transparency, brightness, and contrast",
          "Zoom",
          "Filters such as blur or color shifts",
        ],
        video: short("qvXlRRe2Guo", "Distance controlling playback"),
        after: [
          "The limit: mapped to the whole video, distance changes everything at once. It can’t speed up only a character blowing bubbles while the rest stays still. That would need the animation built in separate parts.",
        ],
      },
    ],
  },
  {
    id: "playback",
    label: "Playing video from Arduino",
    lead: "With the restart logic settled, I built two ways to get from a press to the screen.",
    items: [
      {
        title: "2.1 · Processing",
        paragraphs: [
          "Arduino sends PLAY, then RESTART. Processing’s Video library plays the After Effects export from the sketch’s data folder.",
          "Stretching a video to a screen of another shape distorts it, so the sketch compares the two aspect ratios, scales by width or height, and centers the result.",
        ],
        clips: [
          { src: YT("ldyRQi7GVbE"), title: "Processing playback", caption: "Playback from the button" },
          { src: YT("ELhvzC51VH4"), title: "Processing aspect-ratio fit", caption: "Keeping the aspect ratio" },
        ],
        clipsAspect: "landscape",
        clipsNumbered: false,
      },
      {
        title: "2.2 · p5.js",
        paragraphs: [
          "For work in the browser, the p5.serialcontrol app bridges the Arduino’s serial port to the sketch. macOS blocks the app the first time, so it has to be allowed in Privacy & Security. It only works from a local sketch: the p5.js Web Editor doesn’t load the p5.serialport library.",
        ],
        images: [
          {
            src: `${BASE}/p5-serialcontrol.webp`,
            alt: "The p5.serialcontrol app listing serial ports, with the Arduino port connected",
            caption: "p5.serialcontrol: pick the Arduino’s port.",
          },
          {
            src: `${BASE}/p5-web-editor.webp`,
            alt: "The p5.js Web Editor showing the error “p5.SerialPort is not a constructor”",
            caption: "The Web Editor can’t find p5.SerialPort.",
          },
        ],
      },
    ],
  },
  {
    id: "takeaways",
    label: "What I took away",
    tables: [
      {
        headers: ["Input", "Good for", "Watch for"],
        headerColumn: true,
        rows: [
          ["Button", "A reliable trigger. Restart on each press is clear and repeatable.", "Holding can send repeated signals."],
          ["Light", "Readings that are easy to get.", "Every room needs its own calibration."],
          ["Distance", "Continuous control: speed, volume, fades.", "Out-of-range readings, and it changes the whole video at once."],
        ],
      },
    ],
    items: [
      {
        title: "Why I prototyped it",
        paragraphs: [
          "Prototyping was how I tested which directions felt worth bringing into the course: what a medium can do, where it breaks, how it behaves.",
        ],
      },
    ],
  },
];

/* ---------- ZH ---------- */

export const SENSOR_DETAIL_SECTIONS_ZH = [
  {
    id: "start",
    label: "起点",
    lead: "学生需要用空间里的某个动作来启动动画。在给出建议之前，我先把几种选择测了一遍。",
    paragraphs: [
      "DESIGN 3106 的学生用 After Effects 做动画，再以体验式作品的形式展出。我选了三种人可以直接操作的输入，逐一单独测试，最后把最稳定的一种接到视频播放上。",
    ],
    quote: "哪些实体输入能稳定地启动动画？每个动作又应该代表什么？",
    tables: [
      {
        headers: ["输入", "传感器", "人做什么"],
        headerColumn: true,
        rows: [
          ["光线", "光敏电阻", "遮住它，或用光照它"],
          ["按钮", "轻触按钮", "按下、按住或松开"],
          ["距离", "HC-SR04 超声波传感器", "把手靠近或移开"],
        ],
      },
    ],
  },
  {
    id: "light",
    label: "光线：光敏电阻",
    lead: "光线很容易读取，但房间会改变读数。",
    items: [
      {
        title: "1.1 · 听见光线",
        split: true,
        mediaLeft: true,
        paragraphs: [
          "我从 Adafruit 的 Making Sounds 课程开始，先“听见”传感器，再把它当作触发条件。光越亮，音调越高。",
        ],
        list: [
          "输入：光敏电阻，光越强，电阻越小。",
          "输出：无源蜂鸣器，可以发出不同音高；有源蜂鸣器只能发出一个固定的音。",
        ],
        image: {
          src: `${BASE}/light-circuit.webp`,
          alt: "面包板上的 Arduino，标出了作为输入的光敏电阻和作为输出的蜂鸣器",
          caption: "光敏电阻输入，无源蜂鸣器输出。",
        },
      },
      {
        title: "测试结果",
        paragraphs: [
          "改变光照时音调变化很大；像观众触摸那样用手遮住传感器，变化却小得多。",
        ],
        clips: LIGHT_CLIPS("测试"),
        clipsAspect: "landscape",
        clipsNumbered: false,
        after: ["为了弄清原因，我不再听声音，而是直接读原始数值。"],
      },
      {
        title: "1.2 · 读取数值",
        paragraphs: [
          "遮住时数值很稳定；在室内光下，数值取决于房间；手电筒又比两者亮得多。",
        ],
        tables: [
          {
            headers: ["条件", "读数"],
            headerColumn: true,
            rows: [
              ["iPhone 手电筒", "≈ 770"],
              ["正常室内光", "≈ 86"],
              ["手指遮住传感器", "≈ 15"],
            ],
          },
        ],
        after: [
          "在一个房间设好的阈值，换个房间就不准了，除非每个空间都重新调整映射。所以我转向受房间影响更小的输入。",
        ],
      },
    ],
  },
  {
    id: "button",
    label: "按钮：按一下应该代表什么？",
    lead: "按下与否从不含糊。真正要设计的，是按下之后视频该怎么反应。",
    items: [
      {
        title: "1.3 · 接线",
        split: true,
        mediaLeft: true,
        paragraphs: [
          "轻触按钮加一个 10 kΩ 下拉电阻：未按下时引脚读到 LOW；按下后接通 5 V，读到 HIGH。",
          "信号本身很干净，于是我转而测试“含义”：一次按下可以有五种做法，每种都录了下来。",
        ],
        image: {
          src: `${BASE}/button-breadboard.webp`,
          alt: "通过面包板接到 Arduino Uno 的按钮",
          caption: "按钮与 10 kΩ 下拉电阻。",
        },
      },
      {
        title: "一次按下的五种含义",
        clips: buttonClips(BUTTON_LOGICS_ZH, ["怎样运作", "观察"], "采用"),
        clipsCompare: true,
        after: [
          "“按下播放”会重复触发；“按住”和“切换”引出了作品是否需要暂停的问题。“每按一次重新开始”最稳定，观众也最容易理解，于是它成了 Arduino 发送的信号：第一次按下发送 PLAY，之后发送 RESTART。",
        ],
      },
    ],
    closingQuote: "按钮只能表达“开”或“关”。接下来，我想要一个能表达“多少”的输入。",
  },
  {
    id: "distance",
    label: "距离：超声波传感器",
    lead: "距离可以连续控制，前提是先过滤掉错误读数。",
    items: [
      {
        title: "1.4 · 三个区间",
        split: true,
        mediaLeft: true,
        paragraphs: ["我用 HC-SR04 把手与传感器的距离映射成三种状态："],
        list: [
          "非常近：开始播放。",
          "中间区间：控制播放速度，越近越慢，越远越快。",
          "超过远端阈值：停止播放。",
        ],
        image: {
          src: `${BASE}/distance-build.webp`,
          alt: "面包板上的 HC-SR04 超声波传感器，接到 Arduino Uno",
          caption: "面包板上的 HC-SR04。",
        },
      },
      {
        title: "为什么会读到 1200 cm",
        split: true,
        mediaLeft: true,
        paragraphs: [
          "这个传感器的有效范围大约是 2 到 400 cm。读到 1200 cm 这样的数值，说明没有收到回波：手离得比 2 cm 还近，手的角度让声波反射到别处，或者干扰导致等待超时。",
          "所以现在凡是超出 2–400 cm 的数值，都会显示“Out of range”并被忽略。",
        ],
        video: short("NvVIKjj9_NQ", "距离读数"),
      },
      {
        title: "距离还能控制什么",
        split: true,
        mediaLeft: true,
        paragraphs: ["读数干净之后，距离能控制的不只是速度："],
        list: [
          "播放速度和播放位置（拖动进度）",
          "音量",
          "透明度、亮度和对比度",
          "缩放",
          "模糊、色彩偏移等滤镜",
        ],
        video: short("qvXlRRe2Guo", "用距离控制播放"),
        after: [
          "局限在于：如果映射到整段视频，距离会让所有内容一起变化。比如没办法只加快角色吹泡泡的速度，而让其他部分保持不变。要做到这一点，动画需要拆成可以分别控制的部分。",
        ],
      },
    ],
  },
  {
    id: "playback",
    label: "用 Arduino 播放视频",
    lead: "确定了“重新开始”的逻辑后，我搭了两套从按下到画面的方案。",
    items: [
      {
        title: "2.1 · Processing",
        paragraphs: [
          "Arduino 先发送 PLAY，之后发送 RESTART。Processing 的 Video 库播放放在 sketch 的 data 文件夹里的 After Effects 导出视频。",
          "把视频拉伸到比例不同的屏幕上会变形，所以程序会比较两者的宽高比，按宽或按高缩放，再居中显示。",
        ],
        clips: [
          { src: YT("ldyRQi7GVbE"), title: "Processing 播放", caption: "用按钮触发播放" },
          { src: YT("ELhvzC51VH4"), title: "Processing 保持宽高比", caption: "保持视频宽高比" },
        ],
        clipsAspect: "landscape",
        clipsNumbered: false,
      },
      {
        title: "2.2 · p5.js",
        paragraphs: [
          "在浏览器里做作品时，用 p5.serialcontrol 把 Arduino 的串口连到 sketch。macOS 第一次会拦截这个应用，需要在“隐私与安全性”里允许。它只适用于本地 sketch：p5.js 网页编辑器不会加载 p5.serialport 库。",
        ],
        images: [
          {
            src: `${BASE}/p5-serialcontrol.webp`,
            alt: "p5.serialcontrol 应用列出串口，Arduino 端口已连接",
            caption: "p5.serialcontrol：选择 Arduino 的端口。",
          },
          {
            src: `${BASE}/p5-web-editor.webp`,
            alt: "p5.js 网页编辑器显示错误“p5.SerialPort is not a constructor”",
            caption: "网页编辑器里找不到 p5.SerialPort。",
          },
        ],
      },
    ],
  },
  {
    id: "takeaways",
    label: "我的收获",
    tables: [
      {
        headers: ["输入", "适合", "需要注意"],
        headerColumn: true,
        rows: [
          ["按钮", "可靠的触发方式。“每按一次重新开始”清楚、可重复。", "按住时可能重复发出信号。"],
          ["光线", "读数很容易获得。", "每个房间都需要重新校准。"],
          ["距离", "连续控制：速度、音量、淡入淡出。", "超出范围的读数；会让整段视频一起变化。"],
        ],
      },
    ],
    items: [
      {
        title: "为什么要做原型",
        paragraphs: [
          "做原型，是我检验哪些方向值得带进课堂的方式：一种媒介能做什么、在哪里会失效、它是怎样表现的。",
        ],
      },
    ],
  },
];
