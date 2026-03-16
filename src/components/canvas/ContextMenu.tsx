import { useEffect, useRef } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useDiagramStore } from '../../store/useDiagramStore';

export default function ContextMenu() {
  const contextMenu = useUIStore((s) => s.contextMenu);
  const closeContextMenu = useUIStore((s) => s.closeContextMenu);
  const deleteNode = useDiagramStore((s) => s.deleteNode);
  const nodes = useDiagramStore((s) => s.nodes);
  const addNode = useDiagramStore((s) => s.addNode);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as HTMLElement)) {
        closeContextMenu();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [closeContextMenu]);

  if (!contextMenu) return null;

  const handleDelete = () => {
    if (contextMenu.nodeId) deleteNode(contextMenu.nodeId);
    closeContextMenu();
  };

  const handleDuplicate = () => {
    if (contextMenu.nodeId) {
      const node = nodes.find((n) => n.id === contextMenu.nodeId);
      if (node) {
        addNode({
          ...node,
          id: crypto.randomUUID(),
          position: { x: node.position.x + 30, y: node.position.y + 30 },
        });
      }
    }
    closeContextMenu();
  };

  return (
    <div
      ref={ref}
      className="fixed z-50 rounded-xl py-1 min-w-[170px] animate-scale-in"
      style={{
        left: contextMenu.x,
        top: contextMenu.y,
        background: 'rgba(26, 30, 40, 0.95)',
        border: '1px solid var(--border-default)',
        boxShadow: 'var(--shadow-lg)',
        backdropFilter: 'blur(16px)',
      }}
    >
      {contextMenu.nodeId ? (
        <>
          <ContextMenuItem onClick={handleDuplicate} icon={<Copy size={14} />} label="Duplicate" />
          <div className="mx-2 my-0.5" style={{ borderTop: '1px solid var(--border-subtle)' }} />
          <ContextMenuItem onClick={handleDelete} icon={<Trash2 size={14} />} label="Delete" danger />
        </>
      ) : (
        <div className="px-3 py-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          No actions
        </div>
      )}
    </div>
  );
}

function ContextMenuItem({
  onClick,
  icon,
  label,
  danger,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2.5 px-3 py-1.5 text-[13px] transition-all duration-100"
      style={{ color: danger ? 'var(--accent-rose)' : 'var(--text-secondary)' }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = danger ? 'var(--accent-rose-dim)' : 'var(--bg-card-hover)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'transparent';
      }}
    >
      {icon}
      {label}
    </button>
  );
}
