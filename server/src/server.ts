import { createApp } from './app.js'
import { env } from './config/env.js'
import { prisma } from './lib/prisma.js'

const server = createApp().listen(env.PORT, () => console.log(`AutoCare API berjalan di http://localhost:${env.PORT}/api`))
const shutdown = async () => { server.close(); await prisma.$disconnect(); process.exit(0) }
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
