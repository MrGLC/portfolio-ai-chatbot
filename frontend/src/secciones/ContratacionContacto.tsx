import { useTranslation } from 'react-i18next';
import { CORREO, DEMO, GITHUB, contacto } from '../content/enlaces';
import { publicable } from '../content/hechos';

/** Filas de contratación con el hecho que las respalda. Experiencia, contrato, aviso y CV entran al confirmarse. */
const FILAS = [
  { id: 'rol' },
  { id: 'modalidad', hecho: 'idiomas' },
  { id: 'idiomas', hecho: 'idiomas' },
  { id: 'formacion', hecho: 'formacion' },
];

export function ContratacionContacto() {
  const { t } = useTranslation();
  return (
    <section className="blk" aria-label={`${t('nav.contratacion')} · ${t('nav.contacto')}`}>
      <div className="wrap duo">
        <div className="panel" id="contratacion">
          <div className="lbl">{t('contratacion.k')}</div>
          <h2>{t('contratacion.h')}</h2>
          <p className="lead" style={{ margin: 0 }}>
            {t('contratacion.lead')}
          </p>
          <table>
            <tbody>
              {FILAS.filter((f) => publicable(f.hecho)).map((f) => (
                <tr key={f.id}>
                  <th scope="row">{t(`contratacion.${f.id}.k`)}</th>
                  <td>{t(`contratacion.${f.id}.v`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="panel" id="contacto">
          <div className="lbl">{t('contacto.k')}</div>
          <h2>{t('contacto.h')}</h2>
          <p className="lead">{t('contacto.lead')}</p>
          <div className="ctas">
            <a className="btn p" href={contacto()} {...(CORREO ? {} : { target: '_blank', rel: 'noopener' })}>
              {CORREO ? t('contacto.correo') : t('contacto.github')}
            </a>
            {CORREO && (
              <a className="btn s" href={GITHUB} target="_blank" rel="noopener">
                GitHub ↗
              </a>
            )}
            <a className="btn s" href={DEMO} target="_blank" rel="noopener">
              {t('demo')}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
