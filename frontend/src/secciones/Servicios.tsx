import { useTranslation } from 'react-i18next';

const NIVELES = ['diagnostico', 'sprint', 'operacion'];

export function Servicios() {
  const { t } = useTranslation();
  return (
    <section className="blk" id="servicios" aria-labelledby="oh">
      <div className="wrap">
        <div className="lbl">{t('servicios.k')}</div>
        <h2 id="oh">{t('servicios.h')}</h2>
        <p className="lead">{t('servicios.lead')}</p>
        <div className="offer">
          {NIVELES.map((n) => (
            <div key={n} className={n === 'sprint' ? 'panel tier mid' : 'panel tier'}>
              <h3>{t(`servicios.${n}.t`)}</h3>
              <div className="d">{t(`servicios.${n}.d`)}</div>
              <p>{t(`servicios.${n}.p`)}</p>
            </div>
          ))}
        </div>
        <p className="foot-note">{t('servicios.pie')}</p>
      </div>
    </section>
  );
}
