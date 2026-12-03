import { describe, expect, it } from 'vitest';
import {
  ALL_EMOTION_TAGS,
  EMOTION_TAGS,
  insertTagAtCursor,
  tokenizeScriptText,
} from '../promptsAndTags';

describe('insertTagAtCursor', () => {
  const laughTag = EMOTION_TAGS.find((t) => t.id === 'laughing')!;
  const scopedWhisper = EMOTION_TAGS.find((t) => t.id === 'scoped-whisper')!;
  const scopedEmphasis = ALL_EMOTION_TAGS.find((t) => t.id === 'scoped-emphasis')!;

  it('inserts prefix tag cleanly at cursor position', () => {
    const res = insertTagAtCursor('你好世界', 2, 2, laughTag);
    expect(res.nextText).toBe('你好[laughing] 世界');
    expect(res.nextCursorStart).toBe('你好[laughing] '.length);
    expect(res.nextCursorEnd).toBe(res.nextCursorStart);
  });

  it('wraps selected text with <whisper>...</whisper> for scoped tags', () => {
    const res = insertTagAtCursor('这是秘密内容哦', 2, 6, scopedWhisper);
    expect(res.nextText).toBe('这是<whisper>秘密内容</whisper>哦');
    expect(res.nextText.slice(res.nextCursorStart, res.nextCursorEnd)).toBe('秘密内容');
  });

  it('inserts placeholder text inside <whisper> when nothing is selected', () => {
    const res = insertTagAtCursor('听好了：', 4, 4, scopedWhisper);
    expect(res.nextText).toBe('听好了：<whisper>悄悄告诉你</whisper>');
    expect(res.nextText.slice(res.nextCursorStart, res.nextCursorEnd)).toBe('悄悄告诉你');
  });

  it('uses tag-specific placeholder for extended scoped tags like <emphasis>', () => {
    const res = insertTagAtCursor('记住：', 3, 3, scopedEmphasis);
    expect(res.nextText).toBe('记住：<emphasis>重点内容</emphasis>');
    expect(res.nextText.slice(res.nextCursorStart, res.nextCursorEnd)).toBe('重点内容');
  });
});

describe('tokenizeScriptText', () => {
  it('classifies sound, emotion, pause, and paired scoped tags losslessly', () => {
    const input =
      '[whispering] [sigh] [excited] [chuckle] <whisper>悄悄告诉你</whisper>[pause] 结束';
    const segments = tokenizeScriptText(input);

    expect(segments.map((s) => s.text).join('')).toBe(input);
    expect(segments).toEqual([
      { text: '[whispering]', kind: 'emotion' },
      { text: ' ', kind: 'text' },
      { text: '[sigh]', kind: 'sound' },
      { text: ' ', kind: 'text' },
      { text: '[excited]', kind: 'emotion' },
      { text: ' ', kind: 'text' },
      { text: '[chuckle]', kind: 'sound' },
      { text: ' ', kind: 'text' },
      { text: '<whisper>', kind: 'scoped-tag' },
      { text: '悄悄告诉你', kind: 'scoped-body' },
      { text: '</whisper>', kind: 'scoped-tag' },
      { text: '[pause]', kind: 'pause' },
      { text: ' 结束', kind: 'text' },
    ]);
  });

  it('does not tint trailing text when a scoped tag is unclosed', () => {
    const input = '<whisper>还没闭合的句子';
    const segments = tokenizeScriptText(input);
    expect(segments).toEqual([
      { text: '<whisper>', kind: 'scoped-tag' },
      { text: '还没闭合的句子', kind: 'text' },
    ]);
  });

  it('highlights free-form natural language bracket cues and extended sound effects', () => {
    const input = '[cough] [tired, softly] [long pause] 你好';
    const segments = tokenizeScriptText(input);
    expect(segments.filter((s) => s.kind !== 'text')).toEqual([
      { text: '[cough]', kind: 'sound' },
      { text: '[tired, softly]', kind: 'emotion' },
      { text: '[long pause]', kind: 'pause' },
    ]);
  });
});
