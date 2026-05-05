export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background decorative Japanese characters */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        {["日", "本", "語", "学", "習", "漢", "字", "文", "法"].map((char, i) => (
          <span
            key={i}
            className="absolute text-foreground/[0.03] font-bold ja"
            style={{
              fontSize: `${Math.random() * 80 + 60}px`,
              left: `${(i * 11) % 100}%`,
              top: `${(i * 13) % 100}%`,
              transform: `rotate(${(i % 3 - 1) * 15}deg)`,
            }}
          >
            {char}
          </span>
        ))}
      </div>

      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            "linear-gradient(oklch(1 0 0) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 w-full max-w-md px-4">{children}</div>
    </div>
  );
}
