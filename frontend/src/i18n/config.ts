import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Un archivo por espacio: `locales/<idioma>/<espacio>.json` (patrón de p26).
const archivos = import.meta.glob<Record<string, unknown>>('./locales/*/*.json', {
  eager: true,
  import: 'default',
});

export const IDIOMAS = ['es', 'en'] as const;
export type Idioma = (typeof IDIOMAS)[number];

export const recursos: Record<string, Record<string, Record<string, unknown>>> = {};
for (const [ruta, contenido] of Object.entries(archivos)) {
  const [, idioma, espacio] = /\.\/locales\/([^/]+)\/([^/]+)\.json$/.exec(ruta) ?? [];
  if (idioma && espacio) (recursos[idioma] ??= {})[espacio] = contenido;
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: recursos,
    fallbackLng: 'en',
    supportedLngs: IDIOMAS,
    load: 'languageOnly',
    defaultNS: 'sitio',
    interpolation: { escapeValue: false },
    detection: {
      // ?lang= manda; luego la elección guardada y al final el navegador.
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lang',
      caches: ['localStorage'],
    },
  });

// lang, título, descripción y canonical del documento siguen al idioma activo.
// Con ?lang= el canonical apunta a sí mismo (lo que pide hreflang); sin él, `/` es el x-default.
const sincronizar = (idioma: string) => {
  document.documentElement.lang = idioma.slice(0, 2);
  document.title = i18n.t('meta.titulo');
  document.querySelector('meta[name="description"]')?.setAttribute('content', i18n.t('meta.descripcion'));
  const conIdioma = new URLSearchParams(window.location.search).has('lang');
  document
    .querySelector('link[rel="canonical"]')
    ?.setAttribute('href', `https://luisgomez.app/${conIdioma ? `?lang=${idioma.slice(0, 2)}` : ''}`);
};
sincronizar(i18n.resolvedLanguage ?? 'en');
i18n.on('languageChanged', sincronizar);

export default i18n;
