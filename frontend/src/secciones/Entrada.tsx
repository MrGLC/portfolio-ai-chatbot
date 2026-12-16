import { Trans, useTranslation } from 'react-i18next';
import { DEMO, DOI } from '../content/enlaces';
import { publicable } from '../content/hechos';

/** Vía rápida: cada línea cita el hecho que la respalda; sin hecho confirmado no se pinta. */
const RAPIDA = [
  { id: 'filtro', hecho: 'agent-hq-filtro' },
  { id: 'persona', hecho: 'agent-hq-filtro' },
  { id: 'springer', hecho: 'springer', enlace: DOI },
];

export function Entrada({ equipo }: { equipo: boolean }) {
  const { t, i18n } = useTranslation();
  const context = equipo ? 'equipo' : undefined;
  const idioma = i18n.resolvedLanguage;
  const lineas = RAPIDA.filter((l) => publicable(l.hecho));
  return (
    <section className="hero" aria-labelledby="h1">
      <div className="wrap">
        <div>
          <div className="lbl">{t('entrada.kicker')}</div>
          <h1 id="h1">
            <Trans t={t} i18nKey="entrada.h1" components={{ em: <em /> }} />
          </h1>
          <p className="sub">{t('entrada.sub', { context })}</p>
          <div className="ctas">
            <a className="btn p" href={equipo ? '#contratacion' : '#contacto'}>
              {t('entrada.cta1', { context })}
            </a>
            <a className="btn s" href="#casos">
              {t('entrada.cta2')}
            </a>
          </div>
          <a className="switch" href={equipo ? `?lang=${idioma}` : `?para=equipo&lang=${idioma}`}>
            {t('entrada.cambio', { context })}
          </a>
        </div>
        <div className="panel monitor" id="bienvenida">
          <div className="ph">
            <span>
              <span className="dot" aria-hidden="true" />
              {t('video.k')}
            </span>
            <span>{t('video.cap')}</span>
          </div>
          {/* Sin autoplay y con preload=metadata: la portada no espera al video. En pantalla angosta, 720p (1.8 MB en vez de 11.5). */}
          <video controls preload="metadata" playsInline poster="/media/demo-poster.webp" aria-label={t('video.alt')}>
            <source media="(max-width: 980px)" src="/media/demo-lead-qualifier-720.mp4" type="video/mp4" />
            <source src="/media/demo-lead-qualifier.mp4" type="video/mp4" />
          </video>
          <div className="pf">
            <span>{t('video.h')}</span>
            <a href={DEMO} target="_blank" rel="noopener">
              {t('video.demo')}
            </a>
          </div>
        </div>
      </div>
      {lineas.length > 0 && (
        <div className="wrap one">
          <div className="panel fast" role="region" aria-labelledby="fh">
            <div className="ph">
              <span className="lbl" id="fh">
                {t('rapida.k')}
              </span>
              <span>{t('rapida.lead')}</span>
            </div>
            <ol>
              {lineas.map((l, i) => (
                <li key={l.id}>
                  <span className="n">0{i + 1}</span>
                  <p>
                    <Trans t={t} i18nKey={`rapida.${l.id}`} components={{ code: <code /> }} />
                  </p>
                  <div className="src">
                    {l.enlace ? (
                      <a href={l.enlace} rel="noopener">
                        {t(`rapida.${l.id}Fuente`)}
                      </a>
                    ) : (
                      t(`rapida.${l.id}Fuente`)
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
