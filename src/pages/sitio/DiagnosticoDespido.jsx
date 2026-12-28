import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import { publico } from '../../services/estudio';
import { mensajeError } from '../../services/api';
import { useCarga } from '../../hooks/useCarga';
import { useSeo } from '../../hooks/useSeo';
import { errorRespuesta, resumenDiagnostico } from '../../domain/diagnosticos';
import { Cargando, ErrorCarga } from '../../components/ui/Basicos';
import ErrorCampo from '../../components/ui/ErrorCampo';
import Spinner from '../../components/ui/Spinner';
import CampoMonto from '../../components/calculadoras/CampoMonto';
import ResultadoDiagnostico from '../../components/sitio/ResultadoDiagnostico';

const TIPO = 'despido';

export default function DiagnosticoDespido() {
  useSeo('/diagnostico/despido');
  const { state } = useLocation();
  const navegar = useNavigate();
  const { datos, cargando, error, recargar } = useCarga(() => publico.preguntasDiagnostico(TIPO), []);
  // El resultado queda en el historial del navegador: al volver desde "Cotizar" no se pierde nada
  const [respuestas, setRespuestas] = useState(state?.respuestas || {});
  const [resultado, setResultado] = useState(state?.resultado || null);
  const [paso, setPaso] = useState(0);
  const [aviso, setAviso] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const titulo = useRef(null);
  const montado = useRef(false);

  // Al cambiar de pregunta o mostrar el resultado, el foco y la vista van al comienzo
  useEffect(() => {
    if (!montado.current) { montado.current = true; return; }
    window.scrollTo(0, 0);
    titulo.current?.focus({ preventScroll: true });
  }, [paso, resultado]);

  if (cargando) return <Cargando />;
  if (error) return <div className="contenedor max-w-2xl py-16"><ErrorCarga mensaje={error} onReintentar={recargar} /></div>;

  const { preguntas, publicado } = datos;
  const pregunta = preguntas[paso];
  const ultima = paso === preguntas.length - 1;

  const responder = (valor) => {
    setRespuestas((r) => ({ ...r, [pregunta.id]: valor }));
    setAviso(null);
  };
  const alternar = (valor) => {
    const actuales = respuestas[pregunta.id] || [];
    responder(actuales.includes(valor) ? actuales.filter((v) => v !== valor) : [...actuales, valor]);
  };

  const terminar = async () => {
    setEnviando(true);
    try {
      const r = await publico.diagnosticar(TIPO, respuestas);
      navegar('.', { replace: true, state: { respuestas, resultado: r.resultado } });
      setResultado(r.resultado);
    } catch (err) {
      const conError = preguntas.findIndex((p) => p.id === err?.response?.data?.campo);
      if (conError >= 0) setPaso(conError);
      setAviso(mensajeError(err, 'No pudimos revisar tus respuestas. Intenta nuevamente.'));
    } finally {
      setEnviando(false);
    }
  };

  const avanzar = (e) => {
    e.preventDefault();
    const falta = errorRespuesta(pregunta, respuestas[pregunta.id]);
    setAviso(falta);
    if (falta) return;
    if (ultima) terminar();
    else setPaso(paso + 1);
  };

  const corregir = () => {
    navegar('.', { replace: true, state: { respuestas } });
    setResultado(null);
    setPaso(0);
  };

  const idTitulo = 'pregunta-titulo';
  return (
    <div className="contenedor max-w-3xl py-10 sm:py-12">
      {!publicado && (
        <p className="mb-6 rounded-lg bg-warning-50 px-4 py-3 text-sm text-warning-800">
          Borrador: solo lo ve el equipo. Se publica en Catálogo y ajustes, después de que un abogado revise las preguntas, los plazos y los precios.
        </p>
      )}
      {resultado ? (
        <div ref={titulo} tabIndex={-1}>
          <ResultadoDiagnostico
            resultado={resultado}
            haciaCotizar={{ descripcion: resumenDiagnostico(preguntas, respuestas), urgencia: resultado.urgencia, diagnostico: { tipo: TIPO, respuestas } }}
            onCorregir={corregir}
          />
        </div>
      ) : (
        <>
          {paso === 0 && (
            <div className="mb-8">
              <h1 className="font-heading text-3xl font-semibold text-primary-900 sm:text-4xl">Revisa tu despido en 2 minutos</h1>
              <p className="mt-2 text-secondary-600">Responde {preguntas.length} preguntas y sabrás hasta cuándo puedes demandar, qué documentos juntar y cuánto costaría. Gratis y sin registrarte.</p>
            </div>
          )}
          <p className="text-sm font-medium text-secondary-600">Pregunta {paso + 1} de {preguntas.length}</p>
          <progress className="sr-only" value={paso + 1} max={preguntas.length}>{paso + 1}</progress>
          <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary-200">
            <div className="h-full rounded-full bg-primary-600 transition-all motion-reduce:transition-none" style={{ width: `${((paso + 1) / preguntas.length) * 100}%` }} />
          </div>

          <form onSubmit={avanzar} noValidate className="mt-6">
            <h2 id={idTitulo} ref={titulo} tabIndex={-1} className="font-heading text-2xl font-semibold text-secondary-900">
              {pregunta.texto}
              {pregunta.opcional && <span className="ml-2 font-sans text-sm font-normal text-secondary-500">(opcional)</span>}
            </h2>
            {pregunta.ayuda && <p className="mt-1 text-sm text-secondary-600">{pregunta.ayuda}</p>}

            <div className="mt-5">
              {pregunta.opciones && (
                <div role={pregunta.tipo === 'opcion' ? 'radiogroup' : 'group'} aria-labelledby={idTitulo} className="grid gap-2.5">
                  {pregunta.opciones.map((o) => {
                    const varias = pregunta.tipo === 'varias';
                    const elegida = varias ? (respuestas[pregunta.id] || []).includes(o.valor) : respuestas[pregunta.id] === o.valor;
                    return (
                      <label key={o.valor} className={clsx('card flex cursor-pointer items-start gap-3 p-4 hover:border-primary-400', elegida && 'border-primary-600 bg-primary-50 ring-1 ring-primary-600')}>
                        <input
                          type={varias ? 'checkbox' : 'radio'} name={pregunta.id} className="mt-1" checked={elegida}
                          onChange={() => (varias ? alternar(o.valor) : responder(o.valor))}
                        />
                        <span>
                          <span className="font-medium text-secondary-900">{o.etiqueta}</span>
                          {o.ayuda && <span className="block text-sm text-secondary-600">{o.ayuda}</span>}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
              {pregunta.tipo === 'fecha' && (
                <input type="date" aria-labelledby={idTitulo} className={clsx('input sm:max-w-xs', aviso && 'input-error')} value={respuestas[pregunta.id] || ''} onChange={(e) => responder(e.target.value)} />
              )}
              {pregunta.tipo === 'monto' && (
                <div className="sm:max-w-xs">
                  <CampoMonto id={pregunta.id} etiqueta="Monto en pesos" valor={respuestas[pregunta.id]} onCambiar={responder} />
                </div>
              )}
            </div>
            {aviso && <div role="alert" className="mt-3"><ErrorCampo mensaje={aviso} /></div>}

            <div className="mt-8 flex justify-between gap-3">
              {paso > 0 ? <button type="button" className="btn-secondary" disabled={enviando} onClick={() => { setPaso(paso - 1); setAviso(null); }}>Atrás</button> : <span />}
              <button type="submit" className="btn-acento px-8" disabled={enviando}>
                {enviando && <Spinner className="h-4 w-4" />}{ultima ? 'Ver mi resultado' : 'Siguiente'}
              </button>
            </div>
          </form>
          <p className="mt-8 text-sm text-secondary-500">No guardamos tus respuestas, salvo que después decidas enviarnos tu caso.</p>
        </>
      )}
    </div>
  );
}
