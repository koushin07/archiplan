import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useDiagramStore } from '../../store/useDiagramStore';
import { isLogicBoxData, isERDTableData, isFlowchartData } from '../../types';
import { useReactFlow } from '@xyflow/react';

export default function SearchBar() {
  const searchOpen = useUIStore((s) => s.searchOpen);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const toggleSearch = useUIStore((s) => s.toggleSearch);
  const nodes = useDiagramStore((s) => s.nodes);
  const inputRef = useRef<HTMLInputElement>(null);
  const { fitView } = useReactFlow();

  useEffect(() => {
    if (searchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchOpen]);

  if (!searchOpen) return null;

  const query = searchQuery.toLowerCase().trim();

  const matchingNodeIds = query
    ? nodes
        .filter((node) => {
          const data = node.data;
          if (isLogicBoxData(data)) {
            return (
              data.label.toLowerCase().includes(query) ||
              data.fields?.some((f) => f.name.toLowerCase().includes(query)) ||
              data.notes?.toLowerCase().includes(query)
            );
          }
          if (isERDTableData(data)) {
            return (
              data.tableName.toLowerCase().includes(query) ||
              data.columns?.some((c) => c.name.toLowerCase().includes(query))
            );
          }
          if (isFlowchartData(data)) {
            return data.label.toLowerCase().includes(query);
          }
          return false;
        })
        .map((n) => n.id)
    : [];

  const goToNode = (nodeId: string) => {
    fitView({ nodes: [{ id: nodeId }], duration: 300, padding: 0.5 });
  };

  return (
    <div
      className="absolute top-14 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-2 min-w-[320px] rounded-xl animate-slide-down"
      style={{
        background: 'rgba(26, 30, 40, 0.9)',
        border: '1px solid var(--border-default)',
        boxShadow: 'var(--shadow-lg)',
        backdropFilter: 'blur(16px)',
      }}
    >
      <Search size={15} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
      <input
        ref={inputRef}
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search nodes, fields, text..."
        className="flex-1 text-sm border-none bg-transparent focus:outline-none"
        style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') toggleSearch();
          if (e.key === 'Enter' && matchingNodeIds.length > 0) goToNode(matchingNodeIds[0]);
        }}
      />
      {query && (
        <span
          className="text-[11px] shrink-0 px-1.5 py-0.5 rounded-md font-medium"
          style={{
            background: matchingNodeIds.length > 0 ? 'var(--accent-indigo-dim)' : 'var(--accent-rose-dim)',
            color: matchingNodeIds.length > 0 ? 'var(--accent-indigo)' : 'var(--accent-rose)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {matchingNodeIds.length}
        </span>
      )}
      <button
        onClick={toggleSearch}
        className="p-1 rounded-md transition-colors duration-150"
        style={{ color: 'var(--text-tertiary)' }}
        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-tertiary)'; }}
      >
        <X size={14} />
      </button>
    </div>
  );
}
