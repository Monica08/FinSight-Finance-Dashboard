import { useApp } from '../context/AppContext'

export default function LockOverlay({ message = 'Unlock Analytics', targetRole = 'viewer' }) {
  const { setRole, toast, theme } = useApp()

  const handleUpgrade = () => {
    setRole(targetRole)
    toast(`Switched to ${targetRole} — feature unlocked! 🎉`, 'success')
  }

  const isDark = theme === 'dark'

  return (
    <div className="lock-overlay">
      {/* Premium gradient fade at bottom */}
      <div className="lock-gradient-fade" style={{
        background: isDark
          ? 'linear-gradient(to top, rgba(9,9,15,0.98) 0%, rgba(9,9,15,0.85) 40%, transparent 100%)'
          : 'linear-gradient(to top, rgba(241,243,251,0.98) 0%, rgba(241,243,251,0.85) 40%, transparent 100%)',
      }} />

      {/* Central lock pill */}
      <div className="lock-pill">
        <span className="lock-icon-big">🔒</span>
        <div className="lock-text">
          <strong>{message}</strong>
          Switch to <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
            {targetRole === 'admin' ? 'Admin' : 'Viewer'}
          </span> to unlock
        </div>
        <button className="lock-cta-btn" onClick={handleUpgrade}>
          ⚡ Upgrade to {targetRole === 'admin' ? 'Admin' : 'Viewer'}
        </button>
      </div>
    </div>
  )
}

export function LockedSection({ children, message, targetRole = 'viewer', isLocked }) {
  return (
    <div className="lock-wrap">
      <div className={isLocked ? 'locked-blur' : undefined}>
        {children}
      </div>
      {isLocked && <LockOverlay message={message} targetRole={targetRole} />}
    </div>
  )
}
