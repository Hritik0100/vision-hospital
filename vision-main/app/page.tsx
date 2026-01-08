'use client';

import { useState, useCallback, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import DotGrid from '@/components/DotGrid/DotGrid';
import {
  ReactFlow,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  MarkerType,
  Position,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection
} from '@xyflow/react';

import '@xyflow/react/dist/style.css';

// --- 1. Custom Component for "Text Outside" ---
const ImageNode = ({ src, label, width, height }: { src: string, label: string, width: string | number, height: string | number }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
    {/* Label: Floating Outside */}
    <div style={{
      marginBottom: '10px',
      color: '#0f172a', // Dark Slate
      fontSize: '14px',
      fontWeight: '700',
      letterSpacing: '-0.01em',
      background: 'rgba(255,255,255,0.9)',
      padding: '4px 10px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    }}>
      {label}
    </div>

    {/* Image Container */}
    <div style={{
      width: width,
      height: height,
      borderRadius: '24px',
      overflow: 'hidden',
      border: '4px solid #fff',
      outline: '1px solid #cbd5e1',
      background: '#fff',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)'
    }}>
      <img src={src} alt={label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  </div>
);

// --- 2. Styles ---

const baseNodeStyle = {
  background: 'transparent',
  border: 'none',
  padding: 0,
  boxShadow: 'none',
  fontFamily: 'Inter, sans-serif',
};

const textOutputStyle = {
  background: '#ffffff',
  border: '1px solid #cbd5e1',
  color: '#334155',
  borderRadius: '12px',
  padding: '12px 24px',
  fontSize: '13px',
  fontWeight: '700',
  textAlign: 'center' as const,
  width: 180,
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
};

// --- 3. Wiring Style (Pipe Look) ---

const defaultEdgeOptions = {
  type: 'smoothstep', // Circuit-style right angles
  pathOptions: { borderRadius: 50 }, // Large rounded corners for "pipe" effect
  animated: true,
  style: {
    strokeWidth: 3,
    stroke: '#475569', // Slate 600
  },
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: '#475569',
  },
};

// --- 4. Node Layout ---

const initialNodes: Node[] = [
  // --- COLUMN 1: Inputs ---
  {
    id: 'cam',
    position: { x: -650, y: 250 },
    sourcePosition: Position.Right,
    data: { label: <ImageNode width={240} height={160} src="https://media.giphy.com/media/QtDtxfgIFR4VW/giphy.gif" label="CCTV Camera" /> },
    style: baseNodeStyle
  },
  {
    id: 'photo',
    position: { x: -650, y: 490 },
    sourcePosition: Position.Right,
    data: { label: <ImageNode width={240} height={160} src="https://media.giphy.com/media/Y0CioQvr6E2KVRVIru/giphy.gif" label="Hospital Room Photo" /> },
    style: baseNodeStyle
  },

  // --- COLUMN 2: Aggregator ---
  {
    id: 'feed',
    position: { x: -200, y: 650 },
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
    data: {
      label: <ImageNode
        width={220}
        height={150}
        src="https://user-images.githubusercontent.com/77606010/137706393-67343fd5-1710-4a32-9f64-be3928fdef69.gif"
        label="Live Stream Aggregation"
      />
    },
    style: baseNodeStyle
  },

  // --- COLUMN 3: Processing ---
  {
    id: 'detection',
    position: { x: 550, y: 550 },
    targetPosition: Position.Left,
    sourcePosition: Position.Right,
    data: { label: <ImageNode width={400} height={280} src="https://i.gifer.com/IQ2P.gif" label="AI Detection Engine" /> },
    style: baseNodeStyle
  },

  // --- COLUMN 4: Outputs ---
  {
    id: 'data-beds',
    position: { x: 800, y: 200 },
    targetPosition: Position.Left,
    data: { label: 'Empty Beds: 12' },
    style: textOutputStyle
  },
  {
    id: 'data-staff',
    position: { x: 800, y: 320 },
    targetPosition: Position.Left,
    data: { label: 'Active Staff: 5' },
    style: textOutputStyle
  },
  {
    id: 'chart-infra',
    position: { x: 800, y: 420 },
    targetPosition: Position.Left,
    data: { label: 'Infrastructure Usage' },
    style: textOutputStyle
  },
];

const initialEdges: Edge[] = [
  { id: 'e1', source: 'cam', target: 'feed', ...defaultEdgeOptions },
  { id: 'e2', source: 'photo', target: 'feed', ...defaultEdgeOptions },
  { id: 'e3', source: 'feed', target: 'detection', ...defaultEdgeOptions },
  { id: 'e4', source: 'detection', target: 'data-beds', ...defaultEdgeOptions },
  { id: 'e5', source: 'detection', target: 'data-staff', ...defaultEdgeOptions },
  { id: 'e6', source: 'detection', target: 'chart-infra', ...defaultEdgeOptions },
];

// --- 5. Main Application ---

export default function Home() {
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  
  // Refs for Animation
  const navRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  // --- GSAP ANIMATIONS ---
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      
      // 1. Navbar Animation: Slides down from top
      gsap.from(navRef.current, {
        y: -100,
        opacity: 0,
        duration: 1.2,
        ease: 'power4.out',
        delay: 0.2
      });

      // 2. Hero Text Animation: Staggered reveal from bottom
      // This targets the H1, P, and Button container inside heroRef
      if (heroRef.current) {
        gsap.from(heroRef.current.children, {
          y: 60,            // Move from 60px down
          opacity: 0,       // Start invisible
          duration: 1,      // 1 second duration
          stagger: 0.2,     // 0.2s delay between H1, P, and Button
          ease: 'power3.out', // Smooth ease out
          delay: 0.6        // Wait until navbar starts appearing
        });
      }

    });
    return () => ctx.revert();
  }, []);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );
  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, ...defaultEdgeOptions }, eds)),
    []
  );

  return (
    <main style={{
      width: '100%',
      height: '100vh',
      position: 'relative',
      overflow: 'hidden',
      background: 'radial-gradient(circle at 50% 50%, #ffffff 0%, #f1f5f9 100%)'
    }}>

      {/* 1. NAVBAR */}
      <div ref={navRef} style={{ position: 'absolute', top: '11px', left: 0, width: '100%', zIndex: 100 }}>
        <Navbar />
      </div>

      {/* 2. DotGrid */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
        <DotGrid
          dotSize={2.5}
          gap={32}
          baseColor="#94a3b8"
          activeColor="#0f172a"
          proximity={200}
          shockRadius={300}
        />
      </div>

      {/* 3. Hero Text - WRAPPED IN REF FOR GSAP */}
      <div 
        ref={heroRef} // Attached Ref here
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          zIndex: 10,
          pointerEvents: 'none', // Allows clicking through to canvas if needed, but blocks button interaction if not careful
          width: '100%',
          maxWidth: '800px'
        }}
      >
        {/* Child 1: H1 */}
        <h1 style={{
          color: '#0f172a',
          fontSize: '4.5rem',
          fontWeight: '800',
          letterSpacing: '-0.03em',
          margin: 0,
          lineHeight: 1
        }}>
          Your <span style={{ fontFamily: 'Times New Roman, serif', fontStyle: 'italic', fontWeight: 400 }}>intelligent</span> CCTV.
        </h1>

        {/* Child 2: P */}
        <p style={{ color: '#64748b', marginTop: '20px', fontSize: '1.25rem', fontWeight: 500 }}>
       Handling your infrastructure and business analytics
        </p>

        {/* Child 3: Button Container */}
        <div style={{ marginTop: '40px', pointerEvents: 'auto' }}>
          <Link href="/dashboard">
            <button style={{
              background: '#0f172a',
              color: '#fff',
              border: 'none',
              padding: '16px 36px',
              borderRadius: '99px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '16px',
              boxShadow: '0 10px 15px -3px rgba(15, 23, 42, 0.3)',
              transition: 'transform 0.2s ease'
            }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              Go Explore
            </button>
          </Link>
        </div>
      </div>

      {/* 4. React Flow Diagram */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 5 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}

          nodesDraggable={false}      /// rahul change over here settings
          nodesConnectable={false}
          zoomOnScroll={false}
          panOnScroll={false}
          panOnDrag={false}
          zoomOnDoubleClick={false}

          fitView
          fitViewOptions={{ padding: 0.1 }}
          style={{ background: 'transparent' }}
          proOptions={{ hideAttribution: true }}
        />
      </div>

    </main>
  );
}