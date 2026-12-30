/**
 * Color Analysis native case-study body (EN + ZH).
 * Internship at fAIshion (AI fashion / stylist app, chat-first).
 * Paused after a strategy change; the consumer app is unreleased, so the
 * page carries screenshots only — no deploy links.
 *
 * Header facts + summary live on the project (caseStudies.js), in the
 * fixed header slot before chapter 01.
 *
 * Media in /public/work/color-analysis/:
 *   cover.jpg      — card + hero
 *   screens/*.jpg  — individual app screens, captured from the local build
 *                    with the AI-generated sample face (no real person).
 *                    The browser blocked the camera, so drape screens show
 *                    the photo fallback; on a phone the face is the live
 *                    front camera.
 */

const S = "/work/color-analysis/screens/";
// focus = [x, y, w, h] in % of the screen, plus the card corner radius in
// screen pixels (600-wide): the card is lifted exactly along its own edge.
const scr = (file, caption, focus) => ({ src: `${S}${file}.jpg`, caption, alt: caption, ...(focus ? { focus } : {}) });

export const COLOR_ANALYSIS_FACTS = [
  { label: "Role", lines: ["Product Designer (Intern)", "Designed and built it, 0 → 1"] },
  {
    label: "Worked with",
    lines: ["1 product manager", "1 engineer (AI APIs)", "1 color analysis expert"],
  },
  { label: "Timeline", lines: ["Aug – Sep 2026"] },
  { label: "Status", lines: ["Building the MVP", "Paused after a strategy change"] },
];

export const COLOR_ANALYSIS_FACTS_ZH = [
  { label: "角色", lines: ["产品设计师（实习）", "设计并亲手搭建，0 → 1"] },
  { label: "合作", lines: ["1 位产品经理", "1 位工程师（AI 接口）", "1 位色彩测试专家"] },
  { label: "时间", lines: ["2026 年 8 – 9 月"] },
  { label: "状态", lines: ["MVP 搭建中", "因公司战略调整暂停"] },
];

export const COLOR_ANALYSIS_SUMMARY = [
  "During the internship I led the design of an in-app color analysis for an AI fashion stylist. It finds which of the 12 season types a person is. Users get the clothes, makeup, and hair colors that suit them; for the product, the result gives the AI stylist and its recommendation feed a clearer picture of each user.",
  "The core of the project was turning an expert's hour-long, in-person judgment into a few minutes on a phone that people can complete alone and still trust. Deciding which judgments the model makes and which the user confirms with their own eyes was one key part of that. I built every version in code, so each change was tested in a working flow.",
];

export const COLOR_ANALYSIS_SUMMARY_ZH = [
  "实习期间我主导设计了 AI 时尚造型师应用里的色彩测试，找出用户属于 12 季型中的哪一型。用户通过测试得到真正适合自己的衣服、妆容和发色；从产品角度，测试结果让 AI 造型师和推荐流更了解每一位用户。",
  "这个项目的核心，是把专家在线下花一小时做的判断，变成用户在手机上几分钟内自己就能完成、也信得过的流程。其中关键的一环，是决定哪些判断交给模型、哪些由用户亲眼确认。每一版我都用代码搭出来，在可运行的流程里测试和调整。",
];

export const COLOR_ANALYSIS_DETAIL_CHAPTERS = [
  { id: "challenge", label: "Problem", labelZh: "问题", sections: ["challenge"] },
  {
    id: "shift",
    label: "AI vs. user: before and after",
    labelZh: "AI 与用户的分工：之前与之后",
    lead: "My first framework gave most judgments to the model. Testing and building version after version changed the split.",
    leadZh: "最初的框架把大部分判断交给了模型。经过测试和一版版搭建，分工发生了变化。",
    sections: ["ai-role"],
  },
  {
    id: "photo",
    label: "Photo: three shots become one",
    labelZh: "照片：三张变一张",
    lead: "One clear front photo is enough, so the work moved to helping people take that one well.",
    leadZh: "一张清晰的正脸就够了，所以重点变成帮用户拍好这一张。",
    sections: ["guidance"],
  },
  {
    id: "features",
    label: "Natural features: suggested, then confirmed",
    labelZh: "原生特征：从全部预填，到逐项确认",
    lead: "The model misread some features, so it suggests and the user confirms.",
    leadZh: "模型会读错一些特征，所以它只给建议，由用户逐项确认。",
    sections: ["details"],
  },
  {
    id: "direction",
    label: "Season: from a guess to narrowing down",
    labelZh: "季型：从 AI 先猜，到每一步缩小",
    lead: "A season guessed up front gave people nothing to check, so every choice now narrows the seasons in view.",
    leadZh: "AI 先猜的季型，用户无从核对；改成每一次选择都在眼前缩小季型。",
    sections: ["attributes", "tree", "seasons"],
  },
  {
    id: "drapes-ch",
    label: "Drapes: the user decides",
    labelZh: "色布：从 AI 核对，到用户决定",
    lead: "A hint can help, but every pair is the user's call.",
    leadZh: "提示可以帮忙，但每一组都由用户自己决定。",
    sections: ["drapes", "drape-final"],
  },
  {
    id: "chat",
    label: "Interface layers and interaction details",
    labelZh: "界面层级与交互细节",
    lead: "The test lives inside a chat with the AI stylist, so the interface is split into layers, with a few details that keep people oriented.",
    leadZh: "测试放在和 AI 造型师的对话里，所以界面分成几层，再加上几处交互细节，让用户始终知道自己在哪。",
    sections: ["flow"],
  },
  {
    id: "result",
    label: "A result people can use",
    labelZh: "用得上的结果",
    sections: ["report"],
  },
  { id: "process", label: "Role & reflection", labelZh: "角色与反思", sections: ["role", "reflection", "next"] },
];

export const COLOR_ANALYSIS_DETAIL_SECTIONS = [
  {
    id: "challenge",
    label: "From expert to phone",
    lead: "What changes when an in-person expert session moves onto a phone.",
    paragraphs: [
      "In person, color analysis takes a long time. An expert holds drape after drape under your face and judges four attributes by eye: temperature (warm or cool), value (light or deep), saturation, and clarity (clear or muted). The combination of the four decides the season.",
      "Digitizing it meant solving three things:",
    ],
    list: [
      "No expert in the room. The app has to tell people how to take a usable photo, and what to look at when they compare colors.",
      "Too many drapes. An expert tries dozens; a phone flow needs to get there with far fewer comparisons.",
      "A chat-first product. The app is built around conversations with an AI stylist, so the test has to live inside that chat.",
    ],
    closingQuote:
      "How might we digitize an expert color analysis so it stays credible, takes minutes, and breaks the result down into something people understand and can act on?",
  },
  {
    id: "ai-role",
    label: "From the FigJam board to the final flow",
    lead: "Why not just return a season from one selfie.",
    paragraphs: [
      "Many color analysis apps take one selfie and return a season directly. I decided against that for two reasons. Accuracy: lighting, white balance, camera processing, and makeup all shift how the model reads temperature or clarity — a direct answer hides that uncertainty. Trust: a season with no visible path to it is hard to believe or dress by.",
      "Switch between my first FigJam board and the final version to see exactly what moved. Why each part changed is covered in the sections that follow.",
    ],
    interactive: "ca-line",
  },
  {
    id: "flow",
    label: "Chat vs. task",
    lead: "Separating the conversation from the task.",
    paragraphs: [
      "The interface has three layers: the conversation, task cards inside it, and full-screen tasks that open from a card and hand back to the chat.",
    ],
    interactive: "ca-layer-map",
    screens: [
      scr("01-entry", "Entry on the profile", [4.0, 69.26, 92.17, 16.95, 18]),
      scr("02-chat-start", "The AI stylist explains what you get"),
      scr("03-photo-card", "Each step arrives as a task card", [4.0, 13.87, 92.0, 67.64, 18]),
      scr("15-hub", "Progress through the four attributes", [4.0, 46.92, 92.0, 43.22, 16]),
      scr("34-chat-done", "The chat hands off to the report"),
      scr("35-profile-writeback", "The result is saved to the profile", [4.0, 61.25, 92.17, 24.88, 18]),
    ],
    items: [
      {
        title: "Knowing which conversation you're in",
        paragraphs: [
          "Besides chatting, people also browse the feed and outfits in this app, so the input bar shows the session state. Purple means the user is inside a session, here the color analysis; white means the next message starts a new conversation.",
        ],
        interactive: "ca-session",
      },
      {
        title: "Keeping each card in view",
        split: true,
        mediaLeft: true,
        paragraphs: [
          "Throughout the flow, whenever a new task card arrives, the chat moves it up once so it rests just above the input bar. The next step stays in view, so the user never has to scroll to find it.",
          "That matters most on natural features: hair, eye, skin, and density cards are different heights — a dense swatch grid versus a shorter choice — and the same docking still parks each one above the input.",
        ],
        video: {
          src: "/work/color-analysis/chat-docking.mp4?v=6",
          poster: "/work/color-analysis/chat-docking-poster.jpg?v=6",
          ratio: "600 / 1130",
          aspect: "portrait",
          controls: false,
          caption:
            "Recording: the natural features cards, one after another.",
        },
      },
    ],
  },
  {
    id: "guidance",
    label: "Photo guidance",
    lead: "The hardest requirement first, the costliest step last.",
    paragraphs: [
      "The first plan asked for three guided photos, one front and two at 45°, and had the AI process the portrait. Testing showed one clear front photo was enough to read the features, so the final flow takes one, and the effort goes into getting it right.",
      "Light is the hardest requirement: without daylight, the test can't happen at all. Removing makeup and colored contacts costs the most and can't be undone for the day. If someone took off their makeup and then found it was already dark, that effort would be wasted. So the order is light → top → makeup: by the time people pay the biggest cost, they already know the test can run.",
    ],
    screens: [
      scr("04-guide1", "1. Soft window light"),
      scr("05-guide2", "2. A light, neutral top"),
      scr("06-guide3", "3. No makeup or colored contacts"),
      scr("07-camera", "One front photo, framed by an outline"),
      scr("08-review", "Review before using the photo"),
    ],
  },
  {
    id: "details",
    label: "Natural features",
    lead: "Confirming them first narrows the direction.",
    paragraphs: [
      "At first the model pre-filled every feature, including hair thickness and density. In testing with the model we used at the time, its confidence on hair thickness was only about 0.55, while the other features scored above 0.9. Models keep improving, so this split may change later. One shaky read could make people doubt the whole result, so the final version pre-fills only hair color, eye color and skin depth, drops thickness, and leaves density to the user.",
      "Natural hair color, eye color, and skin depth point toward a few likely seasons, so confirming them first cuts drape comparisons.",
      "Each card states the model's read as a suggestion — “I detected Medium Brown” — then asks for the natural, undyed color. People see what the AI guessed and know the answer is theirs.",
    ],
    screens: [
      scr("09-analyzing", "The photo is analyzed in the chat"),
      scr("10-hair", "Hair color, pre-filled from the photo", [4.0, 41.45, 92.0, 48.69, 20]),
      scr("11-eye", "Eye color, pre-filled from the photo", [4.0, 41.45, 92.0, 42.6, 20]),
      scr("12-skin", "Skin depth, pre-filled from the photo", [4.0, 23.42, 92.0, 66.72, 20]),
      scr("13-density", "Hair density, chosen by the user", [4.0, 40.14, 92.0, 37.75, 20]),
      scr("14-details-review", "One card to review and edit", [4.0, 39.83, 92.0, 50.31, 19]),
    ],
  },
  {
    id: "drapes",
    label: "The drape test",
    lead: "From a still image to a live camera.",
    paragraphs: [
      "This step went through the most versions. Each one tried to get closer to sitting in front of a real drape: first a color block beside a cut-out face, then color filling the frame around the photo, then a full screen with a where-to-look guide and swatch buttons. I also tried a generated portrait with the drape color swapped in, and a drape-colored light laid over the photo. All of these were still pictures of a face.",
    ],
    screensLayout: "compare",
    screens: [
      scr("evo-1-cutout", "V1 · A color block beside a cut-out face; tap a swatch"),
      scr("evo-2-fullframe", "V2 · Color fills the frame around the photo"),
      scr("evo-3-guide-buttons", "V3 · Full screen with a guide and swatch buttons"),
      scr("19-drape-r2", "Final · Live camera, full-screen color, swipe to switch"),
    ],
  },
  {
    id: "drape-final",
    label: "The final drape",
    lead: "The drape's light falls on your own face.",
    paragraphs: [
      "The final version uses the live front camera. The face sits in the same outline as the photo step; the rest of the screen fills with the drape color so its light falls on the face the way fabric reflects in a real session. Controls stay light and semi-transparent so they barely tint that light; swipe switches the two colors.",
      "Before each attribute, a short guide shows where to look — under-eye shadows, fine lines, how even the skin looks. Comparing on their own face adds up in layers:",
    ],
    listOrdered: true,
    list: [
      "More involvement: people do the comparing themselves, which makes the flow more fun and keeps them engaged to the end.",
      "More credible: the result comes from a change they saw with their own eyes.",
      "AI as backup: the first plan had the AI check each pick against its own guess and add a third pair when they disagreed. Now, when two drapes are hard to tell apart or a choice drifts from what to look for, an AI hint labeled as a recommendation appears beside it; the user still picks. The prototype has an early version of it.",
    ],
    screens: [
      scr("16-look-guide", "Where to look before comparing", [5.33, 26.04, 89.33, 47.92, 24]),
      scr("17-drape-a", "The drape color fills the screen"),
      scr("18-drape-b-ai", "Swipe to compare; an early AI hint", [4.17, 82.74, 91.67, 7.16, 12]),
    ],
  },
  {
    id: "attributes",
    label: "One attribute at a time",
    lead: "Each attribute ends with its own result.",
    listOrdered: true,
    paragraphs: [
      "The first plan had the AI guess a season up front and pick drape groups to confirm it. The guess was invisible, so people had nothing to check it against. Weighing the technical limits, the clarity of the flow and its accuracy, the final version shows, after each attribute, its result and the seasons still possible. That helps on three levels:",
    ],
    list: [
      "Users: they can see their progress, and how each choice moves them toward a season.",
      "Logic: it matches how the 12-season decision logic works — one attribute at a time, dropping the seasons that no longer fit.",
      "Engineering: each attribute is a self-contained step with its own state, easier to build and test.",
    ],
  },
  {
    id: "tree",
    label: "The decision logic",
    lead: "16 combinations, 12 seasons.",
    paragraphs: [
      "Each attribute has two outcomes, so four attributes make 16 combinations, but there are only 12 seasons; 6 combinations don't exist. I wrote the expert's rules as this decision logic in code:",
    ],
    listOrdered: true,
    list: [
      "Combinations that don't exist end some paths early. After Warm, High value and High saturation, only Bright Spring is left, so the result can come before clarity.",
      "Each identical pair is split by one piece of secondary evidence: Soft and Deep Autumn by how deep the value sits within Low; Light Summer and Pale Winter by the three temperature votes.",
      "Once a season is settled it is locked; later attributes only enrich the report and never overturn it.",
    ],
    interactive: "ca-tree",
  },
  {
    id: "seasons",
    label: "One path in the prototype",
    lead: "The Bright Spring path from the decision logic, as it runs in the prototype.",
    interactive: "ca-flow",
  },
  {
    id: "report",
    label: "The color report",
    lead: "Try the result on your own face.",
    paragraphs: [
      "The report goes from the four attributes to colors, accessories, makeup and hair. At makeup and hair, people can switch shades and see the change; the idea is to show it on their own face, and the prototype previews it on a sample.",
    ],
    screens: [
      scr("29-report-profile", "The four attributes and the details used"),
      scr("30-report-palette", "Recommended colors"),
      scr("31-report-accessories", "Metals and bags for the season"),
      scr("32-report-makeup", "Makeup: switch shades to try"),
      scr("33-report-hair", "Hair: switch colors to try"),
    ],
  },
  {
    id: "role",
    label: "My role",
    paragraphs: [
      "I built every version in code with Cursor and Claude Code, so reviews with the PM and the color expert happened on a running flow.",
    ],
    interactive: "ca-build",
    list: [
      "Set the framework: the overall flow, the order of the attributes, and which steps stay in the chat and which open full screen.",
      "Worked with the color expert on the decision points, the drape colors, and the report.",
      "Aligned with the PM on positioning and on how the result feeds recommendations.",
    ],
  },
  {
    id: "reflection",
    label: "What I took from it",
    listOrdered: true,
    paragraphs: [
      "Three things I would carry into future work:",
    ],
    list: [
      "Turn expert judgment into steps people can complete alone: each step should be something the user understands and can carry out accurately. Order them by requirement and cost: confirm the hardest requirement first, and leave the costliest step for last.",
      "Set the split by testing. What the model can and can’t judge decides its role, and the split can change as results come in.",
      "Use the information hierarchy to divide content by its logic — explanation in the chat, actions in cards, focused steps full screen — so people always know what they are doing and what comes next.",
    ],
  },
  {
    id: "next",
    label: "If the work continued",
    listOrdered: true,
    paragraphs: [
      "Three things would come next:",
    ],
    list: [
      "Test the whole flow with users: whether each step is clear, where people hesitate or get confused, and whether they understand the result.",
      "Test accuracy: run the same people through an in-person session with an expert and through this flow, and compare where the results differ.",
      "Adjust the split as models change: models improve fast, and this split was set for the model at the time. With today's or later models it may need to shift. The core logic — test what the model can judge and leave the rest to the user — stays; the split moves with the model's ability.",
    ],
  },
];

export const COLOR_ANALYSIS_DETAIL_SECTIONS_ZH = [
  {
    id: "challenge",
    label: "从专家到手机",
    lead: "把一次线下专家测试搬到手机上，会变什么。",
    paragraphs: [
      "线下的色彩测试很花时间。专家把一块块色布放到你脸下，凭眼睛判断四个属性：冷暖、明度、彩度和清浊。这四个属性的组合决定季型。",
      "把它数字化，需要解决三件事：",
    ],
    list: [
      "没有专家在旁边。应用要告诉用户怎么拍出能用的照片，比较颜色时该看哪里。",
      "色布太多。专家会试几十块；手机上的流程要用少得多的对比得到结果。",
      "以对话为主的产品。应用围绕和 AI 造型师的对话来设计，测试也要放进这个对话里。",
    ],
    closingQuote: "怎样把专家级的色彩测试数字化，让它可信、几分钟完成，并把结果拆解成用户看得懂、能用上的信息？",
  },
  {
    id: "ai-role",
    label: "从 FigJam 到最终版",
    lead: "为什么不直接从一张自拍给出季型。",
    paragraphs: [
      "很多色彩测试应用是一张自拍直接出季型。我没有采用这种方式，原因有两个。一是准确性：光线、白平衡、相机处理和妆容都会让模型对冷暖、清浊的判断偏移，直接给答案会把不确定藏起来。二是信任：只拿到一个季型、看不到路径，很难相信它、按它去穿。",
      "切换 FigJam 里的第一版和最终版两种视图，可以看到具体哪里变了。每一处为什么这样改，在下面几个部分分别说明。",
    ],
    interactive: "ca-line",
  },
  {
    id: "flow",
    label: "对话与任务",
    lead: "把对话层和任务层分开。",
    paragraphs: [
      "界面分成三层：对话、对话里的任务卡片，以及从卡片打开、完成后回到对话的全屏任务。",
    ],
    interactive: "ca-layer-map",
    screens: [
      scr("01-entry", "从个人主页进入", [4.0, 69.26, 92.17, 16.95, 18]),
      scr("02-chat-start", "AI 造型师说明你能得到什么"),
      scr("03-photo-card", "每一步以任务卡片出现", [4.0, 13.87, 92.0, 67.64, 18]),
      scr("15-hub", "四个属性的进度", [4.0, 46.92, 92.0, 43.22, 16]),
      scr("34-chat-done", "对话把用户交给报告"),
      scr("35-profile-writeback", "结果保存到个人主页", [4.0, 61.25, 92.17, 24.88, 18]),
    ],
    items: [
      {
        title: "知道自己在哪段对话里",
        paragraphs: [
          "用户在这个应用里除了对话，还会浏览瀑布流、看穿搭搭配，所以输入框会显示对话状态：紫色表示正在一个对话里，这里就是色彩测试；白色表示下一条消息会开始新一轮对话。",
        ],
        interactive: "ca-session",
      },
      {
        title: "让每张卡片停在视线里",
        split: true,
        mediaLeft: true,
        paragraphs: [
          "在整个流程中，每当新的任务卡片出现，对话都会把它向上推一次，正好停在输入框上方。下一步始终在视线里，用户不需要滑动去找。",
          "这一点在填写原生特征时最明显：发色、瞳色、肤色、发量每张卡片高度不同——密集色板和更短的选项卡不一样——同一套停靠规则仍能把它们停在输入框上方。",
        ],
        video: {
          src: "/work/color-analysis/chat-docking.mp4?v=6",
          poster: "/work/color-analysis/chat-docking-poster.jpg?v=6",
          ratio: "600 / 1130",
          aspect: "portrait",
          controls: false,
          caption: "录屏：原生特征的几张卡片依次出现。",
        },
      },
    ],
  },
  {
    id: "guidance",
    label: "拍照指引",
    lead: "最硬的要求先确认，代价最高的放最后。",
    paragraphs: [
      "最初的方案要按引导拍三张照片（一张正面、两张 45°），再由 AI 处理人像。测试发现一张清晰的正脸就足够读出特征，所以最终只拍一张，精力放在把这一张拍对。",
      "光线是最硬的要求：没有自然光，测试根本做不了。卸妆和取下美瞳代价最高，做了当天就回不去。如果先卸了妆，才发现已经是晚上，妆就白卸了。所以顺序是光线 → 上衣 → 卸妆：等用户付出最大的代价时，已经确认测试能做。",
    ],
    screens: [
      scr("04-guide1", "1. 柔和的窗边光"),
      scr("05-guide2", "2. 浅色素色上衣"),
      scr("06-guide3", "3. 卸妆，取下美瞳"),
      scr("07-camera", "一张正脸照，用轮廓线辅助构图"),
      scr("08-review", "确认后再使用照片"),
    ],
  },
  {
    id: "details",
    label: "原生特征",
    lead: "先确认它们，缩小方向。",
    paragraphs: [
      "最初由模型预填所有特征，包括头发粗细和发量。用当时的模型测试，它对头发粗细的置信度只有 0.55 左右，而其他几项都在 0.9 以上。模型还在快速进步，之后这里的分工也可能改变。只要有一项不准，用户就可能连整个结果都不信，所以最终版只预填发色、瞳色和肤色深浅，去掉粗细，发量交给用户自己选。",
      "原生发色、瞳色和肤色深浅能指向几个更可能的季型，先确认它们，色布对比就会更少。",
      "每张卡片先把模型的判断作为建议说出来（“I detected Medium Brown”），再请用户选择自己天然、未染的颜色。用户能看到 AI 猜了什么，也知道答案由自己决定。",
    ],
    screens: [
      scr("09-analyzing", "在对话里分析照片"),
      scr("10-hair", "发色：根据照片预填", [4.0, 41.45, 92.0, 48.69, 20]),
      scr("11-eye", "瞳色：根据照片预填", [4.0, 41.45, 92.0, 42.6, 20]),
      scr("12-skin", "肤色深浅：根据照片预填", [4.0, 23.42, 92.0, 66.72, 20]),
      scr("13-density", "发量：用户选择", [4.0, 40.14, 92.0, 37.75, 20]),
      scr("14-details-review", "一张卡片核对和修改", [4.0, 39.83, 92.0, 50.31, 19]),
    ],
  },
  {
    id: "drapes",
    label: "色布测试",
    lead: "从静态图片到实时相机。",
    paragraphs: [
      "这一步迭代的版本最多，每一版都想更接近真的坐在色布前：最早是抠出的脸旁边一块颜色，然后让颜色铺满照片周围，再到整屏界面加上观察指引和色块按钮。我也试过根据用户照片生成人像再换成色布色，以及在照片上叠加和色布同色的光。这些看到的都还是一张静态的脸。",
    ],
    screensLayout: "compare",
    screens: [
      scr("evo-1-cutout", "V1 · 抠出的脸旁边一块颜色，点击色块选择"),
      scr("evo-2-fullframe", "V2 · 颜色铺满照片周围"),
      scr("evo-3-guide-buttons", "V3 · 整屏界面，加上指引和色块按钮"),
      scr("19-drape-r2", "最终版 · 实时相机，整屏铺满颜色，左右滑动切换"),
    ],
  },
  {
    id: "drape-final",
    label: "最终的色布",
    lead: "色布的光，落在自己的脸上。",
    paragraphs: [
      "最终版用实时前置相机：脸落在和拍照时一样的轮廓里，其余屏幕铺满色布色，光会照到脸上，就像线下布料把颜色反射到脸上一样。控件保持偏淡、半透明，尽量不染那层光；左右滑切换两种颜色。",
      "每个属性开始前有简短指引——黑眼圈、细纹、肤色是否均匀。让用户在自己脸上对比，好处是一层一层的：",
    ],
    listOrdered: true,
    list: [
      "更有参与感：用户亲手对比，过程更有趣，也更愿意投入到最后。",
      "更可信：结果来自自己亲眼看到的变化。",
      "AI 在旁边接着建议：最初的方案是 AI 拿用户的选择对照它自己的猜测，不一致就加测一组。现在，两块色布拿不准，或者判断偏离了该看的地方时，选择旁会出现标明为建议的 AI 提示，最终仍由用户选择。原型里有它的早期版本。",
    ],
    screens: [
      scr("16-look-guide", "对比前先看哪里", [5.33, 26.04, 89.33, 47.92, 24]),
      scr("17-drape-a", "色布颜色铺满屏幕"),
      scr("18-drape-b-ai", "滑动对比；早期的 AI 建议", [4.17, 82.74, 91.67, 7.16, 12]),
    ],
  },
  {
    id: "attributes",
    label: "一次测一个属性",
    lead: "每个属性测完，都有自己的结果。",
    listOrdered: true,
    paragraphs: [
      "最初的方案让 AI 先猜一个季型，再挑色布组来验证。这个猜测用户看不见，也无从核对。综合考虑技术限制、流程的清晰度和准确度，最终版改成：每个属性测完，流程都会给出结果，并显示还剩哪些季型。这样做有三方面的好处：",
    ],
    list: [
      "对用户：能看到进度，也明白每次选择怎样一步步接近自己的季型。",
      "对判断逻辑：和 12 季型决策逻辑的实际判断方式一致——一次一个属性，排除不再符合的季型。",
      "对工程：每个属性是一个独立的步骤，状态清楚，更容易实现和测试。",
    ],
  },
  {
    id: "tree",
    label: "决策逻辑",
    lead: "16 种组合，12 个季型。",
    paragraphs: [
      "四个属性各有两种结果，组合起来是 16 种，但季型只有 12 个，有 6 种组合不存在。我把专家的判断规则在代码里写成这套决策逻辑，如下图：",
    ],
    listOrdered: true,
    list: [
      "不存在的组合，让一些路径提前结束。比如暖、高明度、高彩度之后只剩亮春，不用等清浊就能给出结果。",
      "完全相同的两对季型，各用一条次要证据区分：柔秋和深秋看明度在「低」里的深浅；浅夏和浅冬看三次冷暖对比的票数。",
      "季型一旦确定就锁定，后面的属性只用来丰富报告，不会推翻结果。",
    ],
    interactive: "ca-tree",
  },
  {
    id: "seasons",
    label: "在原型里走一遍",
    lead: "决策逻辑里亮春这条路径，在原型里是这样走的。",
    interactive: "ca-flow",
  },
  {
    id: "report",
    label: "色彩测试结果",
    lead: "把结果试在自己脸上。",
    paragraphs: [
      "报告从四个属性讲到颜色、配饰、妆容和发色。到妆容和发色这一步，可以切换色号看效果；设想中是直接显示在用户自己脸上，原型里先用示例图预览。",
    ],
    screens: [
      scr("29-report-profile", "四个属性与用到的个人信息"),
      scr("30-report-palette", "推荐的颜色"),
      scr("31-report-accessories", "这个季型的金属与包"),
      scr("32-report-makeup", "妆容：切换色号试试"),
      scr("33-report-hair", "发色：切换颜色试试"),
    ],
  },
  {
    id: "role",
    label: "我的角色",
    paragraphs: [
      "每一版都由我用 Cursor 和 Claude Code 在代码里搭建，所以和产品经理、色彩专家的评审都在可运行的流程上进行。",
    ],
    interactive: "ca-build",
    list: [
      "确定框架：整体流程、属性的顺序，以及哪些步骤留在对话里、哪些打开全屏界面。",
      "和色彩专家一起确定判断点、色布颜色和报告内容。",
      "和产品经理对齐功能定位，以及结果怎样服务推荐。",
    ],
  },
  {
    id: "reflection",
    label: "我的收获",
    listOrdered: true,
    paragraphs: [
      "有三点我会带到之后的工作里：",
    ],
    list: [
      "把专家的判断拆成用户自己能完成的步骤：每一步都要让用户看得懂、能准确地做到。顺序按要求和代价来排：先确认最硬的要求，代价最高的一步放最后。",
      "通过测试确定分工。模型能判断什么、不能判断什么，决定了它的角色；测试结果出来，分工也可以调整。",
      "用好信息的层级，按逻辑划分内容——说明放在对话里，操作放进卡片，需要专注的步骤打开全屏——让用户始终知道自己在做什么、下一步是什么。",
    ],
  },
  {
    id: "next",
    label: "如果继续做",
    listOrdered: true,
    paragraphs: [
      "接下来会做三件事：",
    ],
    list: [
      "测试整体流程：每一步用户是否看得懂，在哪里会犹豫或困惑，能否理解最后的结果。",
      "测试准确性：让同一批人分别做线下专家测试和这个流程，对比结果在哪里不一致。",
      "随模型调整分工：模型进步很快，这套分工基于当时的模型，换成现在或以后的模型，可能还要调整。核心逻辑——用测试决定模型能判断什么、哪些留给用户——不变，分工随模型能力动态调整。",
    ],
  },
];
