import type { RequestHandler } from 'express'

declare module 'swagger-jsdoc' {
  const swaggerJsdoc: (options: unknown) => Record<string, unknown>
  export default swaggerJsdoc
}

declare module 'swagger-ui-express' {
  const swaggerUi: {
    serve: RequestHandler[]
    setup: (spec: unknown) => RequestHandler
  }
  export default swaggerUi
}

declare module 'morgan' {
  const morgan: (format?: string) => RequestHandler
  export default morgan
}
