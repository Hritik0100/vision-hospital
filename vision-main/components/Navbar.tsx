'use client';

import React from 'react';
import CardNav from './CardNav';
import { navItems } from './navbar-data';

const Navbar = () => {
    return (
        <CardNav
            logoText="VISION"
            items={navItems}
            baseColor="#ffffff"
            menuColor="#0f172a"
            buttonBgColor="#111111"
            buttonTextColor="#ffffff"
        />
    );
};

export default Navbar;
