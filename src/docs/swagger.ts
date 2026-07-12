import swaggerJsdoc from 'swagger-jsdoc'

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'MaintainIQ API',
      version: '1.0.0',
      description: 'Maintenance management API for assets, issues, maintenance workflows, analytics, media uploads, and realtime notifications.',
    },
    servers: [
      { url: 'http://localhost:5000', description: 'Local development' },
      { url: 'https://api.maintainiq.example.com', description: 'Production' },
    ],
    tags: [
      { name: 'Health', description: 'Service health endpoints' },
      { name: 'Auth', description: 'Authentication and account management' },
      { name: 'Assets', description: 'Asset lifecycle and QR code operations' },
      { name: 'Issues', description: 'Issue reporting and assignment workflows' },
      { name: 'Maintenance', description: 'Maintenance inspection and completion workflows' },
      { name: 'Analytics', description: 'Dashboard and reporting analytics' },
      { name: 'Media', description: 'Cloudinary file upload and management' },
      { name: 'AI', description: 'AI-backed issue triage' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Validation failed' },
            errors: { type: 'array', items: { type: 'string' } },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Operation completed' },
            data: {},
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            name: { type: 'string', example: 'Ada Lovelace' },
            email: { type: 'string', example: 'ada@example.com' },
            role: { type: 'string', enum: ['Admin', 'Supervisor', 'Technician'] },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Login successful' },
            data: {
              type: 'object',
              properties: {
                user: { $ref: '#/components/schemas/User' },
                accessToken: { type: 'string' },
                refreshToken: { type: 'string' },
              },
            },
          },
        },
        Asset: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            name: { type: 'string', example: 'Boiler Unit 1' },
            assetCode: { type: 'string', example: 'AST-001' },
            category: { type: 'string', example: 'HVAC' },
            location: { type: 'string', example: 'Plant A' },
            status: { type: 'string', example: 'Healthy' },
            condition: { type: 'string', example: 'Good' },
          },
        },
        Issue: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            issueNumber: { type: 'string', example: 'ISS-1001' },
            title: { type: 'string', example: 'Pump vibration detected' },
            priority: { type: 'string', example: 'High' },
            status: { type: 'string', example: 'Reported' },
            category: { type: 'string', example: 'Maintenance' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/**/*.ts'],
}

export const swaggerSpec = swaggerJsdoc(options)
