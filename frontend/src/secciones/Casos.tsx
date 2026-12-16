import { useTranslation } from 'react-i18next';
import { CODIGO_DEMO, DEMO, DOI } from '../content/enlaces';
import { publicable } from '../content/hechos';

type Fila = 'p' | 'd' | 'r';
interface Caso {
  id: string;
  estrella?: boolean;
  /** Hecho que respalda cada fila; una fila con hecho sin confirmar no se pinta. */
  hechos: Partial<Record<Fila, string>>;
  evidencia: { href: string; clave: string }[];
}

const CASOS: Caso[] = [
  {
    id: 'agentHq',
    estrella: true,
    hechos: { p: 'agent-hq-plataforma', d: 'agent-hq-filtro', r: 'agent-hq-operacion' },
    evidencia: [],
  },
  {
    id: 'leads',
    hechos: {},
    evidencia: [
      { href: DEMO, clave: 'demo' },
      { href: CODIGO_DEMO, clave: 'codigo' },
    ],
  },
  {
    id: 'investigacion',
    hechos: { r: 'springer' },
    evidencia: [{ href: DOI, clave: 'doi' }],
  },
];

export function Casos() {
  const { t } = useTranslation();
  return (
    <section className="blk" id="casos" aria-labelledby="ch">
      <div className="wrap">
        <div className="lbl">{t('casos.k')}</div>
        <h2 id="ch">{t('casos.h')}</h2>
        <p className="lead">{t('casos.lead')}</p>
        <div className="cases">
          {CASOS.map((c) => {
            const filas = (['p', 'd', 'r'] as Fila[]).filter((f) => publicable(c.hechos[f]));
            const columnas = filas.length + (c.evidencia.length ? 1 : 0);
            return (
              <article key={c.id} className={c.estrella ? 'case star' : 'case'}>
                <div>
                  <div className="tag">{t(`casos.${c.id}.tag`)}</div>
                  <h3>{t(`casos.${c.id}.t`)}</h3>
                  <p className="one">{t(`casos.${c.id}.one`)}</p>
                </div>
                <dl style={{ gridTemplateColumns: `repeat(${columnas}, 1fr)` }}>
                  {filas.map((f) => [
                    <dt key={`${f}t`}>{t(`casos.l.${f}`)}</dt>,
                    <dd key={`${f}d`}>{t(`casos.${c.id}.${f}`)}</dd>,
                  ])}
                  {c.evidencia.length > 0 && [
                    <dt key="et">{t('casos.l.e')}</dt>,
                    <dd key="ed">
                      {c.evidencia.map((e, i) => (
                        <span key={e.clave}>
                          {i > 0 && ' · '}
                          <a href={e.href} target="_blank" rel="noopener">
                            {t(`casos.${c.id}.${e.clave}`)}
                          </a>
                        </span>
                      ))}
                    </dd>,
                  ]}
                </dl>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
