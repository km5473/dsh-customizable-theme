// Guidance and reply parsing for the "AI palette" dialog. This file is
// concatenated into the client bundle after palette.js, so it can read
// PALETTE_KEYS / normalizeColor directly.

/** Compact prompt prefilled into the DSH chat box. Kept short on purpose:
 * every generation pays for this text, so the role map is compressed. */
export const AI_PLUGIN_PROMPT = [
  '你是主题配色设计师。看附件里的角色立绘，先判断第一印象色（角色最醒目的两三个颜色之一，不一定是面积最大的颜色），再按它生成 DSH 主题的浅色/深色两套配色。',
  '只输出一个 JSON，不要解释，不要 Markdown 代码围栏。形状：',
  '{"light":{"base":"#rrggbb", ... 19 个 token},"dark":{...}}',
  '19 个 token 必须齐全，值一律小写 #rrggbb：',
  'base surface sidebar raised elevated text secondary tertiary muted accent accentHover accentSoft onAccent border hover code support1 support2 support3',
  '用途不能串：base=页面底/文字对比基准；surface=卡片；sidebar=侧栏；raised=抬升块；elevated=菜单/弹窗最高层（浅色最亮）；text/secondary/tertiary/muted=正文→弱提示（muted 仍要 3:1）；accent=主按钮/选中/链接；accentHover=悬停；accentSoft=标签/选中行浅底（不是按钮）；onAccent=accent 上的字；border=分隔线；hover=行悬停底；code=代码块背景（浅色近白、深色深于 base，别填反）；support1..3=饰物点/标签/小图标（不是正文）。',
  '硬要求：accent 对 base ≥3，onAccent 对 accent ≥4.5，text 对 base ≥4.5，muted 对 base ≥3；support 与 accent 色相差 ≥45°、三个彼此 ≥25°（辅助色是点缀，不必和页面底比对比度）；浅色 base 近白，深色 base 是有色相的夜；浅色 surface→elevated 递增；暖色保持柔和，冷色可以高饱和。'
].join('\n');

/** Longer prompt for other assistants (Doubao, Qwen, ...). Downloaded as a
 * Markdown file, so it can afford the full method and contract. */
export const AI_EXTERNAL_PROMPT = [
  '# 角色立绘 → DSH 主题配色',
  '',
  '请先看我上传的角色立绘，再输出一套 DSH 主题的浅色/深色配色。不要问问题，直接给结果。',
  '',
  '## 取色方法',
  '1. 先判断第一印象色：角色最醒目的两三个颜色之一，通常不是画面里面积最大的颜色。它就是主题色 accent。',
  '2. 由 accent 派生中性色：浅色 base 提到近白，深色 base 压成带色相的夜；text 是同色相压到最深。',
  '3. accent 要压到白字（onAccent）能过 4.5:1，不要靠调灰字。暖色保持柔和，冷色可以高饱和。',
  '4. support1..3 取饰物色：缎带、金属扣、宝石、发饰、武器光效。三个不同色系，与 accent 相差 ≥45°，彼此 ≥25°。',
  '',
  '## 输出',
  '只输出一个 JSON，不要解释，不要 Markdown 代码围栏。形状：',
  '{"light":{"base":"#rrggbb", ...19 个 token},"dark":{...}}',
  '19 个 token 必须齐全，值一律小写 #rrggbb：',
  'base surface sidebar raised elevated text secondary tertiary muted accent accentHover accentSoft onAccent border hover code support1 support2 support3',
  '',
  '## 每个 token 画什么（不能串）',
  'base=页面底/文字对比基准；surface=卡片；sidebar=侧栏；raised=抬升块；elevated=菜单/弹窗最高层（浅色最亮，不能比 surface 暗）；text/secondary/tertiary/muted=正文→弱提示（muted 仍要 3:1）；accent=主按钮/选中/链接；accentHover=悬停；accentSoft=标签/选中行浅底（不是按钮主色）；onAccent=accent 上的字；border=分隔线；hover=行悬停底；code=代码块背景（浅色近白、深色深于 base，不能填反）；support1..3=饰物点/标签/小图标（不是正文）。',
  '',
  '## 硬要求',
  '- accent 对 base ≥3，onAccent 对 accent ≥4.5，text 对 base ≥4.5，muted 对 base ≥3。',
  '- support 与 accent 色相差 ≥45°，三个 support 彼此 ≥25°。',
  '- 浅色 base 近白，深色 base 是有色相的夜；浅色 surface→elevated 要递增，不能越抬越暗。',
  '- 暖色保持柔和；冷色可以高饱和。',
  '',
  '完成后只贴 JSON，方便我直接导入。'
].join('\n');

/** Brand mode, compact: no artwork needed — the user names a real livery in a
 * dedicated field, and the dialog puts it on the prompt's first line
 * (`实体：…`). Same 19-token contract, but it talks about paint, crests and
 * stripes instead of ribbons and hair. */
export const AI_BRAND_PLUGIN_PROMPT = [
  '第一行是我的实体名。按它官方涂装的主色生成 DSH 主题的浅色/深色两套 19 项配色。',
  '生成前必须联网搜索：先查该实体的官方涂装与官方色值（官网、官方社媒、赛季/发布会涂装图、维基百科），以查到的官方色为准；只有确实查不到时才按印象取色，不得编造具体色号。',
  '只输出一个 JSON，不要解释，不要 Markdown 代码围栏：',
  '{"light":{"base":"#rrggbb", ...19 项},"dark":{...}}',
  '19 项缺一不可，一律小写 #rrggbb：',
  'base surface sidebar raised elevated text secondary tertiary muted accent accentHover accentSoft onAccent border hover code support1 support2 support3',
  '主色 accent 只能是这个实体最洗眼的身份色：车身主色 / 球衣主色 / 尾翼或彩绘主色 / 队标主色 / 车体色带。别把赛道灰、草皮绿、天空、铁轨当主色。',
  '三个饰物色 support1..3 取点缀：号码牌、赞助商、徽章金、腰线、车头带、车体白。',
  '分工：base=页面底（文字对比基准）；surface=卡片；sidebar=侧栏；raised=抬升块；elevated=最上层弹窗（浅色最亮）；text/secondary/tertiary/muted=正文到最弱提示（muted 也要 3:1）；accent=主按钮 / 选中 / 链接；accentHover=悬停；accentSoft=标签与选中行浅底；onAccent=主色上的字；border=分隔线；hover=行悬停；code=代码块（浅色近白、深色比 base 深，别填反）；support=点缀小图标，不当正文。',
  '验收线：accent/base ≥3，onAccent/accent ≥4.5，text/base ≥4.5，muted/base ≥3；support 与 accent 色相差 ≥45°、彼此 ≥25°（辅助色是点缀，不必和页面底比对比度）；浅色 base 近白，深色 base 是带色相的夜；浅色 surface→elevated 递增；暖色克制，冷色可以浓。'
].join('\n');

/** Brand mode, long form: for Doubao / Qwen and anything else that gets a file. */
export const AI_BRAND_EXTERNAL_PROMPT = [
  '# 真实实体 / 涂装 → DSH 主题配色',
  '',
  '这次没有图片。我给一个真实存在的实体（F1 车队、足球俱乐部、航空公司彩绘、电竞战队、列车涂装），',
  '你按它的官方涂装出 DSH 主题的浅色/深色两套配色。不用反问，直接给结果。',
  '',
  '## 先联网核对（重要）',
  '生成前先联网搜索这个实体的官方涂装与官方色值：官网 / 官方社媒 / 当季涂装海报 / 维基百科条目都算依据。',
  '以查到的官方色为准，不要凭印象编具体色号；确实查不到官方色值时，再按公认的球队色 / 品牌色取近似色。',
  '如果我的补充要求里写了赛季、站点、主客场或版本，按那一条去查，不要用别的版本凑。',
  '',
  '## 三步取色',
  '1. 定身份色：这个实体最洗眼的颜色——车身主色、球衣主色、尾翼/彩绘图案主色、队标主色、车体色带。',
  '   不是画面平均色，也别拿赛道灰、草皮绿、天空、铁轨当主题色。它就是 accent。',
  '2. 由它派生中性色：浅色 base 提到近白，深色 base 压成带色相的夜；text 用同色相压到最深。',
  '3. 点缀色 support1..3：号码牌、赞助商、徽章金、腰线、车头带、车体白——三个不同色系，与 accent 差 ≥45°，彼此 ≥25°。',
  '',
  '## 输出',
  '只输出一个 JSON，不要解释，不要 Markdown 代码围栏：',
  '{"light":{"base":"#rrggbb", ...19 项},"dark":{...}}',
  '19 项缺一不可，一律小写 #rrggbb：',
  'base surface sidebar raised elevated text secondary tertiary muted accent accentHover accentSoft onAccent border hover code support1 support2 support3',
  '',
  '## 角色分工（不能串）',
  'base=页面底、文字对比基准；surface=卡片；sidebar=侧栏；raised=抬升块；elevated=最上层弹窗（浅色必须比 surface 亮）；text/secondary/tertiary/muted=正文到最弱提示（muted 也要 3:1）；accent=主按钮/选中/链接；accentHover=悬停；accentSoft=标签与选中行浅底（不是按钮主色）；onAccent=主色上的字；border=分隔线；hover=行悬停；code=代码块（浅色近白、深色比 base 深，不能反）；support1..3=点缀小图标，不当正文。',
  '',
  '## 验收线',
  '- accent/base ≥3，onAccent/accent ≥4.5，text/base ≥4.5，muted/base ≥3。',
  '- support 与 accent 色相差 ≥45°、彼此 ≥25°。',
  '- 浅色 base 近白；深色 base 是带色相的夜；浅色 surface→elevated 递增。',
  '- 暖色克制；冷色可以浓。',
  '',
  '完成后只贴 JSON，方便我直接导入。'
].join('\n');

/** Find balanced top-level JSON objects in arbitrary model prose. */
function balancedObjects(text) {
  const found = [];
  for (let start = 0; start < text.length; start++) {
    if (text[start] !== '{') continue;
    let depth = 0;
    let quoted = false;
    let escaped = false;
    for (let index = start; index < text.length; index++) {
      const character = text[index];
      if (quoted) {
        if (escaped) escaped = false;
        else if (character === '\\') escaped = true;
        else if (character === '"') quoted = false;
        continue;
      }
      if (character === '"') quoted = true;
      else if (character === '{') depth++;
      else if (character === '}') {
        depth--;
        if (depth === 0) {
          found.push(text.slice(start, index + 1));
          start = index;
          break;
        }
      }
    }
  }
  return found;
}

/** Parse one AI reply into a complete light/dark palette. Accepts a bare
 * `{light,dark}`, a `{palette:{light,dark}}` envelope, code fences and prose.
 * @param text - the assistant's reply.
 * @returns `{ok:true,palette}` or `{ok:false,reason,missing?}`.
 */
export function parsePaletteReply(text) {
  if (typeof text !== 'string' || text.trim() === '') return { ok:false, reason:'empty' };
  const sources = [];
  for (const match of text.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) sources.push(match[1]);
  sources.push(text);
  const candidates = [];
  for (const source of sources) {
    candidates.push(...balancedObjects(source));
    const first = source.indexOf('{');
    const last = source.lastIndexOf('}');
    if (first >= 0 && last > first) candidates.push(source.slice(first, last + 1));
  }
  for (const candidate of candidates) {
    let parsed;
    try { parsed = JSON.parse(candidate); } catch { continue; }
    const raw = parsed && typeof parsed === 'object' && parsed.palette && typeof parsed.palette === 'object' ? parsed.palette : parsed;
    if (!raw || typeof raw !== 'object' || (!raw.light && !raw.dark)) continue;
    const palette = { light:{}, dark:{} };
    const missing = [];
    for (const mode of ['light', 'dark']) {
      const source = raw[mode];
      if (!source || typeof source !== 'object') { missing.push(mode); continue; }
      for (const key of PALETTE_KEYS) {
        const value = normalizeColor(source[key]);
        if (value) palette[mode][key] = value;
        else missing.push(mode + '.' + key);
      }
    }
    if (missing.length === 0) return { ok:true, palette };
    return { ok:false, reason:'missing', missing };
  }
  return { ok:false, reason:'nojson' };
}
