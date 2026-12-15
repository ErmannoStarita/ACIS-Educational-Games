const DICT = {
  zh: {
    "ui.import": "导入模型",
    "ui.stats": "性能",
    "ui.hintMove": "WASD 移动",
    "ui.hintLook": "鼠标环顾",
    "ui.hintRun": "Shift 奔跑",
    "ui.hintInteract": "E 互动",
    "ui.start": "进入竹林",
    "ui.startTip": "点击进入 · 鼠标环顾 · WASD 移动 · E 互动",
    "ui.startNote": "提示：模型库尚未导入时，动物使用内置低模占位；导入 GLB 后自动替换。",
    "ui.paused": "已暂停",
    "ui.clickResume": "点击继续漫步",
    "ui.helpTitle": "操作指南",
    "ui.helpMove": "移动 / Move",
    "ui.helpRun": "奔跑 / Sprint",
    "ui.helpLook": "环顾 / Look",
    "ui.helpInteract": "与场景中的一切互动 / Interact",
    "ui.helpLang": "切换语言 / Language",
    "ui.helpQuality": "切换画质 / Quality",
    "ui.helpStats": "性能面板 / Stats",
    "ui.helpReset": "回到起点 / Reset",
    "ui.helpPause": "暂停 / Pause",
    "ui.helpPerf": "性能策略：竹林实例化、房屋合并网格、近场阴影、GTAO 与自适应分辨率。",
    "ui.importTitle": "导入 Sketchfab 模型",
    "ui.importDesc": "在 Sketchfab 下载 GLB 后拖入页面，或点击下方按钮选择文件。未导入时使用内置低模占位。",
    "ui.importNote": "把 .glb 直接拖到窗口任意位置即可。文件名含 panda / monkey / bamboo 会自动归类；也可在弹窗内逐个指定。",
    "ui.panda": "熊猫",
    "ui.monkey": "猴子",
    "ui.bamboo": "竹子",
    "ui.choose": "选择文件",
    "ui.clear": "重置",
    "ui.dropHere": "松开以导入 .glb",
    "ui.statsFps": "帧率",
    "ui.statsTri": "三角面",
    "ui.statsCalls": "绘制调用",
    "ui.statsMem": "几何 / 贴图",
    "ui.qualityLow": "低",
    "ui.qualityMedium": "中",
    "ui.qualityHigh": "高",
    "ui.loading": "加载中…",
    "ui.preparing": "正在准备竹林…",
    "ui.inventory": "竹笋",
    "ui.toastLoaded": "已导入：{name}",
    "ui.toastReset": "已恢复内置模型：{name}",
    "ui.toastBad": "无法读取该文件，请确认是 .glb 格式",
    "ui.toastZip": "这是压缩包，请先解压出 .glb 再拖入",
    "ui.toastHighPoly": "面数较高（约 {n}k 三角面），已限制摆放数量以保持流畅",
    "ui.toastQuality": "画质：{q}",
    "ui.toastAutoQuality": "帧率偏低，已自动降为「{q}」",

    "name.panda": "大熊猫",
    "name.monkey": "猕猴",

    "int.doorOpen": "打开木门",
    "int.doorClose": "关上木门",
    "int.lanternOn": "点亮灯笼",
    "int.lanternOff": "熄灭灯笼",
    "int.sit": "坐下",
    "int.stand": "起身",
    "int.read": "阅读",
    "int.openChest": "打开木箱",
    "int.closeChest": "关上木箱",
    "int.feedKoi": "喂锦鲤",
    "int.collect": "采摘竹笋",
    "int.drawWater": "打一桶井水",
    "int.feedPanda": "喂大熊猫",
    "int.petPanda": "摸摸大熊猫",
    "int.playMonkey": "和猴子玩耍",

    "line.door.open": "木门吱呀一声滑开了，屋里的暖光透出来。",
    "line.door.close": "木门轻轻合上，只剩竹叶的沙沙声。",
    "line.lantern.on": "灯笼亮起，暖黄的光晕在木格上摇晃。",
    "line.lantern.off": "灯火熄灭，夜色立刻围拢过来。",
    "line.sit": "你坐下来，听见风穿过屋檐与竹梢。",
    "line.scroll": "卷轴上写着：「竹影扫阶尘不动，月穿潭底水无痕。」",
    "line.chest.open": "箱子里是一叠旧信，和一枚压干的竹叶书签。",
    "line.chest.close": "你合上木箱，把旧时光留在里面。",
    "line.koi": "锦鲤聚到岸边，水面荡开一圈圈涟漪。",
    "line.shoot": "你采下一根嫩竹笋，收进背篓。",
    "line.well": "木桶沉下去，提上来一桶清凉的井水。",
    "line.sign": "木牌上刻着：「竹深不知处，且向此间行。」",
    "line.panda.1": "它抱着一截嫩竹，慢悠悠地啃着。",
    "line.panda.2": "熊猫打了个滚，把竹子抱得更紧了。",
    "line.panda.3": "嘎嘣——竹子断了，它满足地眯起眼睛。",
    "line.panda.feed": "它接过竹笋，先闻了闻，然后咔嚓咬下一口。",
    "line.monkey.1": "猴子从竹枝上探出头，好奇地打量你。",
    "line.monkey.2": "它翻了个跟头，尾巴勾住竹子荡了荡。",
    "line.monkey.3": "猴子叫了两声，像是在催你跟上。",
    "line.monkey.follow": "猴子跳下竹枝，跟在你身后。",
    "line.monkey.bye": "猴子窜回竹林深处，只留下一阵晃动。",
    "who.panda": "大熊猫 · Giant Panda",
    "who.monkey": "猕猴 · Macaque",
    "sys.ready": "竹影秘境已就绪",
  },
  en: {
    "ui.import": "Import",
    "ui.stats": "Stats",
    "ui.hintMove": "WASD to move",
    "ui.hintLook": "Mouse to look",
    "ui.hintRun": "Shift to sprint",
    "ui.hintInteract": "E to interact",
    "ui.start": "Enter the Grove",
    "ui.startTip": "Click to enter · Mouse to look · WASD to move · E to interact",
    "ui.startNote": "Built-in low-poly animals are used until you import the Sketchfab GLBs.",
    "ui.paused": "Paused",
    "ui.clickResume": "Click to keep walking",
    "ui.helpTitle": "Controls",
    "ui.helpMove": "Move / 移动",
    "ui.helpRun": "Sprint / 奔跑",
    "ui.helpLook": "Look / 环顾",
    "ui.helpInteract": "Interact with everything / 互动",
    "ui.helpLang": "Language / 语言",
    "ui.helpQuality": "Quality / 画质",
    "ui.helpStats": "Stats panel / 性能",
    "ui.helpReset": "Reset position / 回到起点",
    "ui.helpPause": "Pause / 暂停",
    "ui.helpPerf": "Performance: instanced bamboo, merged house meshes, near-field shadows, GTAO, adaptive resolution.",
    "ui.importTitle": "Import Sketchfab Models",
    "ui.importDesc": "Download a GLB from Sketchfab and drop it here, or pick a file below. Built-in stand-ins are used until then.",
    "ui.importNote": "Drop any .glb onto the window. Filenames containing panda / monkey / bamboo are auto-assigned, or choose a slot here.",
    "ui.panda": "Panda",
    "ui.monkey": "Monkey",
    "ui.bamboo": "Bamboo",
    "ui.choose": "Choose",
    "ui.clear": "Reset",
    "ui.dropHere": "Drop to import .glb",
    "ui.statsFps": "FPS",
    "ui.statsTri": "Triangles",
    "ui.statsCalls": "Draw calls",
    "ui.statsMem": "Geo / Tex",
    "ui.qualityLow": "Low",
    "ui.qualityMedium": "Med",
    "ui.qualityHigh": "High",
    "ui.loading": "Loading…",
    "ui.preparing": "Preparing the grove…",
    "ui.inventory": "Bamboo shoots",
    "ui.toastLoaded": "Imported: {name}",
    "ui.toastReset": "Restored built-in model: {name}",
    "ui.toastBad": "Could not read the file. Make sure it is a .glb.",
    "ui.toastZip": "That is an archive — extract the .glb first, then drop it.",
    "ui.toastHighPoly": "High poly count ({n}k triangles). Placement limited to keep it smooth.",
    "ui.toastQuality": "Quality: {q}",
    "ui.toastAutoQuality": "Low FPS — switched to \"{q}\"",

    "name.panda": "Giant Panda",
    "name.monkey": "Macaque",

    "int.doorOpen": "Open the door",
    "int.doorClose": "Close the door",
    "int.lanternOn": "Light the lantern",
    "int.lanternOff": "Put out the lantern",
    "int.sit": "Sit down",
    "int.stand": "Stand up",
    "int.read": "Read",
    "int.openChest": "Open the chest",
    "int.closeChest": "Close the chest",
    "int.feedKoi": "Feed the koi",
    "int.collect": "Pick the bamboo shoot",
    "int.drawWater": "Draw well water",
    "int.feedPanda": "Feed the panda",
    "int.petPanda": "Pet the panda",
    "int.playMonkey": "Play with the monkey",

    "line.door.open": "The wooden door slides open with a soft creak, warm light spilling out.",
    "line.door.close": "The door closes gently. Only the bamboo keeps whispering.",
    "line.lantern.on": "The lantern glows, its halo swaying across the wooden lattice.",
    "line.lantern.off": "The light dies, and the night leans closer.",
    "line.sit": "You sit down and listen to the wind moving through eaves and bamboo.",
    "line.scroll": "The scroll reads: \"Bamboo shadows sweep the steps, yet no dust stirs.\"",
    "line.chest.open": "Inside: a bundle of old letters and a pressed bamboo leaf.",
    "line.chest.close": "You close the chest and leave the old days inside.",
    "line.koi": "The koi gather at the bank, rings spreading across the water.",
    "line.shoot": "You pick a tender bamboo shoot and tuck it away.",
    "line.well": "The bucket sinks, then comes up full of cool well water.",
    "line.sign": "The wooden sign reads: \"Deep in the bamboo, walk on — this is the way.\"",
    "line.panda.1": "It hugs a tender shoot and munches, unhurried.",
    "line.panda.2": "The panda rolls over, clutching its bamboo tighter.",
    "line.panda.3": "Crunch — the shoot snaps. It squints, content.",
    "line.panda.feed": "It takes the shoot, sniffs, then bites down with a crunch.",
    "line.monkey.1": "The monkey peeks down from a bamboo branch, curious.",
    "line.monkey.2": "It does a flip and swings by its tail.",
    "line.monkey.3": "It chirps twice, as if urging you to follow.",
    "line.monkey.follow": "The monkey drops down and follows at your heels.",
    "line.monkey.bye": "It darts back into the grove, leaving the stalks swaying.",
    "who.panda": "Giant Panda · 大熊猫",
    "who.monkey": "Macaque · 猕猴",
    "sys.ready": "Bamboo Hollow is ready",
  },
};

const STORAGE_KEY = "bamboo-hollow-lang";
let lang = "zh";

export function detectLang() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "zh" || saved === "en") return saved;
  const nav = (navigator.language || "").toLowerCase();
  return nav.startsWith("zh") ? "zh" : "en";
}

export function setLang(next) {
  lang = next === "en" ? "en" : "zh";
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const val = DICT[lang][key];
    if (val != null) el.textContent = val;
  });
  return lang;
}

export function getLang() { return lang; }

export function t(key, vars) {
  let str = DICT[lang][key] ?? DICT.zh[key] ?? key;
  if (vars) {
    for (const k of Object.keys(vars)) str = str.replaceAll(`{${k}}`, vars[k]);
  }
  return str;
}

export function otherLang() { return lang === "zh" ? "en" : "zh"; }
