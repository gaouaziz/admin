import { prisma } from '../../utils/prisma'

const optionalText = (value: unknown) => {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed || null
}

export default defineEventHandler(async (event) => {
  const body = await readBody<Record<string, unknown>>(event)
  const name = typeof body?.name === 'string' ? body.name.trim() : ''

  if (!name) {
    throw createError({ statusCode: 400, statusMessage: 'Le nom du client est obligatoire.' })
  }

  const email = optionalText(body.email)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Saisissez une adresse e-mail valide.' })
  }

  const licenseExpiryDate = optionalText(body.licenseExpiryDate)
  const parsedExpiryDate = licenseExpiryDate ? new Date(licenseExpiryDate) : null
  if (parsedExpiryDate && Number.isNaN(parsedExpiryDate.getTime())) {
    throw createError({ statusCode: 400, statusMessage: 'Saisissez une date d’expiration valide.' })
  }

  return prisma.client.create({
    data: {
      name,
      email,
      phone: optionalText(body.phone),
      clientType: optionalText(body.clientType),
      nationalityLanguage: optionalText(body.nationalityLanguage),
      driversLicenseNumber: optionalText(body.driversLicenseNumber),
      idCardPassportNumber: optionalText(body.idCardPassportNumber),
      licenseExpiryDate: parsedExpiryDate,
      source: optionalText(body.source) ?? 'BACKOFFICE',
      clientStatus: optionalText(body.clientStatus),
      notes: optionalText(body.notes),
      syncState: 'PENDING',
    },
  })
})
