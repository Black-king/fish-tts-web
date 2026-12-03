import { describe, expect, it } from 'vitest';
import { EMOTION_TAGS, insertTagAtCursor } from '../promptsAndTags';

describe('insertTagAtCursor', () => {
  const laughTag = EMOTION_TAGS.find((t) => t.id === 'laughing')!;
  const scopedWhisper = EMOTION_TAGS.find((t) => t.id === 'scoped-whisper')!;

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
});
