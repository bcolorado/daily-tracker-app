export interface Profile {
  id: string
  displayName: string | null
  timezone: string
}

export interface ProfileUpdate {
  displayName?: string | null
  timezone?: string
}
