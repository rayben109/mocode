import React from 'react';

const StarterTemplates: React.FC = () => {
  return (
    <div className="flex flex-col items-center gap-4">
      {/* Community showcase section */}
      <div className="w-full max-w-4xl">
        <h3 className="text-lg font-semibold text-white mb-4 text-center">Community Showcase</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Featured projects */}
          <div className="bg-gray-800/40 backdrop-blur-sm rounded-lg border border-gray-700/30 p-4 hover:border-blue-500/40 transition-all duration-300 hover:scale-105">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <span className="text-blue-400 font-bold text-sm">F</span>
              </div>
              <span className="text-sm font-medium text-white">Featured</span>
            </div>
            <p className="text-xs text-gray-400">Amazing projects built with Moccode AI</p>
          </div>

          {/* Discover section */}
          <div className="bg-gray-800/40 backdrop-blur-sm rounded-lg border border-gray-700/30 p-4 hover:border-purple-500/40 transition-all duration-300 hover:scale-105">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <span className="text-purple-400 font-bold text-sm">D</span>
              </div>
              <span className="text-sm font-medium text-white">Discover</span>
            </div>
            <p className="text-xs text-gray-400">Explore community creations</p>
          </div>

          {/* Templates section */}
          <div className="bg-gray-800/40 backdrop-blur-sm rounded-lg border border-gray-700/30 p-4 hover:border-green-500/40 transition-all duration-300 hover:scale-105">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                <span className="text-green-400 font-bold text-sm">T</span>
              </div>
              <span className="text-sm font-medium text-white">Templates</span>
            </div>
            <p className="text-xs text-gray-400">Start with proven templates</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StarterTemplates;
