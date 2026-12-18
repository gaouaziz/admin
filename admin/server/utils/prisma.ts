import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient
}

function getDatabaseUrl() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) return undefined

  const url = new URL(connectionString)
  const configuredCertificate = url.searchParams.get('sslrootcert')
  if (configuredCertificate && !existsSync(configuredCertificate)) {
    const mountedCertificate = resolve(process.cwd(), 'certs/postgres-server.crt')
    if (existsSync(mountedCertificate)) {
      url.searchParams.set('sslrootcert', mountedCertificate)
    }
  }

  return url.toString()
}

const ca = process.env.PG_CA_CERT?.replace(/\\n/g, '\n')
const adapter = new PrismaPg({
  connectionString: getDatabaseUrl(),
  ...(ca ? { ssl: { ca, rejectUnauthorized: true } } : {}),
})

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
