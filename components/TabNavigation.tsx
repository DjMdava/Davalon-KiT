import React from 'react';
import { Tab } from '../types';

interface TabNavigationProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, setActiveTab }) => {
  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'generate', label: 'Create & Edit', icon: '🎨' },
    { id: 'analyze', label: 'Analyze', icon: '🔍' },
    { id: 'think', label: 'Deep Think', icon: '🧠' },
  ];

  return (
    <div className="flex justify-center mb-8">
      <div className="bg-slate-800 p-1 rounded-xl flex shadow-lg border border-slate-700">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TabNavigation;