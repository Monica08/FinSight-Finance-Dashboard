export default function StatCard({ icon, label, value, change, changeDir, colorClass, glowClass }) {
  return (
    <div className={`stat-card ${glowClass} animate-fadeUp`}>
      <div className={`stat-icon-wrap ${colorClass}`}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className={`stat-value ${colorClass.replace('stat-icon-', '')}`}>{value}</div>
      {change && (
        <span className={`stat-pill ${changeDir}`}>{change}</span>
      )}
    </div>
  )
}