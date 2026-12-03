export interface EmotionTagItem {
  id: string;
  label: string;
  token: string;
  kind: 'prefix' | 'wrap';
  wrapOpen?: string;
  wrapClose?: string;
  hint: string;
}

/**
 * Fish Audio S2.1 Pro & S3 Pro native direction & emotion tags.
 * Square brackets steer delivery; <whisper>...</whisper> scopes a span in S3 Pro / Drama 3.
 */
export const EMOTION_TAGS: EmotionTagItem[] = [
  {
    id: 'laughing',
    label: '轻笑',
    token: '[laughing] ',
    kind: 'prefix',
    hint: '边笑边说',
  },
  {
    id: 'whispering',
    label: '耳语',
    token: '[whispering] ',
    kind: 'prefix',
    hint: '贴耳低语感',
  },
  {
    id: 'excited',
    label: '兴奋',
    token: '[excited] ',
    kind: 'prefix',
    hint: '语气上扬雀跃',
  },
  {
    id: 'sigh',
    label: '叹气',
    token: '[sigh] ',
    kind: 'prefix',
    hint: '插入自然叹息',
  },
  {
    id: 'soft',
    label: '轻柔',
    token: '[soft tone] ',
    kind: 'prefix',
    hint: '柔和叙事腔调',
  },
  {
    id: 'chuckle',
    label: '窃笑',
    token: '[chuckle] ',
    kind: 'prefix',
    hint: '短促轻快笑声',
  },
  {
    id: 'gasp',
    label: '惊呼',
    token: '[gasp] ',
    kind: 'prefix',
    hint: '惊讶倒吸一口气',
  },
  {
    id: 'pause',
    label: '停顿',
    token: '[pause] ',
    kind: 'prefix',
    hint: '留出戏剧性气口',
  },
  {
    id: 'scoped-whisper',
    label: '局部低语',
    token: '<whisper></whisper>',
    kind: 'wrap',
    wrapOpen: '<whisper>',
    wrapClose: '</whisper>',
    hint: 'S3 专属：仅包裹选中文字低语',
  },
];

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
    const inner = selected || '悄悄告诉你';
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
