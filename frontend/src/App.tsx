import { useTranslation } from 'react-i18next';
import './i18n/config';
import { Cabecera } from './secciones/Cabecera';
import { Entrada } from './secciones/Entrada';
import { Casos } from './secciones/Casos';
import { Metodo } from './secciones/Metodo';
import { Servicios } from './secciones/Servicios';
import { ContratacionContacto } from './secciones/ContratacionContacto';

/** luisgomez.app: una sola página (maqueta B). `?para=equipo` es la vista del reclutador. */
export default function App() {
  const { t } = useTranslation();
  const equipo = new URLSearchParams(window.location.search).get('para') === 'equipo';
  return (
    <>
      <a className="skip" href="#top">
        {t('saltar')}
      </a>
      <Cabecera />
      <main id="top">
        <Entrada equipo={equipo} />
        <Casos />
        <Metodo />
        <Servicios />
        <ContratacionContacto />
      </main>
      <footer>
        <div className="wrap">
          <span>{t('pie')}</span>
        </div>
      </footer>
    </>
  );
}
