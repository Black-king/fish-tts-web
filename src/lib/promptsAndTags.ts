export type TagCategory = 'sound' | 'emotion' | 'pause' | 'scoped';

export interface EmotionTagItem {
  id: string;
  label: string;
  token: string;
  kind: 'prefix' | 'wrap';
  category: TagCategory;
  pinned?: boolean;
  wrapOpen?: string;
  wrapClose?: string;
  placeholder?: string;
  hint: string;
}

export interface TagCategoryMeta {
  id: TagCategory;
  label: string;
  description: string;
}

export const TAG_CATEGORIES: TagCategoryMeta[] = [
  { id: 'sound', label: '拟声动作', description: '笑声、叹气、哭泣、呼吸等副语言音效' },
  { id: 'emotion', label: '情绪语气', description: '整句情绪与说话腔调引导' },
  { id: 'pause', label: '节奏停顿', description: '戏剧性气口与停顿控制' },
  { id: 'scoped', label: 'S3 局部包裹', description: '仅对包裹文字生效（S3 Pro / Drama 3）' },
];

/**
 * Full Fish Audio S2.1 Pro / S3 Pro / Drama 3 native direction, paralinguistic & scoped tags.
 * Square brackets steer delivery; <tag>...</tag> scopes a span in S3 Pro / Drama 3.
 */
export const ALL_EMOTION_TAGS: EmotionTagItem[] = [
  // ── 拟声动作 (Paralinguistic / Sound Effects) ──
  {
    id: 'laughing',
    label: '轻笑',
    token: '[laughing] ',
    kind: 'prefix',
    category: 'sound',
    pinned: true,
    hint: '边笑边说',
  },
  {
    id: 'chuckle',
    label: '窃笑',
    token: '[chuckle] ',
    kind: 'prefix',
    category: 'sound',
    pinned: true,
    hint: '短促轻快笑声',
  },
  {
    id: 'sigh',
    label: '叹气',
    token: '[sigh] ',
    kind: 'prefix',
    category: 'sound',
    pinned: true,
    hint: '插入自然叹息',
  },
  {
    id: 'gasp',
    label: '惊呼',
    token: '[gasp] ',
    kind: 'prefix',
    category: 'sound',
    pinned: true,
    hint: '惊讶倒吸一口气',
  },
  {
    id: 'sobbing',
    label: '啜泣',
    token: '[sobbing] ',
    kind: 'prefix',
    category: 'sound',
    hint: '低声抽泣哽咽',
  },
  {
    id: 'crying',
    label: '痛哭',
    token: '[crying loudly] ',
    kind: 'prefix',
    category: 'sound',
    hint: '强烈哭泣声',
  },
  {
    id: 'cough',
    label: '咳嗽',
    token: '[cough] ',
    kind: 'prefix',
    category: 'sound',
    hint: '轻咳一声',
  },
  {
    id: 'clear-throat',
    label: '清嗓',
    token: '[clear throat] ',
    kind: 'prefix',
    category: 'sound',
    hint: '说话前清清嗓子',
  },
  {
    id: 'yawning',
    label: '哈欠',
    token: '[yawning] ',
    kind: 'prefix',
    category: 'sound',
    hint: '困倦打哈欠',
  },
  {
    id: 'panting',
    label: '喘息',
    token: '[panting] ',
    kind: 'prefix',
    category: 'sound',
    hint: '奔跑或紧张后的喘气声',
  },
  {
    id: 'groaning',
    label: '呻吟',
    token: '[groaning] ',
    kind: 'prefix',
    category: 'sound',
    hint: '疲惫或无奈的低哼',
  },
  {
    id: 'snoring',
    label: '打鼾',
    token: '[snoring] ',
    kind: 'prefix',
    category: 'sound',
    hint: '熟睡呼噜声',
  },
  {
    id: 'audience-laughing',
    label: '观众笑声',
    token: '[audience laughing] ',
    kind: 'prefix',
    category: 'sound',
    hint: '脱口秀/现场笑声氛围',
  },

  // ── 情绪语气 (Emotions & Delivery Tones) ──
  {
    id: 'whispering',
    label: '耳语',
    token: '[whispering] ',
    kind: 'prefix',
    category: 'emotion',
    pinned: true,
    hint: '贴耳低语感',
  },
  {
    id: 'excited',
    label: '兴奋',
    token: '[excited] ',
    kind: 'prefix',
    category: 'emotion',
    pinned: true,
    hint: '语气上扬雀跃',
  },
  {
    id: 'soft',
    label: '轻柔',
    token: '[soft tone] ',
    kind: 'prefix',
    category: 'emotion',
    pinned: true,
    hint: '柔和叙事腔调',
  },
  {
    id: 'happy',
    label: '开心',
    token: '[happy] ',
    kind: 'prefix',
    category: 'emotion',
    hint: '明快愉悦的语调',
  },
  {
    id: 'sad',
    label: '悲伤',
    token: '[sad] ',
    kind: 'prefix',
    category: 'emotion',
    hint: '低落伤感语气',
  },
  {
    id: 'angry',
    label: '生气',
    token: '[angry] ',
    kind: 'prefix',
    category: 'emotion',
    hint: '愤怒强硬语气',
  },
  {
    id: 'calm',
    label: '平静',
    token: '[calm] ',
    kind: 'prefix',
    category: 'emotion',
    hint: '沉稳舒缓播报感',
  },
  {
    id: 'nervous',
    label: '紧张',
    token: '[nervous] ',
    kind: 'prefix',
    category: 'emotion',
    hint: '忐忑不安的语调',
  },
  {
    id: 'surprised',
    label: '惊讶',
    token: '[surprised] ',
    kind: 'prefix',
    category: 'emotion',
    hint: '意外惊奇语气',
  },
  {
    id: 'shouting',
    label: '喊叫',
    token: '[shouting] ',
    kind: 'prefix',
    category: 'emotion',
    hint: '提高音量大声喊出',
  },
  {
    id: 'screaming',
    label: '尖叫',
    token: '[screaming] ',
    kind: 'prefix',
    category: 'emotion',
    hint: '极度惊恐或高亢尖叫',
  },
  {
    id: 'hurry',
    label: '急促',
    token: '[in a hurry tone] ',
    kind: 'prefix',
    category: 'emotion',
    hint: '匆忙紧迫的说话节奏',
  },

  // ── 节奏停顿 (Pauses & Breaks) ──
  {
    id: 'pause',
    label: '停顿',
    token: '[pause] ',
    kind: 'prefix',
    category: 'pause',
    pinned: true,
    hint: '留出戏剧性气口',
  },
  {
    id: 'long-pause',
    label: '长停顿',
    token: '[long pause] ',
    kind: 'prefix',
    category: 'pause',
    hint: '更明显的留白与转折停顿',
  },

  // ── S3 局部包裹 (Scoped Tags) ──
  {
    id: 'scoped-whisper',
    label: '局部低语',
    token: '<whisper></whisper>',
    kind: 'wrap',
    category: 'scoped',
    pinned: true,
    wrapOpen: '<whisper>',
    wrapClose: '</whisper>',
    placeholder: '悄悄告诉你',
    hint: 'S3 专属：仅包裹选中文字低语',
  },
  {
    id: 'scoped-emphasis',
    label: '局部强调',
    token: '<emphasis></emphasis>',
    kind: 'wrap',
    category: 'scoped',
    wrapOpen: '<emphasis>',
    wrapClose: '</emphasis>',
    placeholder: '重点内容',
    hint: 'S3 专属：突出强调包裹词句',
  },
  {
    id: 'scoped-soft',
    label: '局部轻柔',
    token: '<soft></soft>',
    kind: 'wrap',
    category: 'scoped',
    wrapOpen: '<soft>',
    wrapClose: '</soft>',
    placeholder: '轻声说道',
    hint: 'S3 专属：仅让包裹片段放轻音量',
  },
  {
    id: 'scoped-fast',
    label: '局部加快',
    token: '<fast></fast>',
    kind: 'wrap',
    category: 'scoped',
    wrapOpen: '<fast>',
    wrapClose: '</fast>',
    placeholder: '语速加快',
    hint: 'S3 专属：仅加快包裹片段语速',
  },
  {
    id: 'scoped-slow',
    label: '局部放慢',
    token: '<slow></slow>',
    kind: 'wrap',
    category: 'scoped',
    wrapOpen: '<slow>',
    wrapClose: '</slow>',
    placeholder: '放慢语速',
    hint: 'S3 专属：仅放慢包裹片段语速',
  },
  {
    id: 'scoped-stress',
    label: '重音',
    token: '<stress></stress>',
    kind: 'wrap',
    category: 'scoped',
    wrapOpen: '<stress>',
    wrapClose: '</stress>',
    placeholder: '加重读音',
    hint: 'S3 专属：对包裹词句加重重音',
  },
];

/**
 * Curated top-bar quick pills (compact single row in ComposerDock).
 */
export const EMOTION_TAGS: EmotionTagItem[] = ALL_EMOTION_TAGS.filter(
  (tag) => tag.pinned,
);

export type ScriptSegmentKind =
  | 'text'
  | 'sound'
  | 'emotion'
  | 'pause'
  | 'scoped-tag'
  | 'scoped-body';

export interface ScriptSegment {
  text: string;
  kind: ScriptSegmentKind;
}

const PAUSE_PATTERN =
  /^(?:pause|long[\s-]pause|short[\s-]pause|break|long[\s-]break|short[\s-]break|silence)$/i;

const SOUND_PATTERN =
  /\b(?:laugh|laughing|laughs|laughter|chuckle|chuckling|chuckles|sigh|sighing|sighs|gasp|gasping|gasps|sob|sobbing|cry|crying|cough|coughing|clear\s+throat|clearing\s+throat|yawn|yawning|pant|panting|groan|groaning|snore|snoring|giggle|giggling|snicker|sniff|sniffle|hum|humming)\b/i;

const TOKEN_REGEX =
  /(<\/?(?:whisper|emphasis|soft|fast|slow|stress|forceful)>|\[[^[\]\r\n]{1,48}\])/gi;

function classifyBracketToken(token: string): 'sound' | 'emotion' | 'pause' {
  const inner = token.slice(1, -1).trim();
  if (PAUSE_PATTERN.test(inner)) return 'pause';
  if (SOUND_PATTERN.test(inner)) return 'sound';
  return 'emotion';
}

/**
 * Splits script text into exact, lossless segments for color-coded syntax highlighting
 * while preserving 1:1 character alignment with the underlying textarea.
 */
export function tokenizeScriptText(text: string): ScriptSegment[] {
  if (!text) return [];

  const segments: ScriptSegment[] = [];
  const activeScopes: string[] = [];
  let cursor = 0;

  TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_REGEX.exec(text)) !== null) {
    const start = match.index;
    const raw = match[0];

    if (start > cursor) {
      segments.push({
        text: text.slice(cursor, start),
        kind: activeScopes.length > 0 ? 'scoped-body' : 'text',
      });
    }

    if (raw.startsWith('<')) {
      const isClose = raw.startsWith('</');
      const tagName = raw
        .slice(isClose ? 2 : 1, -1)
        .trim()
        .toLowerCase();

      if (isClose) {
        const idx = activeScopes.lastIndexOf(tagName);
        if (idx !== -1) activeScopes.splice(idx, 1);
      } else {
        // Only tint inner body if a matching closing tag exists ahead
        const closeToken = `</${tagName}>`;
        if (text.toLowerCase().indexOf(closeToken, start + raw.length) !== -1) {
          activeScopes.push(tagName);
        }
      }

      segments.push({ text: raw, kind: 'scoped-tag' });
    } else {
      segments.push({
        text: raw,
        kind: classifyBracketToken(raw),
      });
    }

    cursor = start + raw.length;
  }

  if (cursor < text.length) {
    segments.push({
      text: text.slice(cursor),
      kind: activeScopes.length > 0 ? 'scoped-body' : 'text',
    });
  }

  return segments;
}

export interface TagInsertionResult {
  nextText: string;
  nextCursorStart: number;
  nextCursorEnd: number;
}

export function insertTagAtCursor(
  text: string,
  selStart: number,
  selEnd: number,
  tag: EmotionTagItem,
): TagInsertionResult {
  const safeStart = Math.max(0, Math.min(selStart, text.length));
  const safeEnd = Math.max(safeStart, Math.min(selEnd, text.length));
  const before = text.slice(0, safeStart);
  const selected = text.slice(safeStart, safeEnd);
  const after = text.slice(safeEnd);

  if (tag.kind === 'wrap' && tag.wrapOpen && tag.wrapClose) {
    const inner = selected || tag.placeholder || '悄悄告诉你';
    const nextText = `${before}${tag.wrapOpen}${inner}${tag.wrapClose}${after}`;
    const innerStart = before.length + tag.wrapOpen.length;
    const innerEnd = innerStart + inner.length;
    return {
      nextText,
      nextCursorStart: innerStart,
      nextCursorEnd: innerEnd,
    };
  }

  const nextText = `${before}${tag.token}${selected}${after}`;
  const cursor = before.length + tag.token.length + selected.length;
  return {
    nextText,
    nextCursorStart: cursor,
    nextCursorEnd: cursor,
  };
}

export interface SampleScript {
  title: string;
  category: string;
  text: string;
}

export const DRIFT_BOTTLE_SCRIPTS: SampleScript[] = [
  {
    title: '深海科考日志',
    category: '纪录片旁白',
    text: '[soft tone] 欢迎来到水下三千八百米的声学观测站。此刻，水听器正记录着一头蓝鲸跨越半个太平洋的低频吟唱。[pause] 在绝对寂静的深海里，声音比光走得更远。',
  },
  {
    title: '秘密耳语电台',
    category: '情绪演绎',
    text: '[whispering] 嘘——别告诉别人，我刚刚发现了一个藏在珊瑚礁后面的秘密频道。[laughing] 哈哈哈，其实只是我的新音色上线测试而已，听起来是不是很像真人在你耳边说话？',
  },
  {
    title: '双语海洋播报',
    category: '中英混读',
    text: '[excited] Good afternoon, Pelagic Lab! 今日海况晴朗，声呐采样率 44.1 kHz 一切正常。Ready to dive into the Fish Audio acoustic world?',
  },
  {
    title: '午后咖啡馆偶遇',
    category: '日常对话',
    text: '[sigh] 忙了一整周，终于能坐下来喝杯冰美式了。[chuckle] 你看窗外那只橘猫，它已经盯着鱼缸里的气泡发呆十分钟了。',
  },
  {
    title: '突发奇想的船长',
    category: '剧场台词',
    text: '[gasp] 船长！声呐屏幕上出现了一个巨大的发光回波！[pause] [excited] 全员注意，启动水听器录音，我们可能要载入海洋学史册了！',
  },
  {
    title: '局部低语示范',
    category: 'S3 作用域标签',
    text: '这本古老的航海图表面上画着洋流路线，但放大看左下角，上面写着一行小字：<whisper>宝藏不在岛上，而在潮汐退去后的礁石缝里。</whisper>',
  },
];
