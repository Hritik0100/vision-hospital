"use client";

import "./Menu.css";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

type SplitInstance = SplitText;

const Menu = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [isMenuVisible, setIsMenuVisible] = useState<boolean>(true);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const menuRef = useRef<HTMLElement | null>(null);
  const menuOverlayRef = useRef<HTMLDivElement | null>(null);
  const hamburgerRef = useRef<HTMLDivElement | null>(null);

  const splitTextsRef = useRef<SplitInstance[]>([]);
  const mainLinkSplitsRef = useRef<SplitInstance[]>([]);
  const lastScrollY = useRef<number>(0);

  const scrambleText = (elements: HTMLElement[], duration = 0.4) => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()";

    elements.forEach((char) => {
      const originalText = char.textContent || "";
      let iterations = 0;
      const maxIterations = Math.floor(Math.random() * 6) + 3;

      gsap.set(char, { opacity: 1 });

      const interval = setInterval(() => {
        char.textContent = chars[Math.floor(Math.random() * chars.length)];
        iterations++;

        if (iterations >= maxIterations) {
          clearInterval(interval);
          char.textContent = originalText;
        }
      }, 25);

      setTimeout(() => {
        clearInterval(interval);
        char.textContent = originalText;
      }, duration * 1000);
    });
  };

  const openMenu = () => {
    setIsOpen(true);
    setIsAnimating(true);

    hamburgerRef.current?.classList.add("open");

    const tl = gsap.timeline({
      onComplete: () => setIsAnimating(false),
    });

    tl.to(menuOverlayRef.current, {
      scaleY: 1,
      duration: 0.75,
      ease: "power4.out",
    });

    const allWords = mainLinkSplitsRef.current.flatMap(
      (split) => split.words as HTMLElement[]
    );

    tl.to(
      allWords,
      {
        yPercent: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power4.out",
      },
      "-=0.5"
    );

    const subCols =
      menuOverlayRef.current?.querySelectorAll<HTMLElement>(
        ".menu-overlay-sub-col"
      ) || [];

    subCols.forEach((col) => {
      const links = col.querySelectorAll<HTMLElement>(".menu-sub-links a");
      tl.to(
        links,
        {
          y: 0,
          opacity: 1,
          stagger: 0.05,
          duration: 0.75,
          ease: "power4.out",
        },
        "<"
      );
    });

    tl.add(() => {
      splitTextsRef.current.forEach((split) => {
        (split.chars as HTMLElement[]).forEach((char, i) => {
          setTimeout(() => scrambleText([char]), i * 30);
        });
      });
    }, "<");
  };

  const closeMenu = () => {
    setIsOpen(false);
    setIsAnimating(true);

    hamburgerRef.current?.classList.remove("open");

    const tl = gsap.timeline({
      onComplete: () => setIsAnimating(false),
    });

    const allChars = splitTextsRef.current.flatMap(
      (split) => split.chars as HTMLElement[]
    );

    tl.to(allChars, { opacity: 0, duration: 0.2 });

    const subCols =
      menuOverlayRef.current?.querySelectorAll<HTMLElement>(
        ".menu-overlay-sub-col"
      ) || [];

    subCols.forEach((col) => {
      const links = col.querySelectorAll<HTMLElement>(".menu-sub-links a");
      tl.to(
        links,
        {
          y: 50,
          opacity: 0,
          stagger: -0.05,
          duration: 0.3,
          ease: "power3.in",
        },
        "<"
      );
    });

    const allWords = mainLinkSplitsRef.current.flatMap(
      (split) => split.words as HTMLElement[]
    );

    tl.to(
      allWords,
      {
        yPercent: 120,
        stagger: -0.05,
        duration: 0.3,
        ease: "power3.in",
      },
      "<"
    );

    tl.to(
      menuOverlayRef.current,
      {
        scaleY: 0,
        duration: 0.5,
        ease: "power3.inOut",
      },
      "-=0.1"
    );
  };

  const toggleMenu = () => {
    if (isAnimating) return;
    isOpen ? closeMenu() : openMenu();
  };

  const handleLinkClick = () => {
    if (isOpen) setTimeout(closeMenu, 500);
  };

  useEffect(() => {
    if (!menuOverlayRef.current) return;

    gsap.set(menuOverlayRef.current, {
      scaleY: 0,
      transformOrigin: "top center",
    });

    splitTextsRef.current = [];

    const scrambleEls =
      menuOverlayRef.current.querySelectorAll<HTMLElement>(
        ".menu-items-header p, .menu-social a"
      );

    scrambleEls.forEach((el) => {
      const split = new SplitText(el, { type: "chars" });
      splitTextsRef.current.push(split);
      gsap.set(split.chars, { opacity: 0 });
    });

    mainLinkSplitsRef.current = [];
    const mainLinks =
      menuOverlayRef.current.querySelectorAll<HTMLElement>(
        ".menu-main-link h4"
      );

    mainLinks.forEach((el) => {
      const split = new SplitText(el, { type: "words", mask: "words" });
      mainLinkSplitsRef.current.push(split);
      gsap.set(split.words, { yPercent: 120 });
    });

    const subLinks =
      menuOverlayRef.current.querySelectorAll<HTMLElement>(
        ".menu-sub-links a"
      );

    gsap.set(subLinks, { y: 50, opacity: 0 });
  }, []);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1000);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (isMobile) return;

    const onScroll = () => {
      const y = window.scrollY;

      if (y > lastScrollY.current && y > 100) {
        if (isOpen) closeMenu();
        menuRef.current?.classList.add("hidden");
        setIsMenuVisible(false);
      } else {
        menuRef.current?.classList.remove("hidden");
        setIsMenuVisible(true);
      }

      lastScrollY.current = y;
    };

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [isOpen, isMobile]);

  return (
    <nav className="menu" ref={menuRef}>
      <div className="menu-header" onClick={toggleMenu}>
        <h4 className="menu-logo">Nrmlss</h4>
        <button className="menu-toggle">
          <div className="menu-hamburger-icon" ref={hamburgerRef}>
            <span className="menu-item" />
            <span className="menu-item" />
          </div>
        </button>
      </div>

      <div className="menu-overlay" ref={menuOverlayRef}>
        {/* content unchanged */}
      </div>
    </nav>
  );
};

export default Menu;
