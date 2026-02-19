import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/meeting-copilot',
  options: {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 10000,
    retryWrites: true,
    w: 'majority',
    readPreference: 'primary',
    compressors: ['zlib'],
    maxIdleTimeMS: 30000,
    heartbeatFrequencyMS: 10000,
  },
}));
