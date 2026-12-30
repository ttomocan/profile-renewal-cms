// 読了時間の目安。画像の属性やタグの長さは本文の文字数に含めない。
export function readingMinutes(html: string) {
  const text = html
    .replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<(?:[^"'<>]|"[^"]*"|'[^']*')*>/g, '')
    .replace(/\s|&(?:nbsp|#160|#xA0);/gi, '')
    .replace(/&(?:#x[\da-f]+|#\d+|[a-z]\w*);/gi, 'x');

  return Math.ceil(Array.from(text).length / 500);
}
