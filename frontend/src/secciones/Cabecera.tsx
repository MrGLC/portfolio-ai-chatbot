import { useTranslation } from 'react-i18next';
import { DEMO } from '../content/enlaces';
import { IDIOMAS } from '../i18n/config';

const SECCIONES = ['casos', 'metodo', 'servicios', 'contratacion', 'contacto'] as const;

export function Cabecera() {
  const { t, i18n } = useTranslation();
  const actual = i18n.resolvedLanguage;
  const cambiar = (idioma: string) => {
    i18n.changeLanguage(idioma);
    // ?lang= gana al recargar: que diga lo mismo que el botón.
    const url = new URL(window.location.href);
    url.searchParams.set('lang', idioma);
    window.history.replaceState(null, '', url);
  };
  return (
    <header>
      <div className="wrap bar">
        <a className="brand" href="#top">
          <i aria-hidden="true" />
          luis gómez <span>/ {t('marca')}</span>
        </a>
        <nav className="main" aria-label={t('nav.etiqueta')}>
          {SECCIONES.map((id) => (
            <a key={id} href={`#${id}`}>
              {t(`nav.${id}`)}
            </a>
          ))}
        </nav>
        <a className="demo-link" href={DEMO} target="_blank" rel="noopener">
          <b aria-hidden="true" />
          {t('demo')}
        </a>
        <div className="lang" role="group" aria-label={t('idioma')}>
          {IDIOMAS.map((idioma) => (
            <button key={idioma} type="button" aria-pressed={actual === idioma} onClick={() => cambiar(idioma)}>
              {idioma.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
