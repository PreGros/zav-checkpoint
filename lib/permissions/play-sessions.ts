type PlaySessionPermissionContext = {
  isAdmin: boolean
  isCreator: boolean
  isParticipant: boolean
}

export function canEditPlaySession({
  isAdmin,
  isCreator,
  isParticipant,
}: PlaySessionPermissionContext) {
  return isAdmin || isCreator || isParticipant
}

export function canDeletePlaySession({
  isAdmin,
  isCreator,
}: Pick<PlaySessionPermissionContext, 'isAdmin' | 'isCreator'>) {
  return isAdmin || isCreator
}

export function canLeavePlaySession({
  isSelf,
  isParticipant,
}: {
  isSelf: boolean
  isParticipant: boolean
}) {
  return isSelf && isParticipant
}

export function canRemovePlaySessionParticipant({
  isAdmin,
  isCreator,
}: Pick<PlaySessionPermissionContext, 'isAdmin' | 'isCreator'>) {
  return isAdmin || isCreator
}