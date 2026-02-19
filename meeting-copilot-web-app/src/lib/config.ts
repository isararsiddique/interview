// Configuration for Meeting Copilot  - Always use localhost
export const config = {
  // Use the same protocol for both development and production to avoid OS registration issues
  protocolScheme: 'meeting-copilot',
  
  // API endpoints
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  webBaseUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3002',
}; 
 
 