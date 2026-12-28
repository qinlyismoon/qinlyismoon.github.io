/**
 * Visualization of Triboelectrification — physical installation (EN + ZH).
 * Rewritten from the Notion page (Nov 2026). Solo, 2023. Arduino + p5.js.
 * Positioned on the Spatial & physical shelf next to RBC: invisible
 * science turned into something you can do with your hands and see.
 * The core skill shown is input design: making a noisy physical action
 * measurable so the visual responds only to the person's motion.
 * Media is self-hosted under public/research-craft/triboelectrification/.
 * The TENG reference diagram from Notion is left out (third-party figure).
 */

const BASE = "/research-craft/triboelectrification";

export const TRIBO_SUMMARY = [
  "An interactive installation about triboelectrification — the electron transfer that happens when two materials rub together. Turn the disc by hand, and the screen shows the motion of charge as a flowing visualization that responds to how fast you turn.",
];

export const TRIBO_SUMMARY_ZH = [
  "一个关于摩擦起电的交互装置——两种材料摩擦时发生的电子转移。用手转动圆盘，屏幕上就出现流动的电荷可视化，随转动的快慢变化。",
];

export const TRIBO_FACTS = [
  { label: "Role", lines: ["Designer & developer", "Solo"] },
  { label: "Tools", lines: ["Arduino", "p5.js"] },
  { label: "Output", lines: ["Physical installation", "Generative visualization"] },
  { label: "Timeline", lines: ["2023"] },
];

export const TRIBO_FACTS_ZH = [
  { label: "角色", lines: ["设计与开发", "独立完成"] },
  { label: "工具", lines: ["Arduino", "p5.js"] },
  { label: "产出", lines: ["实体装置", "生成式可视化"] },
  { label: "时间", lines: ["2023"] },
];

// Story chapters over the sections (by section id), shared by EN + ZH.
export const TRIBO_DETAIL_CHAPTERS = [
  { id: "science", label: "Science", labelZh: "原理", sections: ["science"] },
  { id: "concept", label: "Input & output", labelZh: "输入与输出", sections: ["concept", "iterations"] },
  { id: "input", label: "Measurable input", labelZh: "可测量的输入", sections: ["input"] },
  { id: "build", label: "Build", labelZh: "实现", sections: ["build"] },
  { id: "reflection", label: "Reflection", labelZh: "反思", sections: ["reflection"] },
];

export const TRIBO_DETAIL_SECTIONS = [
  {
    id: "science",
    label: "The science",
    paragraphs: [
      "When two materials rub together, one loses electrons and the other gains them, because different atoms hold on to their outer electrons with different strength. The material that holds on more strongly becomes negatively charged; the other becomes positive. Touch a conductor, like a metal handle, and the charge discharges.",
    ],
    quote: "How do you make electron transfer something people can do with their hands and see?",
  },
  {
    id: "concept",
    label: "Input and output",
    paragraphs: [
      "I split the problem into two parts: what the person does, and what they see.",
    ],
    items: [
      {
        title: "Input: a steady, repeatable motion",
        paragraphs: [
          "A record player turns a steady mechanical motion into an electrical signal. That gave me the input: turning a disc by hand. I sketched three layouts — horizontal, horizontal driven by a wheel, and vertical.",
        ],
        image: {
          src: `${BASE}/input-sketch.jpg`,
          alt: "Sketches of three disc layouts — horizontal, wheel-driven, and vertical — connected to a display",
          caption: "Three input layouts.",
        },
      },
      {
        title: "Output: quantity and form",
        paragraphs: [
          "The visualization had two jobs: show how much (size, distance, brightness) and show what kind of motion (orbiting, impact, attraction and release). The design combines both.",
        ],
        image: {
          src: `${BASE}/output-sketch.webp`,
          alt: "Mind map: visualization splits into quantitative properties and form, combined in the final design",
          caption: "What the visualization needs to show.",
        },
      },
    ],
  },
  {
    id: "iterations",
    label: "Iterations",
    screensLayout: "wide-even",
    screensCompare: true,
    screens: [
      { src: `${BASE}/iteration-1.jpg`, alt: "First sketch of an artistic expression of electron transfer", caption: "Artistic expression of electron transfer — but it needed structure, and a clear mapping to amplitude and frequency." },
      { src: `${BASE}/iteration-2.jpg`, alt: "Sketch of a game-like device inspired by bowling and badminton", caption: "A game-like device — but repetition and accuracy were hard to control." },
      { src: `${BASE}/iteration-3a.png`, alt: "Notes on friction, heat, thermal motion, Brownian motion and diffusion", caption: "Back to the physics: friction makes heat, heat makes motion more disordered." },
      { src: `${BASE}/iteration-3b.png`, alt: "Sketch mapping location to distance, brightness and speed, and intensity to disorder, on a workstation with a screen", caption: "Mapping: position drives distance, brightness and speed; intensity drives disorder." },
    ],
  },
  {
    id: "input",
    label: "Making the input measurable",
    paragraphs: [
      "Testing showed the biggest problem: friction produced by a person is uncertain and inaccurate. Many factors affect friction, so the charge itself couldn’t reliably drive the visual.",
      "So I changed what the system measures. A distance sensor tracks the disc as it turns, and the code works out rotation speed from it (v = Δd/Δt = 2πRn). The visual now changes only because of how the person turns the disc.",
    ],
    image: {
      src: `${BASE}/iteration-4.png`,
      alt: "Final structure: a turntable input with a distance sensor, a fluid visualization on screen, and the speed calculation",
      caption: "Final structure: turntable, distance sensor, fluid visualization, and the speed calculation.",
    },
    items: [
      {
        title: "From speed to the atom",
        paragraphs: [
          "In the classical model, an electron orbits the nucleus, held by the Coulomb force; the farther out it is, the slower it moves. In quantum mechanics, electrons form a cloud, described by probability rather than speed. The visualization borrows both: turn faster, and the flow becomes faster and denser.",
        ],
        image: {
          src: `${BASE}/atom-model.jpg`,
          alt: "Three sketches: turning the disc faster makes the lines on the screen denser",
          caption: "Turn faster, and the flow on screen gets denser.",
        },
      },
    ],
  },
  {
    id: "build",
    label: "Build",
    paragraphs: [
      "Arduino reads the sensor and sends the speed to a p5.js sketch, which draws the flow field on screen.",
    ],
    image: {
      src: `${BASE}/setup.webp`,
      alt: "Building the turntable, the sensor mount, and the enclosure",
      caption: "Building the turntable, sensor mount, and enclosure.",
    },
    items: [
      {
        title: "Testing",
        paragraphs: ["I checked the sensor readings against the visualization while turning the disc."],
        image: {
          src: `${BASE}/coding-test.webp`,
          alt: "Turning the disc beside the sensor, live sensor readings, and the Arduino code",
          caption: "Sensor readings and code during testing.",
        },
      },
      {
        title: "Outcome",
        paragraphs: [
          "Turning the disc by hand drives a fiery, flowing field on the screen in real time.",
        ],
        image: {
          src: `${BASE}/outcome.webp`,
          alt: "A person turning the disc by hand while the screen shows a glowing, swirling flow",
          caption: "The installation in use.",
        },
      },
    ],
  },
  {
    id: "reflection",
    label: "Reflection",
    items: [
      {
        title: "What I learned",
        paragraphs: [
          "Physical input is noisy. The design only worked once I constrained the motion and measured something stable, so the visual responds to the person and nothing else.",
        ],
      },
      {
        title: "Next",
        list: [
          "Add sound that follows the motion.",
          "Vary color depth to strengthen the visual feedback.",
        ],
      },
    ],
  },
];

export const TRIBO_DETAIL_SECTIONS_ZH = [
  {
    id: "science",
    label: "原理",
    paragraphs: [
      "两种材料摩擦时，一方失去电子，另一方得到电子，因为不同原子束缚外层电子的能力不同。束缚能力强的一方带负电，弱的一方带正电。碰到金属把手这样的导体，电荷就会放掉。",
    ],
    quote: "电子的转移，怎样变成人能亲手做、亲眼看的东西？",
  },
  {
    id: "concept",
    label: "输入与输出",
    paragraphs: ["我把问题拆成两部分：人做什么，人看到什么。"],
    items: [
      {
        title: "输入：稳定、可重复的动作",
        paragraphs: [
          "唱片机把稳定的机械转动变成电信号。这给了我输入方式：用手转动一个圆盘。我画了三种布局——水平、水平加轮子带动、竖直。",
        ],
        image: {
          src: `${BASE}/input-sketch.jpg`,
          alt: "三种圆盘布局的草图——水平、轮子带动、竖直——连接到显示屏",
          caption: "三种输入布局。",
        },
      },
      {
        title: "输出：数量与形态",
        paragraphs: [
          "可视化要做两件事：表现多少（大小、距离、亮度），和表现怎样运动（环绕、冲击、吸附与脱离）。最终设计把两者结合起来。",
        ],
        image: {
          src: `${BASE}/output-sketch.webp`,
          alt: "思维导图：可视化分为数量属性和形态，最终两者结合",
          caption: "可视化要表现什么。",
        },
      },
    ],
  },
  {
    id: "iterations",
    label: "迭代",
    screensLayout: "wide-even",
    screensCompare: true,
    screens: [
      { src: `${BASE}/iteration-1.jpg`, alt: "电子转移的艺术化表达草图", caption: "电子转移的艺术化表达——但需要结构，也需要和振幅、频率清楚对应。" },
      { src: `${BASE}/iteration-2.jpg`, alt: "受保龄球和羽毛球启发的游戏式装置草图", caption: "游戏式装置——但重复性和准确度很难控制。" },
      { src: `${BASE}/iteration-3a.png`, alt: "关于摩擦生热、热运动、布朗运动和扩散的笔记", caption: "回到物理：摩擦生热，温度越高，运动越无序。" },
      { src: `${BASE}/iteration-3b.png`, alt: "位置对应距离、亮度和速度，强度对应无序程度的映射草图", caption: "映射：位置决定距离、亮度和速度；强度决定无序程度。" },
    ],
  },
  {
    id: "input",
    label: "让输入可测量",
    paragraphs: [
      "测试中最大的问题是：人摩擦产生的物理量很不确定，也不准确。影响摩擦力的因素很多，电荷本身没法稳定地驱动画面。",
      "所以我改变了系统测量的东西。距离传感器追踪圆盘的转动，代码由此算出转速（v = Δd/Δt = 2πRn）。现在画面的变化只来自人怎样转动圆盘。",
    ],
    image: {
      src: `${BASE}/iteration-4.png`,
      alt: "最终结构：带距离传感器的转盘输入、屏幕上的流体可视化，以及转速计算",
      caption: "最终结构：转盘、距离传感器、流体可视化和转速计算。",
    },
    items: [
      {
        title: "从转速到原子",
        paragraphs: [
          "在经典模型里，电子在库仑力的作用下绕原子核运动，离核越远，速度越慢；在量子力学里，电子以电子云的形式存在，用概率而不是速度来描述。可视化借用了这两者：转得越快，流动就越快、越密。",
        ],
        image: {
          src: `${BASE}/atom-model.jpg`,
          alt: "三张草图：圆盘转得越快，屏幕上的线条越密",
          caption: "转得越快，屏幕上的流动越密。",
        },
      },
    ],
  },
  {
    id: "build",
    label: "实现",
    paragraphs: ["Arduino 读取传感器，把转速传给 p5.js，p5.js 在屏幕上画出流场。"],
    image: {
      src: `${BASE}/setup.webp`,
      alt: "搭建转盘、传感器支架和外壳",
      caption: "搭建转盘、传感器支架和外壳。",
    },
    items: [
      {
        title: "测试",
        paragraphs: ["一边转动圆盘，一边对照传感器读数和画面。"],
        image: {
          src: `${BASE}/coding-test.webp`,
          alt: "在传感器旁转动圆盘、实时传感器读数，以及 Arduino 代码",
          caption: "测试中的传感器读数和代码。",
        },
      },
      {
        title: "成果",
        paragraphs: ["用手转动圆盘，屏幕上实时出现火焰般流动的画面。"],
        image: {
          src: `${BASE}/outcome.webp`,
          alt: "一个人用手转动圆盘，屏幕上出现发光、旋转的流动",
          caption: "装置使用中。",
        },
      },
    ],
  },
  {
    id: "reflection",
    label: "反思",
    items: [
      {
        title: "学到了什么",
        paragraphs: [
          "实体输入充满噪声。只有约束了动作、测量一个稳定的量之后，设计才成立——画面只回应人，不回应别的。",
        ],
      },
      {
        title: "下一步",
        list: ["加入跟随动作变化的声音。", "调整颜色深浅，加强视觉反馈。"],
      },
    ],
  },
];
