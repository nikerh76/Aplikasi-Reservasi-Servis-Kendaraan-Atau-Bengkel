import 'dotenv/config'
import { z } from 'zod'

const schema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL wajib diisi'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET minimal 16 karakter'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  PORT: z.coerce.number().default(5000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  ADMIN_EMAIL: z.string().email().default('admin@autocare.com'),
  ADMIN_PASSWORD: z.string().min(8).default('Admin123!'),
})

const parsed = schema.safeParse(process.env)
if (!parsed.success) {
  console.error('Konfigurasi .env tidak valid:')
  for (const i of parsed.error.issues) console.error(` - ${i.path.join('.')}: ${i.message}`)
  console.error('Salin .env.example menjadi .env lalu isi nilainya.')
  process.exit(1)
}
export const env = parsed.data
