import Logo from '../../shared/Logo.jsx';

export default function Sidebar({ items, tab, onSelect }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Logo size={50} />
        <div className="brand-text">
          <div className="brand-name">PresenTech</div>
          <div className="muted xs">Layanan Kesehatan</div>
        </div>
      </div>

      <nav className="side-nav" aria-label="Navigasi utama">
        {items.map(({ label, icon: Icon }, i) => (
          <button
            key={label}
            className={`side-item ${tab === i ? 'selected' : ''}`}
            onClick={() => onSelect(i)}
            aria-current={tab === i ? 'page' : undefined}
            title={label}
          >
            <Icon size={28} strokeWidth={2.4} className={label === 'Presensi' ? 'fill-pin' : undefined} />
            <span className="nav-label">{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-foot muted xs">
        <div>PresenTech v1.0.0</div>
        <div>Universitas Esa Unggul • Kelompok 7</div>
      </div>
    </aside>
  );
}
