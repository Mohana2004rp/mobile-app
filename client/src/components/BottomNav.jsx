import { Home, Compass, Map, BarChart2, UserCog } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { hapticImpact } from '../utils/mobile';

const TABS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'careers', label: 'Careers', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'progress', label: 'Progress', icon: BarChart2 },
  { id: 'profile', label: 'Profile', icon: UserCog },
];

export default function BottomNav({ activeTab, onChange }) {
  const { currentTheme } = useTheme();

  return (
    <nav className="safe-bottom sticky bottom-0 z-30 border-t border-white/[0.07] bg-[#0B111E]/95 px-2 pt-1.5 backdrop-blur-xl">
      <div className="grid grid-cols-5 items-center">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                hapticImpact('light');
                onChange(tab.id);
              }}
              className="relative flex flex-col items-center justify-center gap-0.5 py-1 transition-transform active:scale-95"
            >
              {isActive && (
                <motion.span
                  layoutId="bottomNavPill"
                  className="absolute -top-1.5 h-0.5 w-8 rounded-full"
                  style={{ backgroundColor: currentTheme.primary }}
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                />
              )}
              <Icon
                className="h-[20px] w-[20px] transition-colors duration-200"
                style={{ color: isActive ? currentTheme.primary : '#94A3B8' }}
                strokeWidth={isActive ? 2.4 : 1.9}
              />
              <span
                className="text-[11px] font-medium transition-colors duration-200"
                style={{ color: isActive ? currentTheme.primary : '#94A3B8' }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
