import { useTheme } from '../context/ThemeContext';

export default function AmbientBackground() {
  const { animationsEnabled } = useTheme();

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[#0A0F1A]">
      {/* Top-right emerald/teal ambient circle matching screenshot */}
      <div
        className={`absolute -right-20 -top-24 h-72 w-72 rounded-full transition-colors duration-700 ${
          animationsEnabled ? 'animate-blob-top' : ''
        }`}
        style={{ backgroundColor: 'var(--blob-top)' }}
      />
      {/* Bottom-left sapphire/navy ambient circle matching screenshot */}
      <div
        className={`absolute -bottom-28 -left-24 h-80 w-80 rounded-full transition-colors duration-700 ${
          animationsEnabled ? 'animate-blob-bottom' : ''
        }`}
        style={{ backgroundColor: 'var(--blob-bottom)' }}
      />
    </div>
  );
}
