import { z } from 'zod'

export const token = z.string().min(1)
