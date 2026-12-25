import type { DocsDictionary } from '../types';

/** Turkish (`tr`) translation dictionary for the uxiGL documentation portal. */
export const trDictionary = {
  // Docs portal chrome
  'portal.eyebrow': 'UXIGL DOKÜMANTASYON',
  'portal.title': 'uxiGL Tasarım Sistemi',
  'portal.subtitle':
    '9 ana bölüm, 45+ bileşen rehberi, tema tokenları ve 8 hazır şablon.',
  'nav.searchPlaceholder': 'Bölüm veya bileşen ara...',
  'nav.searchAriaLabel': 'Dokümantasyon içinde ara',
  'nav.chaptersAriaLabel': 'Dokümantasyon bölümleri',
  'nav.emptySearch': 'Aramanızla eşleşen dokümantasyon bölümü bulunamadı.',
  'nav.previousChapter': 'Önceki Bölüm',
  'nav.nextChapter': 'Sonraki Bölüm',
  'nav.openPlayground': 'Playground ile Aç',

  // Language switcher labels & accessibility
  'lang.switcherAriaLabel': 'Dokümantasyon dili seçimi',
  'lang.trLabel': 'TR',
  'lang.enLabel': 'EN',
  'lang.switchToTr': 'Türkçe diline geç',
  'lang.switchToEn': 'İngilizce diline geç',

  // Common documentation usage labels
  'common.overview': 'Genel Bakış',
  'common.propsApi': 'Props API',
  'common.usageExample': 'Kullanım Örneği',
  'common.liveDemo': 'Canlı Önizleme',
  'common.copyCode': 'Kodu Kopyala',
  'common.copied': 'Kopyalandı',
  'common.stepProgress': 'Bölüm',

  // Base SEO copy
  'seo.siteName': 'uxiGL Tasarım Sistemi',
  'seo.defaultTitle': 'uxiGL — Liquid Glass React Tasarım Sistemi',
  'seo.defaultDescription':
    'React için modüler Liquid Glass tasarım sistemi: OSGL, SheetGL, FileManGL ve 45+ erişilebilir bileşen.',
  'seo.docsTitleSuffix': 'uxiGL Dokümantasyon',
} satisfies DocsDictionary;
