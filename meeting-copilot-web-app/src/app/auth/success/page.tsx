'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { config } from '@/lib/config';
import { motion } from 'framer-motion';

function AuthSuccessContent() {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const uuid = searchParams.get('uuid');
  const source = searchParams.get('source'); // Check if opened from desktop

  useEffect(() => {
    // Handle the authentication success
    if (token) {
      console.log('🔐 Auth success page loaded with token:', token.substring(0, 10) + '...');
      console.log('🔗 Protocol scheme:', config.protocolScheme);
      console.log('📍 Source:', source);
      
      // Store the token temporarily for the desktop app to pick up
      localStorage.setItem('meeting_copilot_auth_token', token);
      
      // Only try to communicate with desktop app if not opened from desktop overlay
      if (source !== 'desktop') {
        console.log('🚀 Starting redirect process...');
        setTimeout(() => {
          setIsRedirecting(true);
          
          // Try to close the window (if opened by desktop app)
          if (window.opener) {
            console.log('📤 Sending message to opener window');
            window.opener.postMessage({ 
              type: 'auth_success', 
              token: token,
              uuid: uuid 
            }, '*');
            window.close();
          } else {
            // Use multiple methods to trigger the protocol
            const protocolUrl = `${config.protocolScheme}://auth-success?token=${encodeURIComponent(token)}`;
            console.log('🔗 Attempting protocol redirect:', protocolUrl);
            
            // Method 1: Try creating a hidden link and clicking it
            try {
              const link = document.createElement('a');
              link.href = protocolUrl;
              link.style.display = 'none';
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              console.log('✅ Link click method attempted');
            } catch (error) {
              console.log('❌ Link click method failed:', error);
            }
            
            // Method 2: Try iframe approach as fallback
            setTimeout(() => {
              try {
                const iframe = document.createElement('iframe');
                iframe.style.display = 'none';
                iframe.src = protocolUrl;
                document.body.appendChild(iframe);
                setTimeout(() => {
                  document.body.removeChild(iframe);
                }, 1000);
                console.log('✅ Iframe method attempted');
              } catch (error) {
                console.log('❌ Iframe method failed:', error);
              }
            }, 500);
            
            // Method 3: Direct window.location as final fallback
            setTimeout(() => {
              try {
                window.location.href = protocolUrl;
                console.log('✅ Window.location method attempted');
              } catch (error) {
                console.log('❌ Window.location method failed:', error);
              }
            }, 1000);
          }
        }, 1000); // Reduced delay for faster response
      } else {
        console.log('⏭️ Skipping redirect - opened from desktop overlay');
      }
    }
  }, [token, uuid, source]);

  const handleManualRedirect = () => {
    if (token && source !== 'desktop') {
      const protocolUrl = `${config.protocolScheme}://auth-success?token=${encodeURIComponent(token)}`;
      console.log('🔗 Manual redirect attempted:', protocolUrl);
      
      // Try multiple methods for manual redirect
      try {
        // Method 1: Create and click link
        const link = document.createElement('a');
        link.href = protocolUrl;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Method 2: Direct location change as backup
        setTimeout(() => {
          window.location.href = protocolUrl;
        }, 100);
        
      } catch (error) {
        console.error('Manual redirect failed:', error);
        // Fallback: copy token to clipboard
        navigator.clipboard.writeText(token).then(() => {
          alert('Protocol redirect failed. Token copied to clipboard! Please paste it in the desktop app.');
        }).catch(() => {
          alert(`Protocol redirect failed. Please copy this token manually: ${token}`);
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f1f5] flex flex-col justify-center py-12 px-4">
      <style jsx>{`
        /* PP Neue Montreal Font Faces */
        @font-face {
          font-family: "PP Neue Montreal";
          src: url("/fonts/ppneuemontreal-thin.otf") format("opentype");
          font-weight: 100;
          font-style: normal;
          font-display: swap;
        }

        @font-face {
          font-family: "PP Neue Montreal";
          src: url("/fonts/ppneuemontreal-book.otf") format("opentype");
          font-weight: 400;
          font-style: normal;
          font-display: swap;
        }

        @font-face {
          font-family: "PP Neue Montreal";
          src: url("/fonts/ppneuemontreal-medium.otf") format("opentype");
          font-weight: 500;
          font-style: normal;
          font-display: swap;
        }

        @font-face {
          font-family: "PP Neue Montreal";
          src: url("/fonts/ppneuemontreal-bold.otf") format("opentype");
          font-weight: 700;
          font-style: normal;
          font-display: swap;
        }

        .font-display {
          font-family: "PP Neue Montreal", -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .text-heading {
          color: #1f2937;
        }
      `}</style>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md mx-auto text-center"
      >
        {/* Success Icon */}
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        {/* Success Message */}
        <h1 className="text-3xl font-display font-bold text-heading mb-6">Success!</h1>
        
        {isRedirecting && source !== 'desktop' ? (
          <div className="bg-white rounded-[30px] p-8 shadow-xl">
            <p className="text-gray-600 font-display leading-relaxed mb-6">
              Redirecting you back to Meeting Copilot desktop app...
            </p>
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-[30px] p-8 shadow-xl space-y-6">
            <p className="text-gray-600 font-display leading-relaxed">
              {source === 'desktop' 
                ? 'You can now return to the Meeting Copilot desktop app.' 
                : 'Authorization was successful. You will be redirected back to Meeting Copilot desktop app.'
              }
            </p>
            
            <div className="space-y-4">
              {source !== 'desktop' && (
                <>
                  <button 
                    onClick={handleManualRedirect}
                    className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-display font-medium transition-all duration-300 group relative overflow-hidden flex items-center justify-center shadow-lg"
                  >
                    <span className="relative z-10">Open Meeting Copilot Desktop App</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </button>
                  
                  <p className="text-sm text-gray-500 font-display">
                    If the button above doesn&apos;t work, you can{' '}
                    <button 
                      onClick={handleManualRedirect}
                      className="text-gray-900 hover:text-gray-700 underline font-medium transition-colors duration-200"
                    >
                      try this link
                    </button>
                    {' '}or copy the token below.
                  </p>
                </>
              )}
              
              {/* Debug/Test button for development */}
              {process.env.NODE_ENV === 'development' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-[15px] p-4">
                  <p className="text-xs text-yellow-800 font-display mb-3">Development Test:</p>
                  <button 
                    onClick={() => {
                      const testUrl = `${config.protocolScheme}://auth-success?token=test-token-123`;
                      console.log('Testing protocol URL:', testUrl);
                      window.location.href = testUrl;
                    }}
                    className="text-xs bg-yellow-200 hover:bg-yellow-300 text-yellow-800 px-3 py-1.5 rounded-[8px] font-display font-medium transition-colors duration-200"
                  >
                    Test Protocol Redirect
                  </button>
                </div>
              )}
              
              {token && (
                <div className="bg-gray-50 rounded-[15px] p-4">
                  <p className="text-xs text-gray-600 font-display mb-2">Session Token:</p>
                  <code className="text-xs bg-white p-3 rounded-[8px] border block break-all font-display">
                    {token.substring(0, 50)}...
                  </code>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Meeting Copilot Branding */}
        <div className="mt-12 flex items-center justify-center text-gray-400">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center mr-3 shadow-lg">
            <motion.img 
              src="/logo.png" 
              alt="Meeting Copilot Logo" 
              className="w-5 h-5 object-contain"
              animate={{ rotate: 360 }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          </div>
          <span className="text-sm font-display">Powered by Meeting Copilot</span>
        </div>
      </motion.div>
    </div>
  );
}

export default function AuthSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f0f1f5] flex flex-col justify-center py-12 px-4">
        <style jsx>{`
          /* PP Neue Montreal Font Faces */
          @font-face {
            font-family: "PP Neue Montreal";
            src: url("/fonts/ppneuemontreal-thin.otf") format("opentype");
            font-weight: 100;
            font-style: normal;
            font-display: swap;
          }

          @font-face {
            font-family: "PP Neue Montreal";
            src: url("/fonts/ppneuemontreal-book.otf") format("opentype");
            font-weight: 400;
            font-style: normal;
            font-display: swap;
          }

          @font-face {
            font-family: "PP Neue Montreal";
            src: url("/fonts/ppneuemontreal-medium.otf") format("opentype");
            font-weight: 500;
            font-style: normal;
            font-display: swap;
          }

          @font-face {
            font-family: "PP Neue Montreal";
            src: url("/fonts/ppneuemontreal-bold.otf") format("opentype");
            font-weight: 700;
            font-style: normal;
            font-display: swap;
          }

          .font-display {
            font-family: "PP Neue Montreal", -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }

          .text-heading {
            color: #1f2937;
          }
        `}</style>

        <div className="max-w-md mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
              <motion.img 
                src="/logo.png" 
                alt="Meeting Copilot Logo" 
                className="w-6 h-6 object-contain"
                animate={{ rotate: 360 }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </div>
          </div>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600 font-display">Loading...</p>
        </div>
      </div>
    }>
      <AuthSuccessContent />
    </Suspense>
  );
} 
 