import path from 'path';
import fs from 'fs';

const FONTS_DIR = path.join(process.cwd(), 'fonts');

function fontPath(filename: string): string {
  return path.join(FONTS_DIR, filename);
}

function fontExists(filename: string): boolean {
  try {
    return fs.existsSync(fontPath(filename));
  } catch {
    return false;
  }
}

export const FONTS = {
  regular: {
    latin:  fontPath('NotoSans-Regular.ttf'),
    arabic: fontPath('NotoSansArabic-Regular.ttf'),
    cjk:    fontPath('NotoSansSC-Regular.ttf'),
  },
  bold: {
    latin:  fontPath('NotoSans-Bold.ttf'),
    arabic: fontPath('NotoSansArabic-Bold.ttf'),
    cjk:    fontPath('NotoSansSC-Bold.ttf'),
  },
};

export function getFontForLocale(locale: string, weight: 'regular' | 'bold' = 'regular'): string {
  const fontFile = locale === 'ar'
    ? FONTS[weight].arabic
    : locale === 'zh'
      ? FONTS[weight].cjk
      : FONTS[weight].latin;

  return fontExists(path.basename(fontFile)) ? fontFile : (weight === 'bold' ? 'Helvetica-Bold' : 'Helvetica');
}

export function isRTL(locale: string): boolean {
  return locale === 'ar';
}
