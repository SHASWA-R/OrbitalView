import React from 'react';

const StatCards = ({ stats }) => {
  if (!stats) return null;

  const cards = [
    {
      label: 'Total Projects',
      value: stats.totalProjects ?? 0,
      icon: '📁',
      color: '#6366f1',
      sub: 'All initiatives',
      trend: '+' + (stats.totalProjects ?? 0),
    },
    {
      label: 'Departments',
      value: stats.totalDepartments ?? 0,
      icon: '🏢',
      color: '#0ea5e9',
      sub: 'Organizational units',
      trend: 'Active',
    },
    {
      label: 'Active Projects',
      value: stats.activeProjects ?? 0,
      icon: '⚡',
      color: '#10b981',
      sub: 'Currently running',
      trend: 'Live',
    },
    {
      label: 'Total Budget',
      value: `$${(stats.totalBudget ?? 0).toLocaleString('en-IN')}`,
      icon: '💰',
      color: '#f59e0b',
      sub: 'Allocated funds',
      trend: 'FY 2026',
    },
  ];

  return (
    <div style={s.grid}>
      {cards.map((card, i) => (
        <div
          key={card.label}
          style={s.card}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <div style={{...s.accent, background: card.color}}/>
          <div style={s.top}>
            <div style={{...s.iconWrap, background:`${card.color}18`, border:`1px solid ${card.color}25`}}>
              {card.icon}
            </div>
            <span style={{...s.trend, color:card.color, background:`${card.color}15`, border:`1px solid ${card.color}25`}}>
              {card.trend}
            </span>
          </div>
          <div style={s.value}>{card.value}</div>
          <div style={s.label}>{card.label}</div>
          <div style={s.sub}>{card.sub}</div>
          <div style={{...s.glow, background:`radial-gradient(circle at top right, ${card.color}10, transparent 70%)`}}/>
        </div>
      ))}
    </div>
  );
};

const s = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1rem',
    fontFamily: "'Inter', -apple-system, sans-serif",
  },
  card: {
    background: '#1e2130',
    border: '1px solid rgba(255,255,255,.08)',
    borderRadius: 16,
    padding: '1.375rem 1.5rem',
    position: 'relative',
    overflow: 'hidden',
    transition: 'all .25s ease',
    cursor: 'default',
  },
  accent: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 2, opacity: .8,
  },
  glow: {
    position: 'absolute', top: 0, right: 0,
    bottom: 0, left: 0, pointerEvents: 'none',
  },
  top: {
    display: 'flex', alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: '1rem', position: 'relative', zIndex: 1,
  },
  iconWrap: {
    width: 44, height: 44, borderRadius: 12,
    display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: '1.25rem',
  },
  trend: {
    fontSize: '.7rem', fontWeight: 700,
    padding: '.2rem .625rem', borderRadius: 99,
  },
  value: {
    fontSize: '2rem', fontWeight: 900,
    color: '#f1f5f9', letterSpacing: '-1px',
    lineHeight: 1, marginBottom: '.25rem',
    position: 'relative', zIndex: 1,
  },
  label: {
    fontSize: '.7rem', fontWeight: 700,
    color: '#64748b', textTransform: 'uppercase',
    letterSpacing: '.8px', position: 'relative', zIndex: 1,
  },
  sub: {
    fontSize: '.75rem', color: '#475569',
    marginTop: '.25rem', position: 'relative', zIndex: 1,
  },
};

export default StatCards;