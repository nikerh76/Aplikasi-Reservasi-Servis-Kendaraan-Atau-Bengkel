import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { PrismaClient } from '../generated/prisma/client.js'
import { env } from '../config/env.js'

/** Ubah DATABASE_URL (mysql://user:pass@host:port/db) menjadi konfigurasi pool MariaDB/MySQL. */
function poolConfig(url: string) {
  const u = new URL(url)
  return {
    host: u.hostname,
    port: u.port ? Number(u.port) : 3306,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ''),
    connectionLimit: 10,
    allowPublicKeyRetrieval: true, // MySQL 8 (caching_sha2_password) tanpa SSL, mis. Laragon
    timezone: 'Z',
  }
}

export function createPrisma(url = env.DATABASE_URL) {
  return new PrismaClient({ adapter: new PrismaMariaDb(poolConfig(url)) })
}

export const prisma = createPrisma()
export type Db = typeof prisma
