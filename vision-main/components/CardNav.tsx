'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { GoArrowUpRight } from 'react-icons/go';
import Link from 'next/link';
import Image from 'next/image';
import './CardNav.css';
import { usePageTransition } from './PageTransition';

type CardNavLink = {
    label: string;
    href?: string;
    ariaLabel: string;
};

export type CardNavItem = {
    label: string;
    bgColor: string;
    textColor: string;
    links: CardNavLink[];
};

interface CardNavProps {
    logoText?: string;
    items: CardNavItem[];
    baseColor?: string;
    menuColor?: string;
    buttonBgColor?: string;
    buttonTextColor?: string;
    ease?: string;
}

const CardNav: React.FC<CardNavProps> = ({
    logoText = 'VISION',
    items,
    baseColor = '#fff',
    menuColor = '#000',
    buttonBgColor = '#111',
    buttonTextColor = '#fff',
    ease = 'power3.out'
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const navRef = useRef<HTMLDivElement | null>(null);
    const cardsRef = useRef<HTMLDivElement[]>([]);
    const tlRef = useRef<gsap.core.Timeline | null>(null);
    const { transitionTo } = usePageTransition();

    const createTimeline = () => {
        if (!navRef.current) return null;

        gsap.set(navRef.current, { height: 60 });
        gsap.set(cardsRef.current, { y: 40, opacity: 0 });

        const tl = gsap.timeline({ paused: true });
        tl.to(navRef.current, {
            height: 260,
            duration: 0.4,
            ease
        }).to(
            cardsRef.current,
            { y: 0, opacity: 1, duration: 0.4, stagger: 0.08 },
            '-=0.2'
        );

        return tl;
    };

    useLayoutEffect(() => {
        tlRef.current = createTimeline();
        return () => {
            tlRef.current?.kill();
        };
    }, []);

    const toggleMenu = () => {
        if (!tlRef.current) return;
        isOpen ? tlRef.current.reverse() : tlRef.current.play();
        setIsOpen(!isOpen);
    };

    return (
        <div className="card-nav-container">
            <nav ref={navRef} className={`card-nav ${isOpen ? 'open' : ''}`} style={{ background: baseColor }}>
                <div className="card-nav-top">
                    <div
                        className={`hamburger-menu ${isOpen ? 'open' : ''}`}
                        onClick={toggleMenu}
                        style={{ color: menuColor }}
                    >
                        <div className="hamburger-line" />
                        <div className="hamburger-line" />
                    </div>

                    <div className="logo-container">
                        <span style={{ fontWeight: 600, letterSpacing: '0.12em' }}>
                            {logoText}
                        </span>
                    </div>

                    <button
                        className="card-nav-cta-button"
                        style={{ background: buttonBgColor, color: buttonTextColor }}
                    >
                        Get Started
                    </button>
                </div>

                <div className="card-nav-content">
                    {items.map((item, i) => (
                        <div
                            key={item.label}
                            ref={(el) => { if (el) cardsRef.current[i] = el; }}
                            className="nav-card"
                            style={{ background: item.bgColor, color: item.textColor }}
                        >
                            <div className="nav-card-label">{item.label}</div>
                            <div className="nav-card-links">
                                {item.links.map((link) => (
                                    <Link
                                        key={link.label}
                                        className="nav-card-link"
                                        href={link.href || '#'}
                                        onClick={(e) => {
                                            if (link.href) {
                                                e.preventDefault();
                                                if (isOpen) toggleMenu();
                                                transitionTo(link.href);
                                            } else {
                                                if (isOpen) toggleMenu();
                                            }
                                        }}
                                    >
                                        <span className="nav-link-icon">
                                            <span className="nav-link-dot"></span>
                                            <GoArrowUpRight className="nav-link-arrow" />
                                        </span>
                                        <span className="nav-link-text-wrapper">
                                            <span className="nav-link-text-inner" data-text={link.label}>
                                                <span className="nav-link-text">{link.label}</span>
                                                <span className="nav-link-text">{link.label}</span>
                                            </span>
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                      ))}
                </div>
            </nav>
        </div>
    );
};

export default CardNav;
