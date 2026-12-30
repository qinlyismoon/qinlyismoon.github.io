/**
 * The changelog visitors see behind the version number in the colophon.
 * One entry per release, newest first: version, date, and one point per
 * change a visitor would notice, in plain words. Add the reason when it is
 * known; reasons are the author's own, so never make one up.
 * CHANGELOG.md keeps the full list.
 *
 * After v3.4.6, each entry also has `commits`: the short hash for each
 * point, in the same order as `points` and `pointsZh` (null if none).
 */
export const COMMIT_URL =
  "https://github.com/qinlyismoon/qinlyismoon.github.io/commit/";

export const RELEASE_NOTES = [
  {
    version: "3.4.7",
    date: "2026-12-30",
    points: [
      "In case studies, the chapter you are reading sits on a white tab that joins the text. Darker text alone was hard to spot.",
      "Color Analysis has seven chapters instead of nine. It was too long.",
      "Each point here now links to its change in the code.",
    ],
    pointsZh: [
      "案例目录里，正在读的章节变成一块白色标签，和正文连在一起。原来只靠文字变深，不太明显。",
      "Color Analysis 从 9 章合并成 7 章，原来太长了。",
      "从这一版开始，每条更新后面都能点开看代码改动。",
    ],
    commits: ["6d2035d", "9a703ec", "2c49e1b"],
  },
  {
    version: "3.4.6",
    date: "2026-12-30",
    points: [
      "The site now keeps a changelog. Click the version number at the bottom of a page to open it.",
      "Case studies on phones have an open bottom edge. The rounded corners made it look like the content ended there.",
      "Previous and next project share one button, since they are one continuous action. Close and full screen stay separate.",
      "The arrows for seeing more screens are white. They were grey on grey and easy to miss.",
      "Color Analysis now follows how the split between AI and user changed after testing. Leaf Note shows its first AI build.",
      "The city card uses the sky for day and night, without a sun or moon.",
      "Opening a project on a phone no longer leaves a large gap above it.",
    ],
    pointsZh: [
      "网站有了更新记录，点页面底部的版本号就能打开。",
      "手机上的案例页底边改成打开的。原来的圆角看起来像内容到这里就结束了。",
      "上一个和下一个项目合成一个按钮，因为它们是连续的操作；关闭和全屏仍然各自独立。",
      "横向看更多屏幕的箭头改成白色。原来灰底配灰背景，很容易看不见。",
      "Color Analysis 改为讲 AI 和用户的分工在测试后怎么变化；Leaf Note 加上了最初的 AI 版本。",
      "城市卡片用天空表示白天和夜晚，去掉了太阳和月亮。",
      "在手机上点开项目时，上面不会再空出一大块。",
    ],
  },
  {
    version: "3.4.5",
    date: "2026-12-28",
    points: [
      "Home projects are laid out flat. Scrolling sideways broke the way down the page and hid the third and fourth projects.",
      "Screens meant to be compared now sit side by side.",
      "Color Analysis has the full decision tree for its 12 seasons.",
      "Rows of screens can be moved with the mouse wheel, the arrow keys or the arrows at each side.",
    ],
    pointsZh: [
      "首页作品改成平铺。横着滑会打断往下看的节奏，第三、第四个项目也容易错过。",
      "需要对比的屏幕现在并排放在一起。",
      "Color Analysis 加上了 12 个季型的完整判断树。",
      "一排屏幕可以用鼠标滚轮、方向键或两侧的箭头来移动。",
    ],
  },
  {
    version: "3.4.4",
    date: "2026-12-27",
    points: [
      "Chapters in case studies have more space and larger titles. It was hard to tell where one ended and the next began.",
      "Phoebe’s Desk joins Playground, and closing it brings you back to where you were.",
      "Emotion Garden shows how a feeling is read in layers: a line, beads, color, then time.",
      "Teaching copy is clearer.",
    ],
    pointsZh: [
      "案例的章节之间留白更多，标题也更大。原来分不出读到了哪一部分。",
      "Phoebe’s Desk 放进了 Playground，关掉后会回到原来的位置。",
      "Emotion Garden 展示了一种感受怎样一层层读出来：线、珠子、颜色、时间。",
      "教学页的文字更清楚。",
    ],
  },
  {
    version: "3.4.3",
    date: "2026-12-25",
    points: [
      "You can arrange your own flowers for the vase on the desk.",
      "The Money Map case study is rewritten around three things people need to see: the goal, the money and the progress.",
      "Each case study can carry a color from its own product.",
    ],
    pointsZh: [
      "可以自己给书桌上的花瓶插花了。",
      "Money Map 案例重写，围绕三件需要看清的事：目标、钱和进度。",
      "每个案例可以带上自己产品的主题色。",
    ],
  },
  {
    version: "3.4.2",
    date: "2026-12-23",
    points: [
      "Two tiles on Home became one city card. I wanted to try combining them, and to design how it moves between Chongqing and Columbus.",
      "New case study: Sensor Prototypes.",
      "Emotion Garden lets you try the early and refined versions of its interactions.",
      "Projects keeps one view, the shelves. They work on every screen size.",
    ],
    pointsZh: [
      "首页的两个方块合成了一张城市卡片。我想试试把它们合在一起，也设计了重庆和哥伦布之间切换的动效。",
      "新案例：Sensor Prototypes。",
      "Emotion Garden 可以亲手比较交互的早期版本和改进后的版本。",
      "作品页只保留书架一种看法，它在各种屏幕上都好用。",
    ],
  },
  {
    version: "3.4.1",
    date: "2026-12-21",
    points: [
      "The dock tucks away as you scroll down and returns when you scroll up.",
      "The vase on the desk has a choice of bouquets.",
    ],
    pointsZh: ["往下滑时底部的导航会收起来，往上滑再出现。", "书桌上的花瓶可以换不同的花束。"],
  },
  {
    version: "3.4.0",
    date: "2026-12-19",
    points: [
      "Color Analysis is reframed around where judgment sits between the model and the user.",
      "Emotion Garden is rewritten to be clearer.",
    ],
    pointsZh: ["Color Analysis 改为围绕一个问题：判断该交给模型，还是留给用户。", "Emotion Garden 重写得更清楚。"],
  },
  {
    version: "3.3.1",
    date: "2026-12-14",
    points: [
      "The desk became a 3D room, rebuilt in three.js to give it a style of its own and more to play with.",
      "You can move the furniture, and pull the light cord to switch the theme.",
    ],
    pointsZh: [
      "书桌变成了 3D 房间。我用 three.js 重做，让它更有风格，也多一些互动。",
      "家具可以挪，拉一下灯绳就能切换深浅色。",
    ],
  },
];
