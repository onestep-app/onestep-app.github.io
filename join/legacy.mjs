export function legacyInvitePath(pathname) {
  const match = /^\/join\/([a-f0-9]{6})\/?$/i.exec(pathname)
  return match ? '/join/?code=' + match[1].toUpperCase() : null
}

if (typeof window !== 'undefined') {
  const redirect = legacyInvitePath(window.location.pathname)
  if (redirect) window.location.replace(redirect)
}
