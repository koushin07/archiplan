interface SidebarButtonProps {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}

export default function SidebarButton({ onClick, title, children }: SidebarButtonProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1.5 rounded-md transition-all duration-150"
      style={{ color: 'var(--text-tertiary)' }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'var(--bg-card-hover)';
        e.currentTarget.style.color = 'var(--text-secondary)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'transparent';
        e.currentTarget.style.color = 'var(--text-tertiary)';
      }}
    >
      {children}
    </button>
  );
}
