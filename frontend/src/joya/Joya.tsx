import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { usePerfProfile } from '../hooks/usePerfProfile';
import { imagenDelPaso } from './trajes';

const JoyaCanvas = lazy(() => import('./JoyaCanvas'));

/** Sin WebGL (o si three falla) queda la imagen fija. */
class SinWebgl extends Component<{ children: ReactNode; respaldo: ReactNode }, { fallo: boolean }> {
  state = { fallo: false };
  static getDerivedStateFromError() {
    return { fallo: true };
  }
  render() {
    return this.state.fallo ? this.props.respaldo : this.props.children;
  }
}

const ahorroDeDatos = () =>
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/** Espera a `load`, a un rato ocioso y a que la caja esté cerca de la vista: el 3D nunca compite con la portada. */
function useCargaDiferida(activa: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [lista, setLista] = useState(false);
  useEffect(() => {
    if (!activa) return;
    let io: IntersectionObserver | undefined;
    const ocioso = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200));
    const tras = () =>
      ocioso(() => {
        io = new IntersectionObserver(
          ([e]) => {
            if (e.isIntersecting) {
              setLista(true);
              io?.disconnect();
            }
          },
          { rootMargin: '600px' },
        );
        if (ref.current) io.observe(ref.current);
      });
    if (document.readyState === 'complete') tras();
    else window.addEventListener('load', tras, { once: true });
    return () => {
      window.removeEventListener('load', tras);
      io?.disconnect();
    };
  }, [activa]);
  return { ref, lista };
}

export function Joya({ paso }: { paso: number }) {
  const { t } = useTranslation();
  const tresD = usePerfProfile().tier === 'full' && !ahorroDeDatos();
  const { ref, lista } = useCargaDiferida(tresD);
  const imagen = <img className="gem" src={imagenDelPaso(paso)} alt={t('metodo.joya.alt')} loading="lazy" />;
  return (
    <>
      <div ref={ref} className="gem-slot">
        {tresD && lista ? (
          <SinWebgl respaldo={imagen}>
            <Suspense fallback={imagen}>
              <JoyaCanvas paso={paso} etiqueta={t('metodo.joya.alt')} />
            </Suspense>
          </SinWebgl>
        ) : (
          imagen
        )}
      </div>
      <div className="cap">
        <span>{t(tresD ? 'metodo.joya.pistaArrastre' : 'metodo.joya.pista')}</span>
      </div>
    </>
  );
}
