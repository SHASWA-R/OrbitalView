import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  if (!user) return null;

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const roleLabel = {
    STRATEGIC_DIRECTOR: 'Strategic Director',
    DEPARTMENT_HEAD: 'Department Head',
    PROJECT_MANAGER: 'Project Manager',
    RESOURCE_CONTRIBUTOR: 'Contributor',
    FINANCE_OFFICER: 'Finance Officer',
  }[user.role] || user.role;

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 1000,
      display: 'flex', alignItems: 'center',
      padding: '0 2rem', height: '62px',
      background: 'rgba(15,17,23,.97)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,.08)',
      boxShadow: '0 1px 0 rgba(255,255,255,.05), 0 4px 20px rgba(0,0,0,.4)',
      gap: '2rem',
      fontFamily: "'Inter', -apple-system, sans-serif",
    }}>

      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '.625rem', flexShrink: 0 }}>
        <div style={{
          width: 34, height: 34,
          background: 'linear-gradient(135deg, #6366f1, #22d3ee)',
          borderRadius: 10, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '.875rem', fontWeight: 900,
          color: '#fff', boxShadow: '0 0 16px rgba(99,102,241,.5)',
        }}>OV</div>
        <span style={{ fontSize: '1.125rem', fontWeight: 800, color: '#f1f5f9', letterSpacing: '-.4px' }}>
          OrbitView
        </span>
      </div>

      {/* Nav Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '.25rem', flex: 1 }}>
        {[
          { path: '/', label: 'Dashboard' },
          { path: '/projects', label: 'Projects' },
          { path: '/departments', label: 'Departments' },
        ].map(({ path, label }) => (
          <Link key={path} to={path} style={{
            color: isActive(path) ? '#818cf8' : '#94a3b8',
            fontSize: '.875rem', fontWeight: isActive(path) ? 600 : 500,
            padding: '.4375rem 1rem', borderRadius: 8,
            background: isActive(path) ? 'rgba(99,102,241,.12)' : 'transparent',
            textDecoration: 'none', transition: 'all .2s',
            borderBottom: isActive(path) ? '2px solid #6366f1' : '2px solid transparent',
          }}>{label}</Link>
        ))}
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '.875rem', marginLeft: 'auto', flexShrink: 0 }}>

        {/* User info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '.625rem' }}>
          <div style={{
            width: 36, height: 36,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            borderRadius: '50%', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '.8rem', fontWeight: 800,
            color: '#fff', flexShrink: 0,
          }}>
            {user.username?.charAt(0).toUpperCase()}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '.8rem', fontWeight: 600, color: '#f1f5f9', lineHeight: 1.2 }}>
              Welcome, {user.username}
            </span>
            <span style={{ fontSize: '.7rem', color: '#64748b', lineHeight: 1.2 }}>
              {roleLabel}
            </span>
          </div>
        </div>

        {/* Logout */}
        <button onClick={handleLogout} style={{
          background: 'rgba(239,68,68,.1)', color: '#fca5a5',
          border: '1px solid rgba(239,68,68,.2)',
          padding: '.375rem 1rem', borderRadius: 8,
          fontSize: '.8rem', fontWeight: 600, cursor: 'pointer',
          fontFamily: 'inherit', transition: 'all .2s',
        }}
          onMouseEnter={e => { e.target.style.background='#ef4444'; e.target.style.color='#fff'; }}
          onMouseLeave={e => { e.target.style.background='rgba(239,68,68,.1)'; e.target.style.color='#fca5a5'; }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;