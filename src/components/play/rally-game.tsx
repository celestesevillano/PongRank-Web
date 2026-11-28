import { Pause, Play, RotateCcw, X } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { LandingButton } from '@/components/landing/landing-button';
import {
  BALL_R,
  CPU_Y,
  H,
  PADDLE_HALF,
  PADDLE_THICK,
  START_SPEED,
  USER_Y,
  W,
  clampPaddle,
  cpuSpeed,
  serveBall,
  stepBall,
  type Ball,
} from '@/lib/rally-physics';

type Phase = 'ready' | 'playing' | 'paused' | 'over';

const KEY_SPEED = 330;

/* Los colores de la marca, tal cual los usa el resto de la pagina. */
const COLOR = {
  table: '#2457a7',
  tableDark: '#1c4482',
  line: 'rgba(255,255,255,0.85)',
  net: 'rgba(255,255,255,0.95)',
  ball: '#e8690d',
  user: '#c8372e',
  cpu: '#20252b',
};

function draw(ctx: CanvasRenderingContext2D, scale: number, ball: Ball, userX: number, cpuX: number) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = COLOR.table;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = COLOR.tableDark;
  ctx.fillRect(0, 0, W, 4);
  ctx.fillRect(0, H - 4, W, 4);

  ctx.strokeStyle = COLOR.line;
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 6, W - 12, H - 12);
  ctx.beginPath();
  ctx.moveTo(W / 2, 6);
  ctx.lineTo(W / 2, H - 6);
  ctx.lineWidth = 1;
  ctx.stroke();

  // red
  ctx.fillStyle = COLOR.net;
  ctx.fillRect(0, H / 2 - 2, W, 4);
  ctx.fillStyle = 'rgba(32,37,43,0.35)';
  ctx.fillRect(0, H / 2 + 2, W, 2);

  const paddle = (x: number, y: number, color: string) => {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x - PADDLE_HALF + 2, y - PADDLE_THICK / 2 + 3, PADDLE_HALF * 2, PADDLE_THICK);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x - PADDLE_HALF, y - PADDLE_THICK / 2, PADDLE_HALF * 2, PADDLE_THICK, 4);
    ctx.fill();
  };
  paddle(cpuX, CPU_Y, COLOR.cpu);
  paddle(userX, USER_Y, COLOR.user);

  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.arc(ball.x + 2, ball.y + 3, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLOR.ball;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
  ctx.fill();
}

type Props = { onClose: () => void };

/**
 * Minijuego recreativo. Todo el estado de la simulacion vive en referencias
 * y se pinta en un lienzo con requestAnimationFrame; React solo se entera
 * de los cambios de fase y de las devoluciones, nunca de cada fotograma.
 * No guarda nada ni llama a la red.
 */
export function RallyGame({ onClose }: Props) {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const ball = useRef<Ball>(serveBall());
  const userX = useRef(W / 2);
  const cpuX = useRef(W / 2);
  const cpuError = useRef(0);
  const phaseRef = useRef<Phase>('ready');
  const returnsRef = useRef(0);
  const keys = useRef({ left: false, right: false });
  const scaleRef = useRef(1);

  const [phase, setPhaseState] = useState<Phase>('ready');
  const [returns, setReturns] = useState(0);
  const [best, setBest] = useState(0);
  const [status, setStatus] = useState('');

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) draw(ctx, scaleRef.current, ball.current, userX.current, cpuX.current);
  }, []);

  const reset = useCallback(() => {
    ball.current = serveBall(START_SPEED, Math.random());
    userX.current = W / 2;
    cpuX.current = W / 2;
    cpuError.current = 0;
    returnsRef.current = 0;
    setReturns(0);
    paint();
  }, [paint]);

  const start = useCallback(() => {
    if (phaseRef.current === 'over') reset();
    setPhase('playing');
    setStatus('Juego en marcha');
  }, [reset, setPhase]);

  const pause = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    setPhase('paused');
    setStatus('Juego en pausa');
  }, [setPhase]);

  const restart = useCallback(() => {
    reset();
    setPhase('playing');
    setStatus('Juego reiniciado');
  }, [reset, setPhase]);

  // Apertura del dialogo nativo: gestiona foco, Escape y el fondo inerte.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    // Al desmontar, el navegador cierra y retira el dialogo por si solo.
  }, []);

  // Tamaño del lienzo (nitido en pantallas de alta densidad).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ajustar = () => {
      const ancho = canvas.clientWidth;
      if (ancho === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(ancho * dpr);
      canvas.height = Math.round((ancho * H * dpr) / W);
      scaleRef.current = (ancho * dpr) / W;
      paint();
    };
    ajustar();
    const observador = new ResizeObserver(ajustar);
    observador.observe(canvas);
    return () => observador.disconnect();
  }, [paint]);

  // Bucle de simulacion: tiempo transcurrido, sin estado de React por fotograma.
  useEffect(() => {
    let id = 0;
    let anterior = 0;

    const fotograma = (ahora: number) => {
      id = requestAnimationFrame(fotograma);
      const dt = Math.min((ahora - anterior) / 1000, 0.05);
      anterior = ahora;
      if (phaseRef.current !== 'playing' || dt <= 0) return;

      const dir = (keys.current.right ? 1 : 0) - (keys.current.left ? 1 : 0);
      if (dir !== 0) userX.current = clampPaddle(userX.current + dir * KEY_SPEED * dt);

      const b = ball.current;
      const meta = b.vy < 0 ? clampPaddle(b.x + cpuError.current) : W / 2;
      const paso = cpuSpeed(returnsRef.current) * dt;
      const falta = meta - cpuX.current;
      cpuX.current = clampPaddle(cpuX.current + Math.max(-paso, Math.min(paso, falta)));

      const r = stepBall(b, dt, userX.current, cpuX.current);
      if (r.userReturn) {
        returnsRef.current += 1;
        setReturns(returnsRef.current);
        const margen = Math.min(PADDLE_HALF * (0.5 + returnsRef.current * 0.04), PADDLE_HALF * 1.6);
        cpuError.current = (Math.random() * 2 - 1) * margen;
      }
      if (r.cpuMissed) {
        ball.current = serveBall(Math.max(START_SPEED, b.speed * 0.9), Math.random());
      }
      if (r.lost) {
        const total = returnsRef.current;
        setBest((m) => Math.max(m, total));
        setPhase('over');
        setStatus(`Fin del intercambio. Devoluciones consecutivas: ${total}`);
      }
      paint();
    };

    id = requestAnimationFrame((t) => {
      anterior = t;
      id = requestAnimationFrame(fotograma);
    });

    // Una pestaña oculta pausa el juego.
    const alCambiarVisibilidad = () => {
      if (document.hidden) pause();
    };
    document.addEventListener('visibilitychange', alCambiarVisibilidad);

    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);
    };
  }, [paint, pause, setPhase]);

  // Teclado: flechas o A/D para mover; P o Espacio (sobre la mesa) para pausar.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const alBajar = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') keys.current.left = true;
      else if (k === 'arrowright' || k === 'd') keys.current.right = true;
      else if (k === 'p' || (k === ' ' && e.target === canvasRef.current)) {
        if (phaseRef.current === 'playing') pause();
        else if (phaseRef.current === 'paused' || phaseRef.current === 'ready') start();
      } else return;
      if (k.startsWith('arrow') || k === ' ') e.preventDefault();
    };
    const alSoltar = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') keys.current.left = false;
      if (k === 'arrowright' || k === 'd') keys.current.right = false;
    };
    const alPerderFoco = () => {
      keys.current.left = false;
      keys.current.right = false;
    };
    dialog.addEventListener('keydown', alBajar);
    dialog.addEventListener('keyup', alSoltar);
    window.addEventListener('blur', alPerderFoco);
    return () => {
      dialog.removeEventListener('keydown', alBajar);
      dialog.removeEventListener('keyup', alSoltar);
      window.removeEventListener('blur', alPerderFoco);
    };
  }, [pause, start]);

  // Raton y dedo: la paleta sigue al puntero dentro del lienzo.
  const mover = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    userX.current = clampPaddle(((e.clientX - rect.left) / rect.width) * W);
    if (phaseRef.current !== 'playing') paint();
  };

  const jugando = phase === 'playing';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={onClose}
      className="pop-in m-auto w-[min(94vw,26rem)] max-h-[96dvh] overflow-y-auto rounded-2xl border border-line bg-surface p-4 text-ink shadow-overlay backdrop:bg-black/70 sm:p-5 [&:not([open])]:hidden"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id={titleId} className="text-lg font-bold">Juega un punto</h2>
          <p className="mt-0.5 inline-block rounded-full border border-accent-line bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold tracking-[0.06em] text-accent-strong uppercase">
            Minijuego recreativo
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Salir del minijuego"
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors duration-200 hover:bg-sunken hover:text-ink"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>

      <p id={descId} className="mt-2 text-[13px] leading-snug text-muted">
        No afecta tu rating, no registra partidas y no envía nada: es solo para jugar un rato.
      </p>

      <div className="relative mx-auto mt-3 w-full max-w-[19rem] overflow-hidden rounded-xl border border-line shadow-card">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="img"
          aria-label="Mesa de tenis de mesa vista desde arriba. Mueve tu paleta roja, abajo, para devolver la pelota."
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            mover(e);
          }}
          onPointerMove={mover}
          className="block aspect-[300/420] w-full cursor-none touch-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        />

        {phase !== 'playing' && (
          <div className="absolute inset-0 grid place-items-center bg-black/60 p-4 text-center text-white">
            {phase === 'ready' && (
              <div>
                <p className="text-[15px] font-bold">Cómo jugar</p>
                <ul className="mt-2 space-y-1 text-[13px] leading-snug text-white/90">
                  <li>Mueve el mouse o arrastra el dedo sobre la mesa.</li>
                  <li>Con teclado: flechas ← → o A / D.</li>
                  <li>Devuelve la pelota las veces que puedas.</li>
                  <li>P o Espacio pausan.</li>
                </ul>
                <LandingButton onClick={start} icon={Play} className="mt-4">Empezar</LandingButton>
              </div>
            )}
            {phase === 'paused' && (
              <div>
                <p className="text-[17px] font-bold">En pausa</p>
                <LandingButton onClick={start} icon={Play} className="mt-3">Continuar</LandingButton>
              </div>
            )}
            {phase === 'over' && (
              <div>
                <p className="text-[13px] font-semibold tracking-[0.08em] uppercase text-white/80">Se te escapó</p>
                <p className="tnum mt-1 text-[44px] leading-none font-extrabold">{returns}</p>
                <p className="mt-1 text-[13px] text-white/90">
                  {returns === 1 ? 'devolución consecutiva' : 'devoluciones consecutivas'}
                </p>
                <LandingButton onClick={restart} icon={RotateCcw} className="mt-4">Repetir</LandingButton>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between text-[14px]">
        <p>
          Devoluciones: <strong className="tnum">{returns}</strong>
        </p>
        <p className="text-muted">
          Tu mejor racha aquí: <strong className="tnum text-ink">{best}</strong>
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {jugando ? (
          <LandingButton variant="secondary" onClick={pause} icon={Pause}>Pausar</LandingButton>
        ) : (
          <LandingButton variant="secondary" onClick={start} icon={Play}>
            {phase === 'over' ? 'Jugar otra vez' : phase === 'paused' ? 'Continuar' : 'Iniciar'}
          </LandingButton>
        )}
        <LandingButton variant="secondary" onClick={restart} icon={RotateCcw}>Reiniciar</LandingButton>
        <LandingButton variant="ghost" onClick={onClose} icon={X}>Salir</LandingButton>
      </div>

      {/* Solo cambios de estado, nunca fotogramas. */}
      <p role="status" aria-live="polite" className="sr-only">{status}</p>
    </dialog>
  );
}
