'use client';

import React from 'react';
import Navbar from '@/components/Navbar';

export default function MembersPage() {
    return (
        <>
            <Navbar />
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                background: '#fff',
                color: '#000',
                fontFamily: 'sans-serif'
            }}>
                <h1 style={{ fontSize: '4rem', fontWeight: 700, marginBottom: '1rem' }}>Our Team</h1>
                <p style={{ fontSize: '1.2rem', color: '#888' }}>Meeting the visionaries behind the project.</p>

                <div style={{
                    marginTop: '4rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '2rem',
                    width: '100%',
                    maxWidth: '1200px',
                    padding: '0 2rem'
                }}>
                    {[1, 2, 3].map((i) => (
                        <div key={i} style={{
                            background: '#fafafa',
                            borderRadius: '16px', // consistent with nav
                            padding: '2rem',
                            border: '1px solid #e5e5e5'
                        }}>
                            <div style={{
                                width: '60px',
                                height: '60px',
                                background: '#e5e5e5',
                                borderRadius: '50%',
                                marginBottom: '1rem'
                            }} />
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Member {i}</h3>
                            <p style={{ color: '#666' }}>Role Description</p>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
