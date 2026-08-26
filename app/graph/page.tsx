'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { supabase } from '@/lib/supabase';
import { Item, ItemLink } from '@/lib/types';
import { Loader2, Info } from 'lucide-react';

// Dynamically import force-graph to avoid SSR failures
const ForceGraph2D = dynamic(
  () => import('react-force-graph-2d').then((mod) => mod.default),
  { ssr: false }
);

interface GraphNode {
  id: string;
  title: string;
  type: string;
  category: string;
  x?: number;
  y?: number;
}

interface GraphLink {
  source: string;
  target: string;
  relationship: string;
}

export default function GraphPage() {
  const [loading, setLoading] = useState(true);
  const [graphData, setGraphData] = useState<{ nodes: GraphNode[]; links: GraphLink[] }>({
    nodes: [],
    links: [],
  });
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [highlightedNodes, setHighlightedNodes] = useState<Set<string>>(new Set());
  const [highlightedLinks, setHighlightedLinks] = useState<Set<string>>(new Set());
  
  const graphRef = useRef<any>(null);

  useEffect(() => {
    async function loadGraphData() {
      try {
        setLoading(true);

        const [itemsRes, linksRes] = await Promise.all([
          supabase.from('items').select('id, title, type, category'),
          supabase.from('item_links').select('from_item_id, to_item_id, relationship'),
        ]);

        if (itemsRes.error) throw itemsRes.error;
        if (linksRes.error) throw linksRes.error;

        const nodes: GraphNode[] = (itemsRes.data as GraphNode[]) || [];
        const rawLinks = (linksRes.data as any[]) || [];

        // Map to react-force-graph format
        const links: GraphLink[] = rawLinks.map((l) => ({
          source: l.from_item_id,
          target: l.to_item_id,
          relationship: l.relationship,
        }));

        setGraphData({ nodes, links });
      } catch (err) {
        console.error('Error loading graph details:', err);
      } finally {
        setLoading(false);
      }
    }

    loadGraphData();
  }, []);

  // Update highlighted nodes/links when selection changes
  const handleNodeClick = (node: any) => {
    if (selectedNode === node.id) {
      // Clear selection on double click or clicking current again
      setSelectedNode(null);
      setHighlightedNodes(new Set());
      setHighlightedLinks(new Set());
    } else {
      setSelectedNode(node.id);
      
      const newHighlightedNodes = new Set<string>([node.id]);
      const newHighlightedLinks = new Set<string>();

      graphData.links.forEach((link: any) => {
        // Resolve source/target objects if parsed by d3
        const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
        const targetId = typeof link.target === 'object' ? link.target.id : link.target;

        if (sourceId === node.id) {
          newHighlightedNodes.add(targetId);
          newHighlightedLinks.add(`${sourceId}-${targetId}`);
        } else if (targetId === node.id) {
          newHighlightedNodes.add(sourceId);
          newHighlightedLinks.add(`${sourceId}-${targetId}`);
        }
      });

      setHighlightedNodes(newHighlightedNodes);
      setHighlightedLinks(newHighlightedLinks);
    }
  };

  const handleNodeCanvasObject = (node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const label = node.title.toUpperCase();
    ctx.font = 'bold 7px monospace';
    const textWidth = ctx.measureText(label).width;
    const w = textWidth + 10;
    const h = 14;

    const isSelected = selectedNode === node.id;
    const isHighlighted = highlightedNodes.size > 0 && highlightedNodes.has(node.id);
    const hasFocus = selectedNode ? isHighlighted : true;

    // Detect theme colors dynamically
    const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    const inkColor = isDark ? '#F4EFEA' : '#111111';
    const bgColor = isDark ? '#27272A' : '#FFFFFF';
    const neighborColor = isDark ? '#3F3F46' : '#E5DFD6';
    const shadowColor = isDark ? '#F4EFEA' : '#111111';

    // Draw solid black/cream shadow offset (Neo-Brutalist)
    ctx.fillStyle = shadowColor;
    ctx.fillRect(node.x - w / 2 + 1.5, node.y - h / 2 + 1.5, w, h);

    // Draw card background
    if (isSelected) {
      ctx.fillStyle = '#D32F2F'; // Comic red for selected
    } else if (isHighlighted) {
      ctx.fillStyle = neighborColor; // Comic tone for neighbors
    } else {
      ctx.fillStyle = bgColor;
    }

    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 1.25;

    // Set transparency if another node is selected and this one isn't in scope
    if (selectedNode && !isHighlighted && !isSelected) {
      ctx.globalAlpha = 0.25;
    }

    ctx.fillRect(node.x - w / 2, node.y - h / 2, w, h);
    ctx.strokeRect(node.x - w / 2, node.y - h / 2, w, h);

    // Draw label text
    if (isSelected) {
      ctx.fillStyle = '#FFFFFF';
    } else {
      ctx.fillStyle = inkColor;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, node.x, node.y);

    // Reset alpha
    ctx.globalAlpha = 1.0;
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-12 h-12 animate-spin text-comic-ink" />
        <span className="font-mono text-xs font-bold uppercase mt-4">Generating Network Graph...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full h-[calc(100vh-140px)]">
      {/* Title block */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-header text-5xl tracking-wide uppercase text-comic-ink">
            Dependency Graph
          </h1>
          <p className="text-comic-ink/80 text-sm">
            Interactive visual map of all bookmarks and relationship vectors.
          </p>
        </div>

        <div className="manga-card bg-white p-3 flex items-center gap-2 max-w-xs text-xs font-mono font-semibold">
          <Info className="w-4 h-4 text-comic-red flex-shrink-0" />
          <span>Click a node to isolate connected links. Click again to reset.</span>
        </div>
      </div>

      {/* Graph Area */}
      <div className="flex-1 border-3 border-comic-ink bg-white shadow-neo-md overflow-hidden relative">
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 font-mono text-[9px] font-bold bg-white p-3 border-2 border-comic-ink shadow-neo-sm">
          <span className="uppercase text-comic-red">Legend:</span>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-[#D32F2F] border border-comic-ink" />
            <span>SELECTED NODE</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-[#E5DFD6] border border-comic-ink" />
            <span>RELATED / DEPENDENT</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-white border border-comic-ink" />
            <span>UNSELECTED</span>
          </div>
        </div>

        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          nodeCanvasObject={handleNodeCanvasObject}
          nodePointerAreaPaint={(node: any, color, ctx) => {
            // Expanded collision radius for easier click targets
            const label = node.title.toUpperCase();
            ctx.font = 'bold 7px monospace';
            const textWidth = ctx.measureText(label).width;
            const w = textWidth + 10;
            const h = 14;
            ctx.fillStyle = color;
            ctx.fillRect(node.x - w / 2, node.y - h / 2, w, h);
          }}
          linkColor={(link: any) => {
            const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
            const targetId = typeof link.target === 'object' ? link.target.id : link.target;
            const isHighlighted = highlightedLinks.has(`${sourceId}-${targetId}`);
            
            const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
            const defaultInk = isDark ? '#F4EFEA' : '#111111';
            const neighborColor = isDark ? '#3F3F46' : '#E5DFD6';

            if (selectedNode) {
              return isHighlighted ? '#D32F2F' : neighborColor;
            }
            return defaultInk;
          }}
          linkWidth={(link: any) => {
            const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
            const targetId = typeof link.target === 'object' ? link.target.id : link.target;
            const isHighlighted = highlightedLinks.has(`${sourceId}-${targetId}`);
            return isHighlighted ? 2.5 : 1.25;
          }}
          linkDirectionalArrowLength={4}
          linkDirectionalArrowColor={(link: any) => {
            const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
            const targetId = typeof link.target === 'object' ? link.target.id : link.target;
            const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
            const defaultInk = isDark ? '#F4EFEA' : '#111111';
            return highlightedLinks.has(`${sourceId}-${targetId}`) ? '#D32F2F' : defaultInk;
          }}
          linkDirectionalArrowRelPos={1}
          onNodeClick={handleNodeClick}
          cooldownTicks={100}
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
        />
      </div>
    </div>
  );
}
