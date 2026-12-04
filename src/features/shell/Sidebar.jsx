
import Logo from '../../shared/Logo.jsx';

export default function Sidebar({ items = [], tab = 0, onSelect }) {
  return (
    <aside className="sidebar" aria-label="Sidebar PresenTech">
      <div className="brand">
        <Logo size={50} />

        <div className="brand-text">
          <div className="brand-name">PresenTech</div>
          <div className="muted xs">Layanan Kesehatan</div>
        </div>
      </div>

      <nav className="side-nav" aria-label="Navigasi utama">
        {items.map(({ label, icon: Icon }, index) => {
          const isSelected = tab === index;

          return (
            <button
              key={label}
              type="button"
              className={`side-item ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelect?.(index)}
              aria-current={isSelected ? 'page' : undefined}
              aria-label={label}
              title={label}
            >
              {Icon && (
                <Icon
                  size={28}
                  strokeWidth={2.4}
                  className={label === 'Presensi' ? 'fill-pin' : undefined}
                  aria-hidden="true"
                />
              )}

              <span className="nav-label">{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-foot muted xs">
        <div>PresenTech v1.0.1</div>
        <div>Universitas Esa Unggul</div>
      </div>
    </aside>
  );
}
