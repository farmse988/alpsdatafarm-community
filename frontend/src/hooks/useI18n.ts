'use client';

import { useCallback } from 'react';
import de from '@/lib/i18n/de.json';
import en from '@/lib/i18n/en.json';

const translations = { de, en };

type Language = 'de' | 'en';

export function useI18n(lang: Language = 'en') {
  const t = useCallback((path: string) => {
    const keys = path.split('.');
    let value: any = translations[lang];

    for (const key of keys) {
      value = value?.[key];
    }

    return value || path;
  }, [lang]);

  return { t, lang };
}

export default useI18n;
