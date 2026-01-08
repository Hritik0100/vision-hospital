'use client';

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import "./Preloader.css";

// Only register plugin on client side
if (typeof window !== "undefined") {
  gsap.registerPlugin(SplitText);
}

let isInitialLoad = true;

export default function Preloader({ onComplete }: { onComplete?: () => void }) {
  const [showPreloader, setShowPreloader] = useState(isInitialLoad);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (showPreloader) {
      isInitialLoad = false;
      lenis?.stop();
      document.body.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.body.style.overflow = "";
    }
  }, [showPreloader, lenis]);

  useGSAP(
    () => {
      if (!showPreloader) return;

      document.fonts.ready.then(() => {
        // 1. Split the text
        const split = new SplitText(".preloader-logo h1", {
          type: "chars",
          charsClass: "char",
        });

        // 2. Set Initial States
        // CRITICAL FIX: Make the H1 visible immediately, but hide chars
        gsap.set(".preloader-logo h1", { autoAlpha: 1 }); 
        
        // Push chars down or right (using y for a cleaner 'reveal' look, or x for slide)
        gsap.set(split.chars, { y: 100, opacity: 0 }); 
        
        gsap.set(".preloader-progress-bar", { scaleX: 0 });
        gsap.set(numberRef.current, { opacity: 1 });

        const progress = { val: 0 };

        const tl = gsap.timeline({
          delay: 0.2,
          onComplete: () => {
            setShowPreloader(false);
            if (onComplete) onComplete();
          },
        });

        tl
          // A. Reveal Name "Nrmlss"
          .to(split.chars, {
            y: 0,
            opacity: 1,
            stagger: 0.05,
            duration: 1,
            ease: "power4.out",
          })
          
          // B. Fill Progress Bar & Count Number
          .to(progress, {
            val: 100,
            duration: 3.5,
            ease: "power2.inOut",
            onUpdate: () => {
              if (numberRef.current) {
                numberRef.current.textContent = Math.round(progress.val).toString();
              }
            },
          }, "<") // Start at same time as name reveal
          .to(".preloader-progress-bar", {
            scaleX: 1,
            duration: 3.5,
            ease: "power2.inOut",
          }, "<")

          // C. Exit Animation (Name & Bar)
          .to(split.chars, {
            y: -100,
            opacity: 0,
            stagger: 0.03,
            duration: 0.8,
            ease: "power4.in",
          })
          .to(".preloader-wrapper", {
            opacity: 0,
            duration: 0.8,
            ease: "power2.inOut",
          }, "-=0.5"); // Overlap slightly with text exit
      });
    },
    { scope: wrapperRef, dependencies: [showPreloader] }
  );

  if (!showPreloader) return null;

  return (
    <div className="preloader-wrapper" ref={wrapperRef}>
      <div className="preloader-progress">
        <div className="preloader-progress-bar"></div>
        <div className="preloader-logo">
          <h1>Nrmlss</h1>
        </div>
      </div>

      <div className="preloader-number" ref={numberRef}>0</div>
      <div className="preloader-mask" />
    </div>
  );
}