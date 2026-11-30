import { z } from 'zod'

const envSchema = z.object({
  VITE_SUPABASE_URL: z.url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(20),
})

export type Env = z.infer<typeof envSchema>

const result = envSchema.safeParse(import.meta.env)

/** Names of missing/invalid variables, empty when the environment is valid. */
export const invalidEnvKeys: readonly string[] = result.success
  ? []
  : [...new Set(result.error.issues.map((issue) => issue.path.join('.')))]

export function getEnv(): Env {
  if (!result.success) {
    throw new Error(`Invalid environment variables: ${invalidEnvKeys.join(', ')}`)
  }
  return result.data
}
