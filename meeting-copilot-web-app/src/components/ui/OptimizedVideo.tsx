import React, { useState, useRef, useEffect, useMemo } from 'react';

interface OptimizedVideoProps {
  src: string | string[];
  fallbackSrc?: string;
  poster?: string;
  className?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  playsInline?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
  onError?: (error: Event) => void;
  onLoad?: () => void;
  children?: React.ReactNode; // For overlay content
}

export const OptimizedVideo: React.FC<OptimizedVideoProps> = ({
  src,
  fallbackSrc,
  poster,
  className = '',
  autoPlay = false,
  loop = false,
  muted = false,
  controls = false,
  playsInline = false,
  preload = 'metadata',
  onError,
  onLoad,
  children
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const sources = useMemo(() => (Array.isArray(src) ? src : [src]), [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadStart = () => setIsLoading(true);
    const handleCanPlay = () => {
      setIsLoading(false);
      setHasError(false);
      onLoad?.();
    };
    const handleError = (e: Event) => {
      console.error('Video error:', e);
      setHasError(true);
      setIsLoading(false);
      
      // Try next source if available
      if (currentSrc < sources.length - 1) {
        setCurrentSrc(currentSrc + 1);
        return;
      }
      
      // If all sources failed and we have a fallback
      if (fallbackSrc && video.src !== fallbackSrc) {
        video.src = fallbackSrc;
        return;
      }
      
      onError?.(e);
    };

    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
    };
  }, [currentSrc, sources, fallbackSrc, onError, onLoad]);

  return (
    <div className={`relative ${className}`}>
      {/* Loading State */}
      {isLoading && (
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-gray-900 to-gray-800 flex items-center justify-center z-30">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <p className="text-white text-sm">Loading video...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {hasError && !isLoading && (
        <div className="absolute inset-0 bg-gradient-to-br from-red-900 via-gray-900 to-gray-800 flex items-center justify-center z-30">
          <div className="text-center text-white">
            <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <p className="text-sm">Video unavailable</p>
          </div>
        </div>
      )}

      {/* Video Element */}
      <video
        ref={videoRef}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        controls={controls}
        playsInline={playsInline}
        preload={preload}
        poster={poster}
        className="w-full h-full object-cover"
        style={{ display: hasError ? 'none' : 'block' }}
      >
        {sources.map((source, index) => (
          <source
            key={index}
            src={source}
            type={source.endsWith('.webm') ? 'video/webm' : 'video/mp4'}
          />
        ))}
        Your browser does not support the video tag.
      </video>

      {/* Overlay Content */}
      {children && (
        <div className="absolute inset-0 z-20">
          {children}
        </div>
      )}
    </div>
  );
}; 