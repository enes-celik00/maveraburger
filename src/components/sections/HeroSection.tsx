"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowRight, ChevronDown, Pause, Play, QrCode } from "lucide-react";
import { SignatureLine } from "@/components/signature";
import {
  MAVERA_M_SIGNATURE_PATH,
  MAVERA_M_VIEWBOX,
} from "@/components/signature/mavera-m-vector";
import { Container } from "@/components/ui/Container";
import { HERO_BEATS, HERO_VIDEO } from "@/data/burger-stages";
import { cn } from "@/lib/cn";
import { MAVERA_MOTION } from "@/lib/design-tokens";

const STAGE_WIDTH = 960;
const STAGE_HEIGHT = 800;
const INITIAL_DELAY_MS = 1000;
const HOLD_DURATION_MS = 30000;
const TRANSITION_HALF_MS = 210;
const STALL_RETRY_MS = 2500;
const STALL_FALLBACK_MS = 4800;

type CyclePhase =
  | "idle-delay"
  | "playing"
  | "holding"
  | "transitioning-out"
  | "transitioning-in"
  | "fallback";

const VERT_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAG_SHADER = `
  precision mediump float;
  uniform sampler2D u_tex;
  varying vec2 v_uv;
  // Un-premultiply #304536 matte + tighten dilated outer alpha rim on onions, fries & steam for #641F2B
  const vec3 MATTE_BG = vec3(47.0 / 255.0, 68.0 / 255.0, 55.0 / 255.0);
  const vec2 TEXEL = vec2(1.0 / 960.0, 1.0 / 1600.0);
  void main() {
    float rgbY = clamp(v_uv.y * 0.5, 0.5 / 1600.0, 799.5 / 1600.0);
    float alphaY = clamp(0.5 + v_uv.y * 0.5, 800.5 / 1600.0, 1599.5 / 1600.0);

    vec3 rgb = texture2D(u_tex, vec2(v_uv.x, rgbY)).rgb;
    float rawAlpha = texture2D(u_tex, vec2(v_uv.x, alphaY)).r;
    float effAlpha = rawAlpha;

    // Pull back ~0.55px dilated alpha rim on sharp edges without affecting soft steam (rawAlpha <= 0.35)
    if (rawAlpha > 0.35 && rawAlpha < 0.96) {
      float aL = texture2D(u_tex, vec2(v_uv.x - TEXEL.x, alphaY)).r;
      float aR = texture2D(u_tex, vec2(v_uv.x + TEXEL.x, alphaY)).r;
      float aT = texture2D(u_tex, vec2(v_uv.x, max(800.5 / 1600.0, alphaY - TEXEL.y))).r;
      float aB = texture2D(u_tex, vec2(v_uv.x, min(1599.5 / 1600.0, alphaY + TEXEL.y))).r;
      float aMin = min(min(aL, aR), min(aT, aB));
      effAlpha = rawAlpha * 0.45 + min(rawAlpha, aMin) * 0.55;
    }

    float alpha = clamp((effAlpha - 0.02) / 0.96, 0.0, 1.0);
    float matteDist = length(rgb - MATTE_BG);

    // Suppress #304536 green matte rim trapped inside dilated edge alpha (sharp + low-alpha matte dust)
    if (effAlpha > 0.25 && effAlpha < 0.97 && matteDist < 0.17 && rgb.g >= rgb.r - 0.025) {
      alpha *= smoothstep(0.04, 0.16, matteDist);
    } else if (effAlpha > 0.05 && effAlpha <= 0.25 && matteDist < 0.11 && rgb.g > rgb.r + 0.01) {
      alpha *= smoothstep(0.03, 0.11, matteDist);
    }

    // Un-premultiply using rawAlpha (the matte ratio encoded in the video), then rescale cleanly to tightened alpha
    vec3 rawFgPremul = max(rgb - (1.0 - rawAlpha) * MATTE_BG, vec3(0.0));
    float denom = max(rawAlpha, 0.05);
    vec3 fgStraight = clamp(rawFgPremul / denom, 0.0, 1.0);

    // Suppress dark/blackish YUV420p matte fringe on outer semi-transparent edges against #641F2B
    if (alpha > 0.002 && alpha < 0.85 && matteDist < 0.18) {
      float fgLuma = dot(fgStraight, vec3(0.299, 0.587, 0.114));
      if (fgLuma < 0.09) {
        alpha *= smoothstep(0.015, 0.09, fgLuma);
      }
    }

    // Clean residual YUV420p green spill on outer edges in straight color space before re-premultiplying
    if (alpha > 0.005 && alpha < 0.92) {
      float maxRB = max(fgStraight.r, fgStraight.b);
      if (fgStraight.g > maxRB + 0.006) {
        fgStraight.g = maxRB + (fgStraight.g - maxRB) * 0.10;
      }
    }

    vec3 fgPremul = min(fgStraight * alpha, vec3(alpha));
    gl_FragColor = vec4(fgPremul, alpha);
  }
`;

function initAlphaStageWebGL(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!gl) return null;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT_SHADER);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SHADER);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  return { gl, texture, program, vs, fs, buffer };
}

/**
 * Subtle organic #641F2B Mavera M signature anchored behind the left editorial text block
 * (tonally lifted via screen blending on the #641F2B hero canvas),
 * progressively filling left-to-right in exact sync with video playback progress.
 */
function HeroSignatureBackdrop({
  progress,
  staticMode = false,
}: {
  progress?: MotionValue<number>;
  staticMode?: boolean;
}) {
  if (staticMode || !progress) {
    return (
      <svg
        viewBox={MAVERA_M_VIEWBOX}
        fill="none"
        aria-hidden="true"
        className="pointer-events-none h-full w-full select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <path
          d={MAVERA_M_SIGNATURE_PATH}
          fill="#641F2B"
          fillOpacity={0.55}
          fillRule="evenodd"
          clipRule="evenodd"
        />
      </svg>
    );
  }

  return <AnimatedHeroSignatureSvg progress={progress} />;
}

function AnimatedHeroSignatureSvg({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const clipId = useId();
  const clipX = useTransform(progress, [0, 1], [-1110, 0]);

  return (
    <svg
      viewBox={MAVERA_M_VIEWBOX}
      fill="none"
      aria-hidden="true"
      className="pointer-events-none h-full w-full select-none"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <clipPath id={clipId}>
          <motion.path
            d="M-120 0 L1080 0 C1125 250, 1045 540, 1110 796 L-120 796 Z"
            style={{ x: clipX }}
          />
        </clipPath>
      </defs>

      {/* Subtle ghost track preserving the full M silhouette before fill completes */}
      <path
        d={MAVERA_M_SIGNATURE_PATH}
        fill="#641F2B"
        fillOpacity={0.1}
        fillRule="evenodd"
        clipRule="evenodd"
      />

      {/* Synchronized #641F2B M at refined tonal decorative opacity */}
      <path
        d={MAVERA_M_SIGNATURE_PATH}
        fill="#641F2B"
        fillOpacity={0.55}
        fillRule="evenodd"
        clipRule="evenodd"
        clipPath={`url(#${clipId})`}
      />
    </svg>
  );
}

/**
 * Static accessible hero fallback for visitors who prefer reduced motion.
 */
function ReducedMotionHero() {
  return (
    <section
      aria-label="Mavera Burger giriş"
      className="relative flex min-h-[calc(100svh-var(--header-height))] w-full items-center overflow-hidden bg-[#641F2B] bg-paper-grain py-10 text-mavera-cream sm:py-12 lg:py-8"
    >
      {/* Subtle static #641F2B background depth (gentle light lift behind burger, subtle edge depth) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 52% 58% at 70% 50%, rgba(122,41,55,0.64) 0%, rgba(100,31,43,0) 72%), radial-gradient(ellipse 118% 112% at 50% 50%, rgba(100,31,43,0) 58%, rgba(82,23,33,0.52) 100%)",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-3 z-10 flex h-[220px] w-[85%] max-w-[340px] items-center justify-start lg:inset-y-0 lg:left-[56px] lg:h-full lg:w-[46%] lg:max-w-[660px] lg:-translate-y-[26px]"
        style={{
          mixBlendMode: "screen",
          maskImage:
            "radial-gradient(ellipse 84% 78% at 38% 48%, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.94) 62%, transparent 98%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 84% 78% at 38% 48%, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.94) 62%, transparent 98%)",
        }}
      >
        <HeroSignatureBackdrop staticMode />
      </div>

      <Container className="relative z-20">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-5 text-left lg:col-span-5">
            <h1 className="mt-[37px] text-display font-bold text-mavera-cream lg:mt-[37px]">
              Lezzetin keşfedilmemiş hâli{" "}
              <span className="font-semibold italic text-mavera-mustard">
                Mavera&apos;da.
              </span>
            </h1>

            <SignatureLine mode="static" tone="mustard" className="h-7 w-10" />

            <p className="max-w-[38ch] text-subtitle text-mavera-cream/82">
              Susamlı üst ekmekle tamamlanan Mavera deneyimi.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <Link
                href="/menu"
                className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-mavera-mustard px-7 py-3 text-base font-semibold tracking-tight text-mavera-coffee transition-colors duration-200 hover:bg-[#d8aa38]"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                <span>Menüyü Keşfet</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/#hakkimizda"
                className="group inline-flex min-h-11 flex-col items-start justify-center px-1 py-2 text-sm font-medium text-mavera-cream/85 transition-colors hover:text-mavera-mustard"
              >
                <span>Hakkımızda</span>
                <SignatureLine
                  mode="hover"
                  tone="mustard"
                  retracted
                  className="mt-0.5 h-3.5 w-6"
                />
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center lg:col-span-7">
            <div className="relative aspect-[6/5] w-full max-w-[650px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse 46% 48% at 50% 48%, rgba(244,235,221,0.055) 0%, rgba(244,235,221,0.018) 46%, transparent 74%)",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[12%] left-1/2 h-[9%] w-[48%] -translate-x-1/2"
                style={{
                  background:
                    "radial-gradient(ellipse at center, rgba(22,14,9,0.44) 0%, rgba(58,36,24,0.16) 46%, transparent 74%)",
                }}
              />
              <Image
                src={HERO_VIDEO.fallbackImage}
                alt={HERO_VIDEO.fallbackAlt}
                fill
                priority
                sizes="(max-width: 1024px) 92vw, 650px"
                className="relative z-10 object-contain object-center"
              />
            </div>
          </div>
        </div>
      </Container>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-mavera-cream/18"
      />
    </section>
  );
}

/**
 * Mavera Editorial Restaurant Hero — Automatic Cinematic Product Showcase:
 * - Normal viewport height (zero scroll hijacking or pinning)
 * - Plays naturally 1s after ready, holds finished burger for 30s, then fades cleanly into next cycle
 * - WebGL alpha-matted burger stage seamlessly integrated onto #641F2B brand ground & synchronized M
 * - Pauses automatically when offscreen or tab is hidden, plus accessible Pause/Play control
 */
export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glCtxRef = useRef<ReturnType<typeof initAlphaStageWebGL>>(null);

  const phaseRef = useRef<CyclePhase>("idle-delay");
  const isVideoReadyRef = useRef(false);
  const isInViewRef = useRef(true);
  const isTabVisibleRef = useRef(true);
  const isUserPausedRef = useRef(false);
  const hasDrawnFrameRef = useRef(false);
  const useFallbackRef = useRef(false);

  const timerIdRef = useRef<number | null>(null);
  const timerStartedAtRef = useRef<number>(0);
  const remainingMsRef = useRef<number>(INITIAL_DELAY_MS);
  const rafIdRef = useRef<number | null>(null);
  const pendingRestartSeekRef = useRef(false);
  const lastDrawnVideoTimeRef = useRef<number>(-1);
  const lastProgressVideoTimeRef = useRef<number>(-1);
  const lastProgressPerfRef = useRef<number>(0);
  const stallRetryAttemptedRef = useRef(false);

  const [activeBeatIndex, setActiveBeatIndex] = useState(0);
  const [hasDrawnFrame, setHasDrawnFrame] = useState(false);
  const [canvasVisible, setCanvasVisible] = useState(true);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [useFallbackMedia, setUseFallbackMedia] = useState(false);

  const videoProgress = useMotionValue(0);
  const smoothProgress = useSpring(videoProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.2,
  });

  const clearCycleTimer = useCallback((deductElapsed: boolean) => {
    if (timerIdRef.current !== null) {
      window.clearTimeout(timerIdRef.current);
      timerIdRef.current = null;
      if (deductElapsed && timerStartedAtRef.current > 0) {
        const elapsed = performance.now() - timerStartedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
      }
      timerStartedAtRef.current = 0;
    }
  }, []);

  const stopFrameLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const drawCanvasFrame = useCallback((force = false) => {
    const video = videoRef.current;
    const glState = glCtxRef.current;
    if (!video || !glState || video.readyState < 2) return;

    const currentTime = video.currentTime;
    if (
      !force &&
      hasDrawnFrameRef.current &&
      Math.abs(currentTime - lastDrawnVideoTimeRef.current) <= 0.0005
    ) {
      return;
    }

    const { gl, texture } = glState;
    if (gl.isContextLost()) return;

    try {
      gl.viewport(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      lastDrawnVideoTimeRef.current = currentTime;
      if (!hasDrawnFrameRef.current) {
        hasDrawnFrameRef.current = true;
        setHasDrawnFrame(true);
      }
    } catch {
      // Transient iOS frame decode unavailability; next rAF retries safely
    }
  }, []);

  const syncProgressAndBeat = useCallback(
    (progressRatio: number) => {
      const clamped = Math.max(0, Math.min(1, progressRatio));
      videoProgress.set(clamped);

      const beatIdx = HERO_BEATS.findIndex(
        (b) => clamped >= b.range[0] && clamped < b.range[1]
      );
      const resolved = beatIdx === -1 ? HERO_BEATS.length - 1 : beatIdx;
      setActiveBeatIndex((prev) => (prev === resolved ? prev : resolved));
    },
    [videoProgress]
  );

  const activateStaticFallback = useCallback(() => {
    clearCycleTimer(false);
    stopFrameLoop();
    phaseRef.current = "fallback";
    useFallbackRef.current = true;
    setUseFallbackMedia(true);
    videoProgress.set(1);
    smoothProgress.jump(1);
    setActiveBeatIndex(HERO_BEATS.length - 1);
  }, [clearCycleTimer, smoothProgress, stopFrameLoop, videoProgress]);

  const syncEnvironmentRef = useRef<() => void>(() => {});

  const startFrameLoop = useCallback(() => {
    stopFrameLoop();
    const video = videoRef.current;
    if (!video) return;

    lastProgressVideoTimeRef.current = video.currentTime;
    lastProgressPerfRef.current = performance.now();
    stallRetryAttemptedRef.current = false;

    const tick = () => {
      if (
        phaseRef.current !== "playing" ||
        !isInViewRef.current ||
        !isTabVisibleRef.current ||
        isUserPausedRef.current
      ) {
        return;
      }

      const now = performance.now();
      const ct = video.currentTime;

      if (Math.abs(ct - lastProgressVideoTimeRef.current) > 0.001) {
        lastProgressVideoTimeRef.current = ct;
        lastProgressPerfRef.current = now;
        stallRetryAttemptedRef.current = false;
      } else {
        const stalledMs = now - lastProgressPerfRef.current;
        if (stalledMs >= STALL_FALLBACK_MS) {
          activateStaticFallback();
          return;
        }
        if (
          stalledMs >= STALL_RETRY_MS &&
          !stallRetryAttemptedRef.current &&
          video.paused
        ) {
          stallRetryAttemptedRef.current = true;
          const retry = video.play();
          if (retry && typeof retry.catch === "function") {
            retry.catch(() => {
              activateStaticFallback();
            });
          }
        }
      }

      drawCanvasFrame(false);
      const duration =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : HERO_VIDEO.durationSeconds;
      syncProgressAndBeat(ct / duration);

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [activateStaticFallback, drawCanvasFrame, stopFrameLoop, syncProgressAndBeat]);

  const startVideoPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    phaseRef.current = "playing";
    video.playbackRate = 1;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (phaseRef.current === "playing") {
            startFrameLoop();
          }
        })
        .catch(() => {
          // Autoplay blocked by browser policy -> show completed final burger safely
          activateStaticFallback();
        });
    } else {
      startFrameLoop();
    }
  }, [activateStaticFallback, startFrameLoop]);

  const finishRestartAndPlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || phaseRef.current !== "transitioning-in") return;

    pendingRestartSeekRef.current = false;
    drawCanvasFrame(true);
    videoProgress.set(0);
    smoothProgress.jump(0);
    setActiveBeatIndex(0);
    setCanvasVisible(true);

    clearCycleTimer(false);
    timerStartedAtRef.current = performance.now();
    remainingMsRef.current = TRANSITION_HALF_MS;
    timerIdRef.current = window.setTimeout(() => {
      timerIdRef.current = null;
      if (
        !isInViewRef.current ||
        !isTabVisibleRef.current ||
        isUserPausedRef.current
      ) {
        phaseRef.current = "idle-delay";
        remainingMsRef.current = 0;
        return;
      }
      startVideoPlayback();
    }, TRANSITION_HALF_MS);
  }, [
    clearCycleTimer,
    drawCanvasFrame,
    smoothProgress,
    startVideoPlayback,
    videoProgress,
  ]);

  const beginRestartTransition = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    clearCycleTimer(false);
    stopFrameLoop();
    phaseRef.current = "transitioning-out";
    setCanvasVisible(false);

    timerStartedAtRef.current = performance.now();
    remainingMsRef.current = TRANSITION_HALF_MS;
    timerIdRef.current = window.setTimeout(() => {
      timerIdRef.current = null;
      phaseRef.current = "transitioning-in";
      pendingRestartSeekRef.current = true;
      video.pause();
      if (video.currentTime <= 0.02) {
        finishRestartAndPlay();
      } else {
        video.currentTime = 0.001;
      }
    }, TRANSITION_HALF_MS);
  }, [clearCycleTimer, finishRestartAndPlay, stopFrameLoop]);

  const syncEnvironment = useCallback(() => {
    if (prefersReducedMotion || useFallbackRef.current) return;

    const canRun =
      isInViewRef.current &&
      isTabVisibleRef.current &&
      !isUserPausedRef.current;

    const video = videoRef.current;

    if (!canRun) {
      clearCycleTimer(
        phaseRef.current === "idle-delay" || phaseRef.current === "holding"
      );
      stopFrameLoop();
      if (video && !video.paused) {
        video.pause();
      }
      return;
    }

    if (!isVideoReadyRef.current || !video) return;

    if (phaseRef.current === "idle-delay") {
      if (timerIdRef.current === null) {
        const delay = Math.max(0, remainingMsRef.current);
        timerStartedAtRef.current = performance.now();
        timerIdRef.current = window.setTimeout(() => {
          timerIdRef.current = null;
          remainingMsRef.current = 0;
          startVideoPlayback();
        }, delay);
      }
      return;
    }

    if (phaseRef.current === "playing") {
      startVideoPlayback();
      return;
    }

    if (phaseRef.current === "holding") {
      if (timerIdRef.current === null) {
        const holdLeft = Math.max(0, remainingMsRef.current);
        timerStartedAtRef.current = performance.now();
        timerIdRef.current = window.setTimeout(() => {
          timerIdRef.current = null;
          remainingMsRef.current = 0;
          beginRestartTransition();
        }, holdLeft);
      }
      return;
    }

    if (phaseRef.current === "transitioning-out") {
      beginRestartTransition();
    }
  }, [
    beginRestartTransition,
    clearCycleTimer,
    prefersReducedMotion,
    startVideoPlayback,
    stopFrameLoop,
  ]);

  useEffect(() => {
    syncEnvironmentRef.current = syncEnvironment;
  }, [syncEnvironment]);

  const handleVideoReady = useCallback(() => {
    const video = videoRef.current;
    if (
      !video ||
      video.readyState < 2 ||
      !Number.isFinite(video.duration) ||
      video.duration <= 0
    ) {
      return;
    }

    if (!isVideoReadyRef.current) {
      isVideoReadyRef.current = true;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.pause();
      drawCanvasFrame(true);
      remainingMsRef.current = INITIAL_DELAY_MS;
      phaseRef.current = "idle-delay";
      syncEnvironmentRef.current();
    }
  }, [drawCanvasFrame]);

  const handleVideoEnded = useCallback(() => {
    const video = videoRef.current;
    if (!video || phaseRef.current !== "playing") return;

    stopFrameLoop();
    video.pause();
    drawCanvasFrame(true);
    syncProgressAndBeat(1);

    phaseRef.current = "holding";
    remainingMsRef.current = HOLD_DURATION_MS;
    syncEnvironmentRef.current();
  }, [drawCanvasFrame, stopFrameLoop, syncProgressAndBeat]);

  const handleVideoSeeked = useCallback(() => {
    drawCanvasFrame(true);
    if (pendingRestartSeekRef.current && phaseRef.current === "transitioning-in") {
      finishRestartAndPlay();
    }
  }, [drawCanvasFrame, finishRestartAndPlay]);

  const toggleUserPause = useCallback(() => {
    if (useFallbackRef.current) return;
    const nextPaused = !isUserPausedRef.current;
    isUserPausedRef.current = nextPaused;
    setIsUserPaused(nextPaused);
    syncEnvironmentRef.current();
  }, []);

  const retryPlaybackFromGesture = useCallback(() => {
    const video = videoRef.current;
    clearCycleTimer(false);
    stopFrameLoop();

    if (!glCtxRef.current && canvasRef.current) {
      const rebuilt = initAlphaStageWebGL(canvasRef.current);
      if (!rebuilt) {
        activateStaticFallback();
        return;
      }
      glCtxRef.current = rebuilt;
    }

    if (!video) {
      activateStaticFallback();
      return;
    }

    useFallbackRef.current = false;
    isVideoReadyRef.current = true;
    isUserPausedRef.current = false;
    lastDrawnVideoTimeRef.current = -1;
    remainingMsRef.current = 0;
    phaseRef.current = "playing";
    setIsUserPaused(false);
    setCanvasVisible(true);
    setUseFallbackMedia(false);
    setActiveBeatIndex(0);
    videoProgress.set(0);
    smoothProgress.jump(0);

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    try {
      video.currentTime = 0;
    } catch {}
    video.playbackRate = 1;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          startFrameLoop();
        })
        .catch(() => {
          activateStaticFallback();
        });
    } else {
      startFrameLoop();
    }
  }, [
    activateStaticFallback,
    clearCycleTimer,
    smoothProgress,
    startFrameLoop,
    stopFrameLoop,
    videoProgress,
  ]);

  // Initialize WebGL context, iOS inline video flags, IntersectionObserver, Visibility & BFCache listeners
  useEffect(() => {
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    // Enforce muted/playsInline attributes directly on DOM element for strict iOS Safari policies
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    const glState = initAlphaStageWebGL(canvas);
    if (!glState) {
      queueMicrotask(() => activateStaticFallback());
      return;
    }
    glCtxRef.current = glState;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      activateStaticFallback();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    // Ensure cached routes or BFCache returns load fresh decodeable frame state
    isVideoReadyRef.current = false;
    lastDrawnVideoTimeRef.current = -1;
    if (video.readyState >= 2) {
      handleVideoReady();
    } else {
      video.load();
    }

    isTabVisibleRef.current = !document.hidden;

    const handleVisibilityChange = () => {
      isTabVisibleRef.current = !document.hidden;
      syncEnvironmentRef.current();
    };

    const handlePageShow = () => {
      isTabVisibleRef.current = !document.hidden;
      if (video.readyState >= 2 && !isVideoReadyRef.current) {
        handleVideoReady();
      } else {
        syncEnvironmentRef.current();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewRef.current = entry.isIntersecting;
        syncEnvironmentRef.current();
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pageshow", handlePageShow);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      clearCycleTimer(false);
      stopFrameLoop();
      if (!video.paused) {
        video.pause();
      }
      isVideoReadyRef.current = false;
      const { gl, texture, program, vs, fs, buffer } = glState;
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      glCtxRef.current = null;
    };
  }, [
    activateStaticFallback,
    clearCycleTimer,
    handleVideoReady,
    prefersReducedMotion,
    stopFrameLoop,
  ]);

  if (prefersReducedMotion) {
    return <ReducedMotionHero />;
  }

  const activeBeat = HERO_BEATS[activeBeatIndex];

  return (
    <section
      ref={sectionRef}
      aria-label="Mavera Burger otomatik sinematik ürün sunumu"
      className="relative flex min-h-[calc(100svh-var(--header-height))] w-full flex-col justify-between overflow-hidden bg-[#641F2B] bg-paper-grain text-mavera-cream"
    >
      {/* Subtle Static #641F2B Depth — soft light lift behind burger stage & gentle outer edge grounding */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_44%_at_50%_54%,rgba(122,41,55,0.64)_0%,rgba(100,31,43,0)_72%)] lg:bg-[radial-gradient(ellipse_50%_58%_at_70%_50%,rgba(122,41,55,0.64)_0%,rgba(100,31,43,0)_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 118% 112% at 50% 50%, rgba(100,31,43,0) 58%, rgba(82,23,33,0.52) 100%)",
        }}
      />

      {/* Restrained Coffee Grounding Depth along very bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-35"
        style={{
          background:
            "linear-gradient(180deg, rgba(58,36,24,0) 0%, rgba(58,36,24,0.3) 100%)",
        }}
      />

      {/* Layer 2: Subtle #641F2B Organic Mavera M Signature synchronized behind left editorial copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-3 z-10 flex h-[220px] w-[85%] max-w-[340px] items-center justify-start lg:inset-y-0 lg:left-[56px] lg:h-full lg:w-[46%] lg:max-w-[660px] lg:-translate-y-[26px]"
        style={{
          mixBlendMode: "screen",
          maskImage:
            "radial-gradient(ellipse 84% 78% at 38% 48%, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.94) 62%, transparent 98%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 84% 78% at 38% 48%, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.94) 62%, transparent 98%)",
        }}
      >
        <HeroSignatureBackdrop progress={smoothProgress} />
      </div>

      {/* Main Asymmetric Editorial Composition */}
      <Container className="relative z-20 flex flex-1 flex-col justify-between pt-4 pb-3.5 sm:pt-5 sm:pb-4 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-8">
        {/* LEFT EDITORIAL COLUMN — F-Pattern Hierarchy */}
        <div className="flex shrink-0 flex-col items-start text-left lg:col-span-5 lg:justify-center">
          <div className="flex min-h-[17px] w-full items-baseline justify-end gap-2 lg:hidden">
            <span className="font-display text-xs italic tabular-nums text-mavera-cream/70">
              {activeBeat.stepLabel} / 0{HERO_BEATS.length}
            </span>
          </div>

          <h1 className="mt-2 font-display text-[1.6rem] font-bold leading-[1.06] tracking-[-0.02em] text-mavera-cream sm:mt-2.5 sm:text-[2.1rem] lg:mt-[33px] lg:text-[2.85rem] xl:text-[3.45rem]">
            Lezzetin keşfedilmemiş hâli{" "}
            <span className="font-semibold italic text-mavera-mustard">
              Mavera&apos;da.
            </span>
          </h1>

          <div className="mt-4 hidden lg:block">
            <SignatureLine
              mode="scroll"
              tone="mustard"
              progress={smoothProgress}
              className="h-7 w-10"
            />
          </div>

          <div className="mt-2.5 w-full border-l border-mavera-mustard/50 pl-3 lg:mt-5 lg:border-l-0 lg:pl-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeBeat.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{
                  duration: MAVERA_MOTION.chapterDuration,
                  ease: MAVERA_MOTION.ease,
                }}
                className="min-h-[38px] sm:min-h-[42px] lg:min-h-[68px]"
              >
                <p className="font-display text-[0.95rem] font-medium leading-snug text-mavera-cream sm:text-lg lg:text-[1.22rem]">
                  <span className="mr-2 hidden font-display text-xs italic tabular-nums text-mavera-mustard/90 lg:inline">
                    {activeBeat.stepLabel}
                  </span>
                  <span
                    className={
                      activeBeat.isFinal ? "italic text-mavera-mustard" : undefined
                    }
                  >
                    {activeBeat.headline}
                  </span>
                </p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-mavera-cream/74 sm:text-xs lg:mt-1 lg:max-w-[38ch] lg:text-[0.92rem] lg:leading-relaxed">
                  {activeBeat.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Desktop Primary CTA & Secondary Link */}
          <div className="mt-7 hidden w-full flex-col gap-6 lg:flex">
            <div className="flex flex-wrap items-center gap-6">
              <Link
                href="/menu"
                className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-mavera-mustard px-7 py-3 text-base font-semibold tracking-tight text-mavera-coffee transition-colors duration-200 hover:bg-[#d8aa38]"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                <span>Menüyü Keşfet</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="/#hakkimizda"
                className="group inline-flex min-h-11 flex-col items-start justify-center py-1 text-sm font-medium text-mavera-cream/85 transition-colors hover:text-mavera-mustard"
              >
                <span>Hakkımızda</span>
                <SignatureLine
                  mode="hover"
                  tone="mustard"
                  retracted
                  className="mt-0.5 h-3.5 w-6"
                />
              </Link>
            </div>

            <div className="flex items-center gap-3.5 border-t border-mavera-cream/12 pt-4 text-xs text-mavera-cream/65">
              <span className="font-display italic tabular-nums">
                {activeBeat.stepLabel} / 0{HERO_BEATS.length}
              </span>
              <span aria-hidden="true" className="h-3 w-px bg-mavera-cream/20" />
              <span className="tracking-wide text-mavera-cream/72">
                {activeBeat.chapterName}
              </span>

              <>
                <span aria-hidden="true" className="h-3 w-px bg-mavera-cream/20" />
                <button
                  type="button"
                  onClick={
                    useFallbackMedia ? retryPlaybackFromGesture : toggleUserPause
                  }
                  aria-pressed={useFallbackMedia ? undefined : isUserPaused}
                  aria-label={
                    useFallbackMedia
                      ? "Animasyonu başlat"
                      : isUserPaused
                        ? "Animasyonu devam ettir"
                        : "Animasyonu duraklat"
                  }
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-medium text-mavera-cream/78 transition-colors hover:text-mavera-mustard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mavera-mustard"
                >
                  {useFallbackMedia || isUserPaused ? (
                    <Play className="h-3 w-3 text-mavera-mustard" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3 w-3 text-mavera-mustard/85" aria-hidden="true" />
                  )}
                  <span>
                    {useFallbackMedia
                      ? "Animasyonu Başlat"
                      : isUserPaused
                        ? "Devam Et"
                        : "Duraklat"}
                  </span>
                </button>
              </>

              <a
                href="#hakkimizda"
                className="ml-auto inline-flex shrink-0 items-center gap-1 text-[11px] font-medium tracking-wide text-mavera-cream/72 transition-colors hover:text-mavera-mustard"
              >
                <span>Keşfet</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* RIGHT VIDEO STAGE — Preserved Position, Size & WebGL Alpha Integration */}
        <div className="relative flex flex-1 w-full items-center justify-center overflow-hidden py-1 lg:col-span-7 lg:h-full lg:py-4 lg:pl-4">
          <div className="relative flex aspect-[10/9] w-full max-h-[min(92vw,49svh)] items-center justify-center sm:aspect-[6/5] sm:max-h-[min(84vw,53svh)] lg:max-h-[76svh] lg:max-w-[650px]">
            {/* Subtle natural studio ambient light behind the burger */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 46% 48% at 50% 48%, rgba(244,235,221,0.055) 0%, rgba(244,235,221,0.018) 46%, transparent 74%)",
              }}
            />

            {/* Controlled soft grounding shadow beneath the bottom bun */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute bottom-[12%] left-1/2 h-[9%] w-[48%] -translate-x-1/2 transition-opacity duration-500",
                activeBeat.isFinal ? "opacity-100" : "opacity-80"
              )}
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(22,14,9,0.44) 0%, rgba(58,36,24,0.16) 46%, transparent 74%)",
              }}
            />

            {useFallbackMedia && (
              <Image
                src={HERO_VIDEO.fallbackImage}
                alt={HERO_VIDEO.fallbackAlt}
                fill
                priority
                sizes="(max-width: 1024px) 92vw, 650px"
                className="relative z-20 object-contain object-center"
              />
            )}

            {/* Instant transparent first-frame poster before video texture decodes */}
            {!useFallbackMedia && !hasDrawnFrame && (
              <Image
                src={HERO_VIDEO.posterImage}
                alt=""
                fill
                preload
                fetchPriority="high"
                sizes="(max-width: 1024px) 92vw, 650px"
                className="pointer-events-none relative z-10 select-none object-contain object-center"
              />
            )}

            {/* Video source sized identically behind canvas (kept mounted for trusted gesture replay & iOS visibility) */}
            <video
              ref={videoRef}
              src={HERO_VIDEO.alphaSrc}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
              onLoadedData={() => {
                handleVideoReady();
                drawCanvasFrame(false);
              }}
              onCanPlay={() => {
                handleVideoReady();
                drawCanvasFrame(false);
              }}
              onPlaying={() => {
                if (phaseRef.current === "playing") {
                  lastProgressPerfRef.current = performance.now();
                }
              }}
              onSeeked={handleVideoSeeked}
              onEnded={handleVideoEnded}
              onError={activateStaticFallback}
              className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-contain object-center opacity-[0.004]"
            />

            <canvas
              ref={canvasRef}
              width={STAGE_WIDTH}
              height={STAGE_HEIGHT}
              role="img"
              aria-label="Mavera Burger katman katman hazırlanış animasyonu"
              className={cn(
                "pointer-events-none relative z-10 h-full w-full select-none object-contain object-center transition-opacity duration-[210ms] ease-out",
                !useFallbackMedia && hasDrawnFrame && canvasVisible
                  ? "opacity-100"
                  : "opacity-0"
              )}
            />
          </div>
        </div>

        {/* MOBILE BOTTOM BAR — Signature + Pause/Play + Hakkımızda + Immediate QR Menu CTA */}
        <div className="flex shrink-0 flex-col gap-2 pt-1 lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <SignatureLine
              mode="scroll"
              tone="mustard"
              progress={smoothProgress}
              className="h-5 w-7 shrink-0"
            />
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <button
                type="button"
                onClick={
                  useFallbackMedia ? retryPlaybackFromGesture : toggleUserPause
                }
                aria-pressed={useFallbackMedia ? undefined : isUserPaused}
                aria-label={
                  useFallbackMedia
                    ? "Animasyonu başlat"
                    : isUserPaused
                      ? "Animasyonu devam ettir"
                      : "Animasyonu duraklat"
                }
                className="inline-flex min-h-8 items-center gap-1 rounded-full px-1.5 py-1 text-[11px] font-medium text-mavera-cream/80 transition-colors hover:text-mavera-mustard"
              >
                {useFallbackMedia || isUserPaused ? (
                  <Play className="h-3 w-3 text-mavera-mustard" aria-hidden="true" />
                ) : (
                  <Pause className="h-3 w-3 text-mavera-mustard/85" aria-hidden="true" />
                )}
                <span>
                  {useFallbackMedia
                    ? "Başlat"
                    : isUserPaused
                      ? "Devam Et"
                      : "Duraklat"}
                </span>
              </button>
              <Link
                href="/#hakkimizda"
                className="inline-flex min-h-8 items-center px-1 text-[11px] font-medium text-mavera-cream/82 transition-colors hover:text-mavera-mustard"
              >
                Hakkımızda
              </Link>
              <a
                href="#hakkimizda"
                className="inline-flex min-h-8 items-center gap-1 text-[11px] font-medium text-mavera-cream/75 transition-colors hover:text-mavera-mustard"
              >
                <span>Keşfet</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex items-center justify-start">
            <Link
              href="/menu"
              className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-mavera-mustard px-4.5 py-2.5 text-xs font-semibold tracking-tight text-mavera-coffee transition-colors hover:bg-[#d8aa38] sm:px-5 sm:text-sm"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
              <span>Menüyü Keşfet</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Container>

      {/* Quiet Editorial Transition Edge to Cream BrandIntroSection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-px bg-mavera-cream/18"
      />
    </section>
  );
}
