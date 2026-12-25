const PETALS = [
  { left: '8%', size: 8, duration: '15s', delay: '0s', gold: false },
  { left: '22%', size: 6, duration: '19s', delay: '-4s', gold: true },
  { left: '38%', size: 10, duration: '17s', delay: '-9s', gold: false },
  { left: '54%', size: 7, duration: '21s', delay: '-2s', gold: true },
  { left: '68%', size: 9, duration: '16s', delay: '-11s', gold: false },
  { left: '81%', size: 6, duration: '18s', delay: '-6s', gold: true },
  { left: '92%', size: 8, duration: '22s', delay: '-13s', gold: false },
  { left: '14%', size: 5, duration: '20s', delay: '-7s', gold: true },
];

export function AmbientPetals() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-[5]"
    >
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="animate-petal absolute -top-6 block rounded-full"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.gold ? p.size : p.size * 1.45}px`,
            background: p.gold
              ? 'radial-gradient(circle, rgba(243,219,164,0.92) 0%, rgba(223,186,114,0.18) 75%)'
              : 'radial-gradient(circle at 30% 30%, rgba(235,126,136,0.85) 0%, rgba(168,44,45,0.45) 85%)',
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
