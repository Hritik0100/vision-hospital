import { CardNavItem } from './CardNav';

export const navItems: CardNavItem[] = [
    {
        label: 'About',
        bgColor: '#0D0716',
        textColor: '#fff',
        links: [
            { label: 'Company', ariaLabel: 'About Company' },
            { label: 'Member', ariaLabel: 'Member', href: '/members' }
        ]
    },
    {
        label: 'Projects',
        bgColor: '#170D27',
        textColor: '#fff',
        links: [
            { label: 'Featured', ariaLabel: 'Featured Projects' },
            { label: 'Case Studies', ariaLabel: 'Case Studies' }
        ]
    },
    {
        label: 'Contact',
        bgColor: '#271E37',
        textColor: '#fff',
        links: [
            { label: 'Email', ariaLabel: 'Email' },
            { label: 'Twitter', ariaLabel: 'Twitter' },
            { label: 'LinkedIn', ariaLabel: 'LinkedIn' }
        ]
    }
];
