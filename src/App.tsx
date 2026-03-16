import { ReactFlowProvider } from '@xyflow/react';
import Sidebar from './components/sidebar/Sidebar';
import Canvas from './components/canvas/Canvas';
import DetailPanel from './components/detail-panel/DetailPanel';
import { useProjectStore } from './store/useProjectStore';

export default function App() {
  const activeDiagramId = useProjectStore((s) => s.activeDiagramId);

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: 'var(--bg-deepest)' }}>
      <Sidebar />

      <div className="flex-1 relative">
        {activeDiagramId ? (
          <ReactFlowProvider>
            <Canvas />
          </ReactFlowProvider>
        ) : (
          <EmptyState />
        )}
      </div>

      <DetailPanel />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex items-center justify-center h-full animate-fade-in" style={{ background: 'var(--bg-base)' }}>
      <div className="text-center">
        {/* Geometric diagram illustration */}
        <div className="mb-8 relative">
          <svg viewBox="0 0 200 140" className="w-48 h-auto mx-auto" fill="none">
            {/* Grid dots background */}
            {Array.from({ length: 8 }).map((_, row) =>
              Array.from({ length: 12 }).map((_, col) => (
                <circle
                  key={`${row}-${col}`}
                  cx={col * 18 + 4}
                  cy={row * 18 + 4}
                  r="0.8"
                  fill="var(--text-muted)"
                  opacity="0.5"
                />
              ))
            )}
            {/* Connection lines */}
            <line x1="50" y1="45" x2="100" y2="75" stroke="var(--accent-indigo)" strokeWidth="1.5" opacity="0.3" strokeDasharray="4 3" />
            <line x1="150" y1="35" x2="100" y2="75" stroke="var(--accent-indigo)" strokeWidth="1.5" opacity="0.3" strokeDasharray="4 3" />
            <line x1="100" y1="85" x2="100" y2="110" stroke="var(--accent-indigo)" strokeWidth="1.5" opacity="0.3" strokeDasharray="4 3" />
            {/* Nodes */}
            <rect x="25" y="25" width="50" height="30" rx="6" fill="var(--bg-card)" stroke="var(--accent-indigo)" strokeWidth="1" opacity="0.6" />
            <rect x="125" y="15" width="50" height="30" rx="6" fill="var(--bg-card)" stroke="var(--accent-amber)" strokeWidth="1" opacity="0.6" />
            <rect x="75" y="65" width="50" height="30" rx="6" fill="var(--bg-card)" stroke="var(--accent-emerald)" strokeWidth="1" opacity="0.7" />
            <rect x="75" y="105" width="50" height="25" rx="6" fill="var(--bg-card)" stroke="var(--text-tertiary)" strokeWidth="1" opacity="0.4" />
            {/* Node labels */}
            <rect x="35" y="36" width="30" height="3" rx="1.5" fill="var(--accent-indigo)" opacity="0.5" />
            <rect x="135" y="26" width="30" height="3" rx="1.5" fill="var(--accent-amber)" opacity="0.5" />
            <rect x="85" y="76" width="30" height="3" rx="1.5" fill="var(--accent-emerald)" opacity="0.5" />
          </svg>
        </div>
        <h2 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--text-secondary)' }}>
          No diagram selected
        </h2>
        <p className="text-sm mt-2 max-w-[280px] mx-auto leading-relaxed" style={{ color: 'var(--text-tertiary)' }}>
          Create a project and add a diagram to start designing your system architecture
        </p>
      </div>
    </div>
  );
}
