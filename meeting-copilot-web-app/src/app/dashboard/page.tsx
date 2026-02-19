'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { 
  ArrowDownTrayIcon,
  CommandLineIcon,
  MicrophoneIcon,
  CameraIcon,
  EyeSlashIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  Cog6ToothIcon,
  XMarkIcon,
  ChatBubbleLeftRightIcon,
  ComputerDesktopIcon,
  SparklesIcon,
  LightBulbIcon,
  KeyIcon,
  ChevronDownIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { apiService, DownloadStats, AvailableReleases } from '@/lib/api';

interface ShortcutKey {
  keys: string[];
  description: string;
  category: 'essential' | 'voice' | 'screen' | 'navigation' | 'advanced';
  icon: React.ReactNode;
}

export default function DashboardPage() {
  const [currentOS, setCurrentOS] = useState<{ platform: string; name: string; downloadUrl: string } | null>(null);
  const [showAllOptions, setShowAllOptions] = useState(false);
  const [releases, setReleases] = useState<AvailableReleases | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadStats, setDownloadStats] = useState<DownloadStats | null>(null);

  useEffect(() => {
    // Initialize download functionality
    const initializeDownloads = async () => {
      try {
        // Detect current OS
        const detectedOS = apiService.detectOS();
        setCurrentOS(detectedOS);
        
        // Get available releases information
        const releasesResponse = await apiService.getAvailableReleases();
        if (releasesResponse.success) {
          setReleases(releasesResponse.data);
        }

        const statsResponse = await apiService.getDownloadStats();
        if (statsResponse.success && statsResponse.data) {
          setDownloadStats(statsResponse.data);
        }
      } catch (error) {
        console.error('Error initializing downloads:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeDownloads();
  }, []);

  const handleDownload = (downloadUrl: string, platformKey: string, source: string) => {
    apiService
      .trackDownloadEvent({
        platform: platformKey,
        url: downloadUrl,
        fileName: downloadUrl.split('/').pop(),
        source,
      })
      .catch(() => undefined);

    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = '';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const shortcuts: ShortcutKey[] = [
    // Essential shortcuts
    {
      keys: ['⌘', '⇧', 'A'],
      description: 'Ask AI Assistant',
      category: 'essential',
      icon: <SparklesIcon className="h-5 w-5" />
    },
    {
      keys: ['⌘', '↩'],
      description: 'Quick Ask AI',
      category: 'essential',
      icon: <ChatBubbleLeftRightIcon className="h-5 w-5" />
    },
    {
      keys: ['⌘', '⇧', 'H'],
      description: 'Show/Hide Overlay',
      category: 'essential',
      icon: <ComputerDesktopIcon className="h-5 w-5" />
    },
    {
      keys: ['⌘', '\\'],
      description: 'Toggle Overlay',
      category: 'essential',
      icon: <ComputerDesktopIcon className="h-5 w-5" />
    },
    {
      keys: ['Esc'],
      description: 'Close Modals/Hide',
      category: 'essential',
      icon: <XMarkIcon className="h-5 w-5" />
    },
    
    // Voice & Screen
    {
      keys: ['⌘', '⇧', 'V'],
      description: 'Toggle Voice Recording',
      category: 'voice',
      icon: <MicrophoneIcon className="h-5 w-5" />
    },
    {
      keys: ['⌘', '⇧', 'S'],
      description: 'Toggle Screen Analysis',
      category: 'screen',
      icon: <CameraIcon className="h-5 w-5" />
    },
    
    // Navigation
    {
      keys: ['⌘', '⇧', 'D'],
      description: 'Open Dropdown Menu',
      category: 'navigation',
      icon: <CommandLineIcon className="h-5 w-5" />
    },
    {
      keys: ['⌘', '⇧', '←'],
      description: 'Move Overlay Left',
      category: 'navigation',
      icon: <ArrowLeftIcon className="h-5 w-5" />
    },
    {
      keys: ['⌘', '⇧', '→'],
      description: 'Move Overlay Right',
      category: 'navigation',
      icon: <ArrowRightIcon className="h-5 w-5" />
    },
    
    // Advanced
    {
      keys: ['⌘', '⇧', 'I'],
      description: 'Toggle Invisibility Mode',
      category: 'advanced',
      icon: <EyeSlashIcon className="h-5 w-5" />
    },
    {
      keys: ['⌘', '⇧', 'P'],
      description: 'Open Personalize Settings',
      category: 'advanced',
      icon: <Cog6ToothIcon className="h-5 w-5" />
    }
  ];

  const formatPlatformKeys = (keys: string[]) => {
    if (currentOS?.platform === 'windows' || currentOS?.platform === 'linux') {
      return keys.map(key => {
        if (key === '⌘') return 'Ctrl';
        return key;
      });
    }
    return keys;
  };

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col">
        {/* Content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 lg:space-y-10">
            {/* Download Section - Simplified like in the reference */}
            <div className="bg-white rounded-[15px] sm:rounded-[20px] border border-gray-200 p-4 sm:p-6 lg:p-8 shadow-sm">
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="p-2 bg-white border border-purple-200 rounded-full">
                    <ArrowDownTrayIcon className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
                  </div>
                </div>
                <h2 className="text-lg sm:text-xl font-display font-medium text-gray-900 mb-2">Download Meeting Copilot Desktop App</h2>
                <p className="text-gray-600 font-sans mb-6 max-w-2xl mx-auto text-sm sm:text-base px-2">
                  Get the most out of Meeting Copilot with our desktop application. Access AI assistance anywhere on your screen,
                  record conversations, analyze screenshots, and more.
                </p>
                
                {isLoading ? (
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Primary Download Button */}
                    {currentOS && (
                      <div className="inline-block">
                        <button
                          onClick={() =>
                            handleDownload(
                              currentOS.downloadUrl,
                              currentOS.platform,
                              'dashboard-primary',
                            )
                          }
                          className="h-10 sm:h-12 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-display font-medium transition-all duration-300 group relative overflow-hidden flex items-center px-3 sm:px-4"
                        >
                          <div className="flex items-center gap-2 sm:gap-3 relative z-20 transition-all duration-300 ease-out group-hover:opacity-0">
                            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white rounded-[15px] flex items-center justify-center flex-shrink-0">
                              <ArrowDownTrayIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900" />
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs sm:text-sm whitespace-nowrap font-display">
                                {currentOS?.name ? `Download for ${currentOS.name}` : "Download Desktop App"}
                              </span>
                              {releases && (
                                <span className="bg-gray-700 px-1.5 py-0.5 sm:px-2 rounded-full text-xs font-sans">
                                  v{releases.version}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="absolute inset-1 bg-white rounded-[13px] flex items-center justify-center gap-1 opacity-0 transition-all duration-300 ease-out group-hover:opacity-100 z-10">
                            <ArrowDownTrayIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900" />
                            <ArrowDownTrayIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900" />
                            <ArrowDownTrayIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900" />
                            <ArrowDownTrayIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900" />
                          </div>
                        </button>
                      </div>
                    )}

                    {/* Other Platforms Link */}
                    <div className="mt-2">
                      <button
                        onClick={() => setShowAllOptions(!showAllOptions)}
                        className="flex items-center gap-1 text-gray-600 hover:text-gray-800 mx-auto text-sm font-sans"
                      >
                        <span>Other platforms</span>
                        <ChevronDownIcon 
                          className={`h-4 w-4 transition-transform ${showAllOptions ? 'rotate-180' : ''}`} 
                        />
                      </button>
                    </div>

                    <div className="border-t border-gray-100 mt-4 pt-4 flex flex-col sm:flex-row items-center justify-center text-sm text-gray-500 gap-3 sm:gap-6 font-sans">
                      <div className="flex items-center gap-1">
                        <CheckCircleIcon className="h-4 w-4 text-green-500" />
                        <span>Latest version: {releases?.version || '1.1.0'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ArrowDownTrayIcon className="h-4 w-4" />
                        <span>{downloadStats?.totalDownloads ?? 0} downloads</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* How to Use Section - Styled like the reference */}
            <div className="bg-white rounded-[15px] sm:rounded-[20px] border border-gray-200 p-4 sm:p-6 lg:p-8 shadow-sm">
              <div className="flex items-center mb-4 sm:mb-6">
                  <div className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 mr-2 bg-white border border-purple-200 rounded-full p-0.5">
                    <LightBulbIcon />
                  </div>
                  <h2 className="text-lg sm:text-xl font-medium text-gray-900 font-display">How to Use Meeting Copilot</h2>
                </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="flex-shrink-0 w-6 h-6 bg-white border border-purple-200 text-purple-600 rounded-full flex items-center justify-center font-medium text-sm font-display">1</div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-1 text-sm sm:text-base font-display">Install & Login</h3>
                      <p className="text-gray-600 text-xs sm:text-sm font-sans">Download and install the desktop app, then login with your account.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="flex-shrink-0 w-6 h-6 bg-white border border-purple-200 text-purple-600 rounded-full flex items-center justify-center font-medium text-sm font-display">2</div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-1 text-sm sm:text-base font-display">Access Overlay</h3>
                      <p className="text-gray-600 text-xs sm:text-sm font-sans">The app runs as an overlay on your screen. Use <kbd className="px-1 bg-gray-100 rounded text-xs font-mono">⌘⇧H</kbd> to show/hide it.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="flex-shrink-0 w-6 h-6 bg-white border border-purple-200 text-purple-600 rounded-full flex items-center justify-center font-medium text-sm font-display">3</div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-1 text-sm sm:text-base font-display">Ask Questions</h3>
                      <p className="text-gray-600 text-xs sm:text-sm font-sans">Use <kbd className="px-1 bg-gray-100 rounded text-xs font-mono">⌘⇧A</kbd> or <kbd className="px-1 bg-gray-100 rounded text-xs font-mono">⌘↩</kbd> to quickly ask AI anything.</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="flex-shrink-0 w-6 h-6 bg-white border border-purple-200 text-purple-600 rounded-full flex items-center justify-center font-medium text-sm font-display">4</div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-1 text-sm sm:text-base font-display">Voice & Screen</h3>
                      <p className="text-gray-600 text-xs sm:text-sm font-sans">Record voice with <kbd className="px-1 bg-gray-100 rounded text-xs font-mono">⌘⇧V</kbd> or analyze screen with <kbd className="px-1 bg-gray-100 rounded text-xs font-mono">⌘⇧S</kbd>.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="flex-shrink-0 w-6 h-6 bg-white border border-purple-200 text-purple-600 rounded-full flex items-center justify-center font-medium text-sm font-display">5</div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-1 text-sm sm:text-base font-display">Customize</h3>
                      <p className="text-gray-600 text-xs sm:text-sm font-sans">Personalize your AI assistant behavior in settings or use <kbd className="px-1 bg-gray-100 rounded text-xs font-mono">⌘⇧P</kbd>.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="flex-shrink-0 w-6 h-6 bg-white border border-purple-200 text-purple-600 rounded-full flex items-center justify-center font-medium text-sm font-display">6</div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-1 text-sm sm:text-base font-display">Stay Productive</h3>
                      <p className="text-gray-600 text-xs sm:text-sm font-sans">All your conversations sync automatically and are searchable from this dashboard.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Keyboard Shortcuts Section */}
            <div className="bg-white rounded-[15px] sm:rounded-[20px] border border-gray-200 p-4 sm:p-6 lg:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-3">
                <div className="flex items-center">
                  <div className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 mr-2 bg-white border border-purple-200 rounded-full p-0.5">
                    <KeyIcon />
                  </div>
                  <h2 className="text-lg sm:text-xl font-medium text-gray-900 font-display">Keyboard Shortcuts</h2>
                </div>
                <div>
                  <span className="px-2 sm:px-3 py-1 bg-white text-purple-700 rounded-full text-xs font-medium border border-purple-200 font-sans">
                    Ctrl = Control
                  </span>
                </div>
              </div>
              
              <div className="space-y-4 sm:space-y-6">
                {/* Only show Essential section by default */}
                <div>
                  <div className="flex items-center mb-3">
                    <div className="w-3 h-3 rounded-full border-2 border-purple-500 bg-white mr-2"></div>
                    <h3 className="text-sm font-medium text-gray-900 font-display">Essential</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                    {shortcuts.filter(s => s.category === 'essential').map((shortcut, index) => (
                      <div
                        key={index}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-white rounded-[15px] border border-gray-200 hover:border-purple-200 hover:bg-gray-50 transition-colors gap-2 sm:gap-0"
                      >
                        <div className="flex items-center space-x-2">
                          <div className="text-gray-600 flex-shrink-0">
                            {shortcut.icon}
                          </div>
                          <span className="text-xs sm:text-sm font-medium text-gray-900 font-sans">
                            {shortcut.description}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1 flex-shrink-0">
                          {formatPlatformKeys(shortcut.keys).map((key, keyIndex) => (
                            <kbd
                              key={keyIndex}
                              className="px-1.5 sm:px-2 py-1 text-xs font-medium bg-white border border-gray-300 rounded-[8px] shadow-sm text-gray-700 font-mono"
                            >
                              {key}
                            </kbd>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}