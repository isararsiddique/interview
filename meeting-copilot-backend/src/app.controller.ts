import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('System')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Get application welcome message' })
  @ApiResponse({ status: 200, description: 'Welcome message' })
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('status')
  @ApiOperation({ summary: 'Get system status and available modules' })
  @ApiResponse({
    status: 200,
    description: 'System status',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string' },
        version: { type: 'string' },
        timestamp: { type: 'string' },
        modules: {
          type: 'object',
          properties: {
            users: { type: 'boolean' },
            sessions: { type: 'boolean' },
            aiRouting: { type: 'boolean' },
            websocket: { type: 'boolean' },
          },
        },
        features: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    },
  })
  getStatus() {
    return {
      status: 'operational',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      modules: {
        users: true,
        sessions: true,
        aiRouting: true,
        websocket: true,
      },
      features: [
        'User Authentication & Management',
        'Session Management',
        'Smart AI Routing (OpenAI/Gemini)',
        'Real-time WebSocket Communication',
        'Usage Tracking & Analytics',
        'Subscription Management',
        'JWT Authentication',
        'Rate Limiting',
        'API Documentation (Swagger)',
        'MongoDB Integration',
        'Voice & Screen Analysis',
        'Multimodal AI Processing',
      ],
      endpoints: {
        users: '/api/v1/users',
        sessions: '/api/v1/sessions',
        ai: '/api/v1/ai',
        websocket: '/ai (WebSocket)',
        docs: '/api/docs',
      },
    };
  }
}
