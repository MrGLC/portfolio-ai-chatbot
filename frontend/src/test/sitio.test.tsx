import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import i18n from '../i18n/config';
import App from '../App';
import { CODIGO_DEMO, CORREO, DEMO, GITHUB } from '../content/enlaces';

function abrir(busqueda = '', idioma = 'es') {
  window.history.replaceState(null, '', `/${busqueda}`);
  act(() => {
    i18n.changeLanguage(idioma);
  });
  return render(<App />);
}

afterEach(() => {
  cleanup();
  vi.doUnmock('../content/hechos.json');
  vi.resetModules();
});

describe('sitio B', () => {
  it('portada: titular, video sin autoplay y «Demo en vivo» en la cabecera y bajo el video', () => {
    const { container } = abrir();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Agentes de IA que se pueden operar');
    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video).toHaveAttribute('controls');
    expect(video).toHaveAttribute('preload', 'metadata');
    expect(video).toHaveAttribute('poster', '/media/demo-poster.webp');
    expect(video.autoplay).toBe(false);
    const demos = screen.getAllByRole('link', { name: /demo en vivo/i }).map((a) => a.getAttribute('href'));
    expect(demos.filter((h) => h === DEMO).length).toBeGreaterThanOrEqual(3); // cabecera, video, caso, contacto
    expect(within(container.querySelector('header') as HTMLElement).getByRole('link', { name: /demo en vivo/i })).toHaveAttribute('href', DEMO);
    expect(screen.getByRole('link', { name: 'código ↗' })).toHaveAttribute('href', CODIGO_DEMO);
  });

  it('ningún marcador de dato pendiente llega a la pantalla', () => {
    const { container } = abrir();
    expect(container.textContent).not.toMatch(/pendiente|pending|\[CONFIRMAR|no publicar/i);
  });

  it('vista ?para=equipo: subtítulo y CTA de reclutador', () => {
    abrir('?para=equipo');
    expect(screen.getByText(/disponible para un puesto remoto de AI Engineer/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Lo que necesitas para contratarme' })).toHaveAttribute('href', '#contratacion');
    expect(screen.getByRole('link', { name: /versión para empresas/ })).toHaveAttribute('href', '?lang=es');
  });

  it('en inglés con el botón EN', () => {
    abrir();
    act(() => screen.getByRole('button', { name: 'EN' }).click());
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AI agents you can operate');
    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
    expect(window.location.search).toContain('lang=en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Luis Gómez · AI agents you can operate');
  });

  it('contacto: mailto al correo público; GitHub queda aparte', () => {
    abrir();
    expect(screen.getByRole('link', { name: 'Escribir un correo' })).toHaveAttribute('href', `mailto:${CORREO}`);
    expect(CORREO).toBe('ingbmluisgomez@gmail.com');
    expect(screen.getByRole('link', { name: 'GitHub ↗' })).toHaveAttribute('href', GITHUB);
  });

  it('el método talla la joya paso a paso; en móvil es una imagen fija', () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(384);
    abrir();
    expect(screen.getByText(/la piedra se talla con el método$/)).toBeInTheDocument(); // sin «arrástrala»
    expect(screen.getByAltText(/se talla un poco más/)).toHaveAttribute('src', '/media/joya-1.webp');
    act(() => screen.getByRole('button', { name: /Revisar/ }).click());
    expect(screen.getByText('Paso 4/5 · Revisar')).toBeInTheDocument();
    expect(screen.getByAltText(/se talla un poco más/)).toHaveAttribute('src', '/media/joya-4.webp');
  });

  it('un hecho sin confirmar en hechos.json no se pinta', async () => {
    vi.doMock('../content/hechos.json', () => ({ default: [{ id: 'agent-hq-filtro' }, { id: 'idiomas' }] }));
    vi.resetModules();
    const { default: AppSinHechos } = await import('../App');
    window.history.replaceState(null, '', '/');
    render(<AppSinHechos />);
    expect(screen.queryByText(/Springer/)).not.toBeInTheDocument();
    expect(screen.queryByRole('rowheader', { name: 'Formación' })).not.toBeInTheDocument();
    expect(screen.queryByText(/700 pruebas/)).not.toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Idiomas' })).toBeInTheDocument();
  });
});
