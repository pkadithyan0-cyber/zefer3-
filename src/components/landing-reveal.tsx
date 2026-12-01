'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ChevronDown, ArrowUpRight } from 'lucide-react';import Link from 'next/link';

export function LandingReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const targetTime = useRef(0);
  const seekFrame = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 30, mass: 0.25, restDelta: 0.001 });
  const [ready, setReady] = useState(false);
  const [duration, setDuration] = useState(0);
  const clipPath = useTransform(smoothProgress, [0, 0.8, 0.93, 1], ['inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 76% 0%)', 'inset(0% 0% 100% 0%)']);
  const scale = useTransform(smoothProgress, [0, 0.8], [1, 1.08]);
  const captionOpacity = useTransform(smoothProgress, [0.72, 0.8, 0.88, 1], [0, 1, 1, 1]);
  const hintOpacity = useTransform(smoothProgress, [0, 0.08, 0.18], [1, 1, 0]);

  useEffect(() => {
    if (reduceMotion) return;
    const video = videoRef.current;
    if (!video) return;
    const prepare = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      setDuration(video.duration);
      setReady(true);
      video.pause();
      video.currentTime = 0;
    };
    video.addEventListener('loadedmetadata', prepare);
    video.addEventListener('loadeddata', prepare);
    if (video.readyState >= 1) prepare();
    return () => {
      video.removeEventListener('loadedmetadata', prepare);
      video.removeEventListener('loadeddata', prepare);
    };
  }, [reduceMotion]);

  useEffect(() => {
    if (reduceMotion || duration <= 0) return;
    const unsubscribe = smoothProgress.on('change', progress => {
      targetTime.current = Math.min(duration - 0.04, Math.max(0, progress * duration));
      if (seekFrame.current !== null) return;
      seekFrame.current = requestAnimationFrame(() => {
        seekFrame.current = null;
        const video = videoRef.current;
        if (!video || video.seeking) return;
        if (Math.abs(video.currentTime - targetTime.current) > 0.035) video.currentTime = targetTime.current;
      });
    });
    return () => {
      unsubscribe();
      if (seekFrame.current !== null) cancelAnimationFrame(seekFrame.current);
    };
  }, [reduceMotion, duration, smoothProgress]);

  if (reduceMotion) return null;

  return <section ref={sectionRef} aria-label="Scroll to enter FindMyTrip" className="relative h-[220vh]">
    <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#07140f]">
      <motion.div style={{ clipPath }} className="absolute inset-0 will-change-[clip-path]">
        <motion.video ref={videoRef} src="/findmytrip-intro.mp4" muted playsInline preload="auto" className="h-full w-full object-cover" style={{ scale }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07140f]/60 via-[#07140f]/5 to-[#07140f]/35" />
        <motion.div style={{ opacity: captionOpacity }} className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-[24vh] items-center justify-center bg-[#07140f] px-6 text-center text-white">
          <motion.div initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.45 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }} className="mx-auto flex w-full max-w-4xl flex-col items-center px-2">
            <p className="text-[9px] font-semibold uppercase tracking-[.24em] text-[#a8cfc1] md:text-[10px]">THE WORLD IS WITHIN YOUR BUDGET</p>
            <h2 className="serif mt-3 max-w-4xl text-3xl leading-tight tracking-[-.02em] text-[#f6f3ed] sm:text-4xl md:text-5xl lg:text-6xl">Your Budget. Your Journey.<br className="hidden sm:block"/> Endless Possibilities.</h2>
            <p className="mt-3 max-w-2xl text-xs leading-6 text-[#f6f3ed]/75 sm:text-sm md:mt-4 md:text-base md:leading-7">Discover destinations that match your budget. Explore more, spend wisely, and make every journey unforgettable.</p>
            <Link href="/explore" className="mt-4 inline-flex items-center gap-2 border-b border-[#a8cfc1]/60 pb-1.5 text-[9px] font-semibold tracking-[.16em] text-[#dbe3ca] transition-colors hover:text-white sm:mt-5 sm:text-[10px]">DISCOVER YOUR NEXT TRIP <ArrowUpRight size={14}/></Link>
          </motion.div>
        </motion.div>
        {!ready && <div className="absolute inset-0 bg-[#07140f]" aria-hidden="true"/>}
      </motion.div>
      <motion.div style={{ opacity: hintOpacity }} className="absolute inset-x-0 bottom-9 z-10 flex flex-col items-center gap-3 text-white">
        <span className="text-[9px] uppercase tracking-[.22em] text-white/75">Scroll to begin</span><ChevronDown className="animate-bounce" size={17}/>
      </motion.div>
    </div>
  </section>;
}
