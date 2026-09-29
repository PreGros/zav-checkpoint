export interface UserSessionSettings {
  sessionInviteMode: 'all' | 'whitelist' | 'blacklist' | 'none'
  whitelistedUserIds: string[]
  blacklistedUserIds: string[]
}