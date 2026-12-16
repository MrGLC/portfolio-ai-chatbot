import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Joya } from '../joya/Joya';

export const PASOS = ['entender', 'medir', 'construir', 'revisar', 'operar'] as const;

export function Metodo() {
  const { t } = useTranslation();
  const [paso, setPaso] = useState(0);
  return (
    <section className="blk" id="metodo" aria-labelledby="mh">
      <div className="wrap">
        <div className="lbl">{t('metodo.k')}</div>
        <h2 id="mh">{t('metodo.h')}</h2>
        <p className="lead">{t('metodo.lead')}</p>
        <div className="method">
          <div className="panel gembox">
            <div className="ph">
              <span>{t('metodo.joya.caja')}</span>
              <span aria-live="polite">
                {t('metodo.joya.paso', { n: paso + 1, t: t(`metodo.pasos.${PASOS[paso]}.t`) })}
              </span>
            </div>
            <Joya paso={paso} />
          </div>
          <ol className="steps">
            {PASOS.map((id, i) => (
              <li key={id}>
                <button type="button" aria-pressed={paso === i} onClick={() => setPaso(i)}>
                  <span className="k">0{i + 1}</span>
                  <b>{t(`metodo.pasos.${id}.t`)}</b>
                  <span>{t(`metodo.pasos.${id}.p`)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
