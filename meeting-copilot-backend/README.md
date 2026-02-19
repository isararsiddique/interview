# Cluely Backend - Real-Time AI Processing Server

## Overview

Cluely Backend is a high-performance NestJS API server that provides real-time AI assistance during meetings. It processes three types of input to deliver instant, contextual suggestions:

- **Screen Content**: Analyzes screen captures using Google Gemini Vision API
- **Voice Input**: Processes audio streams with OpenAI Whisper for speech-to-text
- **Text Prompts**: Handles direct text input through chat interface

## Tech Stack

- **Framework**: NestJS (Node.js)
- **Language**: TypeScript
- **Database**: MongoDB (with Mongoose ODM)
- **AI Services**: OpenAI GPT-4/4o, Google Gemini API
- **Real-time**: WebSocket (Socket.io)
- **Authentication**: JWT + Passport
- **Documentation**: Swagger/OpenAPI

## Core Module Architecture

### API Module Structure
```
src/
├── modules/
│   ├── ai/                 # Core AI Processing (OpenAI + Gemini)
│   │   ├── services/
│   │   │   ├── openai.service.ts
│   │   │   ├── gemini.service.ts
│   │   │   └── ai-orchestrator.service.ts
│   │   └── ai.controller.ts
│   │
│   ├── sessions/           # Real-time Session Management
│   │   ├── services/
│   │   │   ├── session.service.ts
│   │   │   └── context.service.ts
│   │   ├── schemas/
│   │   │   └── session.schema.ts
│   │   └── sessions.controller.ts
│   │
│   ├── screen/             # Screen Content Analysis
│   │   ├── services/
│   │   │   └── screen-analysis.service.ts
│   │   └── screen.controller.ts
│   │
│   ├── audio/              # Voice Input Processing
│   │   ├── services/
│   │   │   ├── audio-processing.service.ts
│   │   │   └── speech-to-text.service.ts
│   │   └── audio.controller.ts
│   │
│   ├── chat/               # Text Prompt Processing
│   │   ├── services/
│   │   │   └── chat.service.ts
│   │   └── chat.controller.ts
│   │
│   ├── users/              # User Management
│   │   ├── services/
│   │   │   └── users.service.ts
│   │   ├── schemas/
│   │   │   └── user.schema.ts
│   │   └── users.controller.ts
│   │
│   └── websocket/          # Real-time Communication
│       ├── gateways/
│       │   └── websocket.gateway.ts
│       └── services/
│           └── websocket.service.ts
│
├── common/
│   ├── guards/             # Authentication & Authorization
│   ├── interceptors/       # Logging, Caching, Transform
│   ├── pipes/              # Validation & Transformation
│   └── decorators/         # Custom Decorators
│
├── config/                 # Configuration Management
└── schemas/                # MongoDB Schemas & Models
```

### License & Activation APIs

The backend now exposes dedicated endpoints for issuing, activating, validating and revoking license keys that the desktop app as well as the Cluely web dashboard can call directly.

| Endpoint | Method | Guard | Description |
| --- | --- | --- | --- |
| `/license/activate` | POST | API Key | Activate or re-validate a license for a device instance |
| `/license/deactivate` | POST | API Key | Revoke the current device instance for a license |
| `/license/validate` | POST | API Key | Lightweight check used by the desktop app to confirm a license is still active |
| `/license/checkout` | GET | API Key | Returns the checkout URL configured for license purchases |
| `/license/issue` | POST | JWT | Admin endpoint to generate new license keys for a user/subscription |
| `/license/:licenseKey` | GET | JWT | Fetch license metadata and activation history |
| `/license/user/:userId` | GET | JWT | List all licenses owned by a user |

**API Key Guard**  
Set `LICENSE_API_KEY` (or `API_ACCESS_KEY`) in the backend `.env`. The desktop app forwards this value as a Bearer token so only trusted clients can hit the activation endpoints.

**Environment additions**
```
LICENSE_API_KEY=super-secret-string-shared-with-desktop
LICENSE_MAX_ACTIVATIONS=3
LICENSE_CHECKOUT_URL=https://cluely.com/pricing
```

Point the desktop build to the backend by setting `PAYMENT_ENDPOINT=https://<server>/license` so the existing Tauri commands map to these new routes.

## Core Functionality Implementation

### 1. Real-Time AI Processing Pipeline

**System Flow**:
```
Input Reception → Context Building → AI Processing → Response Generation → Real-time Delivery
     ↓                ↓                ↓                ↓                    ↓
Screen/Audio/Text → Session Context → OpenAI/Gemini → Suggestions → WebSocket Client
```

**API Endpoints**:
```typescript
// Core AI Processing
POST /api/ai/process           # Unified AI processing endpoint
GET  /api/ai/suggestions/:sessionId # Get real-time suggestions

// Session Management  
POST /api/sessions/start       # Start new AI assistance session
GET  /api/sessions/:id         # Get session context
PUT  /api/sessions/:id/context # Update session context
DELETE /api/sessions/:id       # End session
```

### 2. Screen Content Analysis

**Processing Flow**:
```
1. Screen capture received (Base64 image)
2. Image preprocessing and validation
3. Gemini Vision API analysis
4. Context extraction and platform detection
5. Session context update
6. AI suggestion generation
```

**API Endpoints**:
```typescript
POST /api/screen/analyze       # Analyze screen capture
POST /api/screen/batch         # Batch process multiple captures
GET  /api/screen/context/:sessionId # Get current screen context
```

### 3. Voice Input Processing

**Processing Flow**:
```
1. Audio stream chunks received
2. Audio format validation and preprocessing
3. OpenAI Whisper speech-to-text conversion
4. Text analysis and intent recognition
5. Context correlation with screen/text data
6. Contextual suggestions generation
```

**API Endpoints**:
```typescript
POST /api/audio/stream         # Process audio stream chunk
POST /api/audio/transcribe     # Full audio transcription
GET  /api/audio/context/:sessionId # Get audio context
```

### 4. Text Prompt Processing

**Processing Flow**:
```
1. Text prompt received from user
2. Session context enrichment
3. OpenAI GPT-4 processing with context
4. Response optimization and formatting
5. Real-time delivery via WebSocket
```

**API Endpoints**:
```typescript
POST /api/chat/message         # Process text message
GET  /api/chat/history/:sessionId # Get conversation history
POST /api/chat/context         # Update conversation context
```

## Core Services Implementation

### AI Orchestrator Service
```typescript
@Injectable()
export class AIOrchestratorService {
  constructor(
    private openaiService: OpenAIService,
    private geminiService: GeminiService,
    private sessionService: SessionService,
    private cacheService: CacheService
  ) {}

  async processInput(input: AIInput): Promise<AIResponse> {
    // 1. Get session context
    const session = await this.sessionService.getSession(input.sessionId);
    
    // 2. Process based on input type
    let analysis: any;
    switch (input.type) {
      case 'screen':
        analysis = await this.geminiService.analyzeScreen(input.data);
        break;
      case 'audio':
        analysis = await this.openaiService.transcribeAudio(input.data);
        break;
      case 'text':
        analysis = { transcript: input.data, type: 'text' };
        break;
    }
    
    // 3. Update session context
    await this.sessionService.updateContext(input.sessionId, analysis);
    
    // 4. Generate suggestions
    const suggestions = await this.generateSuggestions(input.sessionId);
    
    // 5. Cache and return
    await this.cacheService.cacheSuggestions(input.sessionId, suggestions);
    return { suggestions, context: session.context };
  }

  private async generateSuggestions(sessionId: string): Promise<Suggestion[]> {
    const context = await this.sessionService.getContext(sessionId);
    
    // Generate contextual suggestions using combined context
    const suggestions = await this.openaiService.generateSuggestions({
      screenContext: context.screen,
      audioContext: context.audio,
      textContext: context.text,
      combinedSummary: context.combined?.summary
    });

    return suggestions;
  }
}
```

### Session Service (Core Performance Component)
```typescript
@Injectable()
export class SessionService {
  constructor(
    @InjectModel(Session.name) private sessionModel: Model<Session>,
    private cacheService: CacheService
  ) {}

  async createSession(userId: string): Promise<Session> {
    const sessionId = uuidv4();
    
    const session = new this.sessionModel({
      sessionId,
      userId,
      status: 'active',
      metadata: {
        startTime: new Date(),
        lastActivity: new Date(),
        inputCounts: { screenCaptures: 0, audioChunks: 0, textPrompts: 0 }
      },
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    });

    return session.save();
  }

  async updateContext(sessionId: string, update: ContextUpdate): Promise<void> {
    const updateQuery: any = {
      'metadata.lastActivity': new Date(),
      updatedAt: new Date()
    };

    // Update specific context based on input type
    if (update.type === 'screen') {
      updateQuery['context.screen'] = update.data;
      updateQuery['$inc'] = { 'metadata.inputCounts.screenCaptures': 1 };
    } else if (update.type === 'audio') {
      updateQuery['context.audio.lastTranscript'] = update.data.transcript;
      updateQuery['$push'] = { 
        'context.audio.transcript': { 
          $each: [update.data.transcript], 
          $slice: -10 // Keep only last 10 transcripts
        }
      };
      updateQuery['$inc'] = { 'metadata.inputCounts.audioChunks': 1 };
    } else if (update.type === 'text') {
      updateQuery['$push'] = {
        'context.text.messages': {
          $each: [update.data],
          $slice: -50 // Keep only last 50 messages
        }
      };
      updateQuery['$inc'] = { 'metadata.inputCounts.textPrompts': 1 };
    }

    await this.sessionModel.updateOne(
      { sessionId },
      updateQuery
    );

    // Invalidate cache
    await this.cacheService.invalidateSession(sessionId);
  }

  async getSession(sessionId: string): Promise<Session> {
    // Try cache first
    let session = await this.cacheService.getSession(sessionId);
    
    if (!session) {
      session = await this.sessionModel
        .findOne({ sessionId, status: 'active' })
        .lean();
      
      if (session) {
        await this.cacheService.cacheSession(sessionId, session, 300); // 5 min cache
      }
    }

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return session;
  }
}
```

### WebSocket Gateway for Real-time Communication
```typescript
@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/ai-assistance'
})
export class AIWebSocketGateway {
  @WebSocketServer()
  server: Server;

  constructor(
    private aiOrchestrator: AIOrchestratorService,
    private sessionService: SessionService
  ) {}

  @SubscribeMessage('screen_capture')
  async handleScreenCapture(
    @MessageBody() data: { sessionId: string; image: string; timestamp: number },
    @ConnectedSocket() client: Socket
  ) {
    try {
      const response = await this.aiOrchestrator.processInput({
        sessionId: data.sessionId,
        type: 'screen',
        data: Buffer.from(data.image, 'base64'),
        timestamp: data.timestamp
      });

      // Send suggestions back to client
      client.emit('suggestions', {
        sessionId: data.sessionId,
        suggestions: response.suggestions,
        type: 'screen-based'
      });

    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  @SubscribeMessage('audio_chunk')
  async handleAudioChunk(
    @MessageBody() data: { sessionId: string; audio: number[]; timestamp: number },
    @ConnectedSocket() client: Socket
  ) {
    try {
      const response = await this.aiOrchestrator.processInput({
        sessionId: data.sessionId,
        type: 'audio',
        data: Buffer.from(data.audio),
        timestamp: data.timestamp
      });

      client.emit('suggestions', {
        sessionId: data.sessionId,
        suggestions: response.suggestions,
        type: 'voice-based'
      });

    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  @SubscribeMessage('text_prompt')
  async handleTextPrompt(
    @MessageBody() data: { sessionId: string; message: string; timestamp: number },
    @ConnectedSocket() client: Socket
  ) {
    try {
      const response = await this.aiOrchestrator.processInput({
        sessionId: data.sessionId,
        type: 'text',
        data: data.message,
        timestamp: data.timestamp
      });

      client.emit('suggestions', {
        sessionId: data.sessionId,
        suggestions: response.suggestions,
        type: 'text-based'
      });

    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }
}
```

## Performance Optimization Features

### 1. Intelligent Caching
- **Context Caching**: Similar contexts cached for 5 minutes
- **Suggestion Caching**: AI responses cached based on content similarity
- **Session Caching**: Active session data cached in Redis

### 2. Queue Processing
- **Audio Processing Queue**: Background transcription processing
- **Batch Image Analysis**: Multiple screen captures processed together
- **Priority Queuing**: Real-time requests prioritized over batch

### 3. Connection Optimization
- **Connection Pooling**: Optimized MongoDB connection management
- **WebSocket Rooms**: Efficient client grouping and broadcasting
- **Keep-Alive**: Persistent connections with heartbeat monitoring

## Environment Configuration

```bash
# Database
MONGODB_URI=mongodb://localhost:27017/cluely
REDIS_URL=redis://localhost:6379

# AI Services
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AI...

# Performance Settings
MAX_CONCURRENT_SESSIONS=1000
SESSION_TIMEOUT_HOURS=24
CACHE_TTL_SECONDS=300

# Security
JWT_SECRET=your-secret-key
ENCRYPTION_KEY=your-encryption-key
```

## API Documentation

### Swagger Setup
```typescript
const config = new DocumentBuilder()
  .setTitle('Cluely AI API')
  .setDescription('Real-time AI assistance for meetings')
  .setVersion('1.0')
  .addBearerAuth()
  .addTag('ai', 'AI Processing endpoints')
  .addTag('sessions', 'Session management')
  .addTag('screen', 'Screen analysis')
  .addTag('audio', 'Audio processing')
  .addTag('chat', 'Text chat processing')
  .build();
```

## Development Commands

```bash
# Start development server
npm run start:dev

# Run tests
npm run test
npm run test:e2e

# Build for production
npm run build

# Database operations
npm run migration:run
npm run seed:dev

# Performance monitoring
npm run monitor:performance
npm run analyze:queries
```

This simplified backend architecture focuses on delivering sub-second AI responses for real-time meeting assistance while maintaining enterprise-grade performance and scalability.





