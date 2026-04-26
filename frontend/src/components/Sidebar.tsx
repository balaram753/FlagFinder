import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flag,
  LayoutDashboard,
  Search,
  Key,
  History,
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap,
  User,
} from 'lucide-react';
import { useState } from 'react';

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/analyze', icon: Search, label: 'Analyze' },
  { to: '/keys', icon: Key, label: 'API Keys' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/settings', icon: Settings, label: 'Settings' },
  { to: '/about', icon: User, label: 'About Dev' },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 220 }}
      transition={{ type: 'spring', damping: 24, stiffness: 200 }}
      className="relative flex flex-col"
      style={{
        background: 'var(--bg-800)',
        borderRight: '1px solid var(--border)',
        overflow: 'hidden',
        flexShrink: 0,
        height: '100vh',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 p-4 cursor-pointer"
        style={{ borderBottom: '1px solid var(--border)', minHeight: 64 }}
        onClick={() => navigate('/dashboard')}
      >
        <div
          className="flex items-center justify-center flex-shrink-0"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #006688, #00c8f0)',
            boxShadow: '0 0 16px rgba(0,200,240,0.3)',
          }}
        >
          <Flag size={18} color="white" strokeWidth={2.5} />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
            >
              <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                FlagFinder
              </div>
              <div style={{ fontSize: 10, color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.08em' }}>
                AI ✦ v1.0
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 flex flex-col gap-1" style={{ paddingTop: 12 }}>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} style={{ textDecoration: 'none' }}>
            {({ isActive }) => (
              <motion.div
                whileHover={{ x: 2 }}
                className="flex items-center gap-3"
                style={{
                  padding: collapsed ? '10px 14px' : '10px 12px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  background: isActive ? 'rgba(0,212,255,0.08)' : 'transparent',
                  border: `1px solid ${isActive ? 'rgba(0,212,255,0.2)' : 'transparent'}`,
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                  transition: 'all 0.15s',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                }}
              >
                <Icon size={17} strokeWidth={isActive ? 2.5 : 1.8} style={{ flexShrink: 0 }} />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.12 }}
                      style={{ fontSize: 13, fontWeight: isActive ? 600 : 400, whiteSpace: 'nowrap' }}
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Developer Credit */}
      {!collapsed && (
        <div className="p-4" style={{ marginTop: 'auto', borderTop: '1px solid var(--bg-700)', opacity: 0.6 }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>
            Developed by
          </div>
          <a
            href="https://github.com/balaram753"
            target="_blank"
            rel="noreferrer"
            style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', textDecoration: 'none' }}
            className="hover:underline"
          >
            @xoker ✦ 2026
          </a>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="btn-ghost"
        style={{
          position: 'absolute',
          top: 18,
          right: -12,
          width: 24,
          height: 24,
          borderRadius: '50%',
          background: 'var(--bg-700)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 10,
          padding: 0,
        }}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  );
}
