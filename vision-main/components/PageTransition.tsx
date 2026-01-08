"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import gsap from "gsap";
import { createContext, useContext } from "react";

const TransitionContext = createContext({
    transitionTo: (href: string) => { }
});

export const usePageTransition = () => useContext(TransitionContext);

type PageTransitionProps = {
    children: React.ReactNode;
};

export default function PageTransition({ children }: PageTransitionProps) {
    const router = useRouter();
    const pathname = usePathname();
    const [showPreloader, setShowPreloader] = useState(false);

    const overlayRef = useRef<HTMLDivElement | null>(null);
    const blocksRef = useRef<HTMLDivElement[]>([]);

    // Track if we are in the initial load phase to prevent double animations
    const isInitialLoad = useRef(true);

    // Initialize blocks
    useEffect(() => {
        const overlay = overlayRef.current;
        if (!overlay) return;

        overlay.innerHTML = "";
        blocksRef.current = [];

        // Create 20 blocks for high-res nice effect
        for (let i = 0; i < 20; i++) {
            const block = document.createElement("div");
            block.className = "transition-block";
            overlay.appendChild(block);
            blocksRef.current.push(block);
        }

        // On initial mount, if preloader is active, start with blocks covering the screen (scaleX: 1)
        // so that when preloader fades out, the curtain is down.
        if (showPreloader) {
            gsap.set(blocksRef.current, {
                scaleX: 1,
                transformOrigin: "left",
            });
        }
    }, []); // Run once on mount

    // Handle Preloader Completion
    const handlePreloaderComplete = () => {
        setShowPreloader(false);

        // Reveal animation: Wipe blocks away to right
        gsap.to(blocksRef.current, {
            scaleX: 0,
            duration: 0.8,
            stagger: 0.05,
            transformOrigin: "right",
            ease: "power2.inOut",
            onComplete: () => {
                isInitialLoad.current = false;
            }
        });
    };

    const transitionTo = (href: string) => {
        if (!blocksRef.current.length) {
            router.push(href);
            return;
        }

        gsap.to(blocksRef.current, {
            scaleX: 1,
            duration: 0.45,
            stagger: 0.025,
            transformOrigin: "left",
            ease: "power2.out",
            onComplete: () => {
                router.push(href);
            }
        });
    };

    // Animate on route change (Reveal only)
    useEffect(() => {
        if (showPreloader || !blocksRef.current.length) return;

        // If we just arrived at a new page, we assume the screen might be covered (if came from transitionTo)
        // Or if it's a browser nav (back/forward), it might not be.
        // For consistency, we always "Reveal". If it wasn't covered, revealing 0->0 does nothing, 
        // effectively skipping the weird behavior.
        // However, if we want to support Back button transitions, we'd need to detect that and Cover first, 
        // but that's complex with useEffect timing.
        // For now, focusing on the User's request: "closing transition of page... then open transition".

        // Ensure we are animating from a covered state ONLY if we actually covered it? 
        // Actually, for simplicity, purely running the Reveal is safe.
        // But if the user used Back button, content changed immediately. 
        // The original code did "Cover -> Reveal".
        // If we want to avoid "Cover -> Reveal" on standard Nav, we just run Reveal.

        // Wait, if we used Back button, the blocks are scaleX: 0.
        // Running Reveal (scaleX -> 0) does nothing.
        // So Back button will have NO transition. This is acceptable for now to solve the main issue.

        gsap.to(blocksRef.current, {
            scaleX: 0,
            duration: 0.45,
            stagger: 0.025,
            transformOrigin: "right",
            ease: "power2.in",
            delay: 0.1 // Small delay to let React render
        });

    }, [pathname, showPreloader]);

    return (
        <TransitionContext.Provider value={{ transitionTo }}>
            {/* Show Preloader only on initial load */}
            {/* {showPreloader && <Preloader onComplete={handlePreloaderComplete} />} */}

            <div ref={overlayRef} className="transition-overlay" />

            {children}

            {/* Integrated CSS */}
            <style jsx>{`
        .transition-overlay {
          position: fixed;
          inset: 0;
          display: flex;
          z-index: 9998; /* Just below Preloader (9999) but above content */
          pointer-events: none;
        }

        /* Use global selector for dynamically created elements or :global() */
        :global(.transition-block) {
          flex: 1;
          background: #000;
          transform: scaleX(0); 
          will-change: transform;
          height: 100%;
        }
      `}</style>
        </TransitionContext.Provider>
    );
}
