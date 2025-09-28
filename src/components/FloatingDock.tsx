import React from 'react';
import { 
  Eye,
  Info,
  GitCompare,
  Bot
} from 'lucide-react';
import './FloatingDock.css';

interface FloatingDockProps {
  activeView: 'globe' | 'info' | 'pedia' | 'comparison' | 'ai';
  onViewChange: (view: 'globe' | 'info' | 'pedia' | 'comparison' | 'ai') => void;
}

const FloatingDock: React.FC<FloatingDockProps> = ({ activeView, onViewChange }) => {
  const dockItems = [
    {
      id: 'dashboard',
      icon: <Eye size={20} />,
      label: 'Eye of Future',
      view: 'globe' as const
    },
    {
      id: 'info',
      icon: <Info size={20} />,
      label: 'Eye of Future',
      view: 'info' as const
    },
    {
      id: 'comparison',
      icon: <GitCompare size={20} />,
      label: 'Comparison',
      view: 'comparison' as const
    },
    {
      id: 'ai',
      icon: <Bot size={20} />,
      label: 'AI Analyst',
      view: 'ai' as const
    },
  ];

  const handleItemClick = (item: typeof dockItems[0]) => {
    if (item.view !== activeView) {
      onViewChange(item.view);
    }
  };

  return (
    <div className="floating-dock">
      {dockItems.map((item) => (
        <div
          key={item.id}
          className={`dock-item ${activeView === item.view ? 'active' : ''}`}
          onClick={() => handleItemClick(item)}
        >
          <div className="dock-icon">
            {item.icon}
          </div>
          <div className="dock-label">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
};

export default FloatingDock;
