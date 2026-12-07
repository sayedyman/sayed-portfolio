import type { SanityImage } from './index'

export type SanityCertificate = {
  _id: string
  _createdAt?: string
  _updatedAt?: string
  title: string
  titleAr?: string
  issuer: string
  date?: string
  image?: SanityImage | null
  certificateUrl?: string
  description?: string
  descriptionAr?: string
  displayOrder?: number
}
