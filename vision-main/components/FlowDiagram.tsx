'use client';

import React, { useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
  MarkerType,
  ConnectionLineType,
} from '@xyflow/react';

import '@xyflow/react/dist/style.css';

const CustomCardNode = ({ data }: { data: { label: string; subLabel?: string; image?: string } }) => {
  return (
    <div className="relative group">
      <Handle 
        type="target" 
        position={Position.Left} 
        className="bg-black! w-3! h-3! -left-1.5!" 
      />
      
      <div className="
        w-55 bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.05)] 
        border border-slate-200 overflow-hidden 
        transition-all duration-300 hover:shadow-xl hover:scale-[1.02]
      ">
        {data.image && (
          <div className="h-28 w-full overflow-hidden border-b border-slate-100">
             <img src={data.image} alt="" className="w-full h-full object-cover" />
          </div>
        )}

        <div className="p-4 flex flex-col justify-center min-h-20">
          <h3 className="font-semibold text-slate-800 text-sm leading-tight">{data.label}</h3>
          {data.subLabel && (
            <p className="text-slate-400 text-[10px] mt-1 uppercase tracking-wider font-bold">
              {data.subLabel}
            </p>
          )}
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        className="bg-black! w-3! h-3! -right-1.5!" 
      />
    </div>
  );
};

const nodeTypes = { customCard: CustomCardNode };

const initialNodes = [
  { id: '1', type: 'customCard', position: { x: 50, y: 50 }, data: { label: 'CCTV Camera', subLabel: 'Input Source', image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=400&q=80' } },
  { id: '2', type: 'customCard', position: { x: 50, y: 350 }, data: { label: 'Hospital Room Photo', subLabel: 'Static Data', image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400&q=80' } },
  { id: '3', type: 'customCard', position: { x: 450, y: 200 }, data: { label: 'Live Feed of CCTV', subLabel: 'Stream Aggregator' } },
  { id: '4', type: 'customCard', position: { x: 800, y: 150 }, data: { label: 'Empty Bed & Human Detection', subLabel: 'AI Vision Model', image: 'https://plus.unsplash.com/premium_photo-1683121366070-5ceb7e007a97?w=400&q=80' } },
  { id: '5', type: 'customCard', position: { x: 1200, y: 0 }, data: { label: 'Number of Empty Beds', subLabel: 'Live Data' } },
  { id: '6', type: 'customCard', position: { x: 1200, y: 200 }, data: { label: 'Number of Active Staff', subLabel: 'Live Data' } },
  { id: '7', type: 'customCard', position: { x: 1200, y: 400 }, data: { label: 'Hospital Infrastructure Usage', subLabel: 'Analytics Chart', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&q=80' } },
];

const initialEdges = [
  { id: 'e1-3', source: '1', target: '3', type: 'smoothstep', animated: true, style: { stroke: '#334155', strokeWidth: 2 } },
  { id: 'e2-3', source: '2', target: '3', type: 'smoothstep', animated: true, style: { stroke: '#334155', strokeWidth: 2 } },
  { id: 'e3-4', source: '3', target: '4', type: 'smoothstep', animated: true, style: { stroke: '#0f172a', strokeWidth: 4 } },
  { id: 'e4-5', source: '4', target: '5', type: 'smoothstep', style: { stroke: '#64748b', strokeWidth: 2 } },
  { id: 'e4-6', source: '4', target: '6', type: 'smoothstep', style: { stroke: '#64748b', strokeWidth: 2 } },
  { id: 'e4-7', source: '4', target: '7', type: 'smoothstep', style: { stroke: '#64748b', strokeWidth: 2 } },
];

export default function FlowDiagram() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: any) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  return (
    // FIX: Changed min-h-[500px] to min-h-125
    <div className="h-full w-full min-h-125"> 
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        connectionLineType={ConnectionLineType.SmoothStep}
        defaultEdgeOptions={{ 
            type: 'smoothstep', 
            markerEnd: { type: MarkerType.ArrowClosed, color: '#334155' } 
        }}
      >
        <Background color="#cbd5e1" gap={20} size={1} />
        <Controls />
      </ReactFlow>
    </div>
  );
}