export function StatCard({ label, value, sublabel, color }: { label: string; value: string; sublabel: string; color: string }) {
  return (
    <div className="nv-card p-6 relative">
      <div className="nv-corner-square" />
      <div className="text-[11px] uppercase font-bold tracking-wider text-[#757575] mb-3">{label}</div>
      <div className="mono-display text-4xl font-bold mb-2 leading-none" style={{ color }}>
        {value}
      </div>
      <div className="text-xs text-[#757575] truncate">{sublabel}</div>
    </div>
  );
}
