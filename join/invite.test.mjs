import test from 'node:test'
import assert from 'node:assert/strict'
import { inviteDestination } from './invite.mjs'
import { legacyInvitePath } from './legacy.mjs'

test('Android Chromium intent opens OneStep with the store as fallback', () => {
  const result = inviteDestination('abc123', 'Android Chrome/132.0')
  assert.match(result, /^intent:\/\/join\/ABC123#Intent;scheme=hybrid-training-diary;package=app\.hybrid\.diary;/)
  const encoded = result.match(/S\.browser_fallback_url=([^;]+);end$/)[1]
  assert.equal(decodeURIComponent(encoded), 'https://play.google.com/store/apps/details?id=app.hybrid.diary')
})

test('other browsers receive the OneStep scheme and invalid codes cannot form a URL', () => {
  assert.equal(inviteDestination('abc123', 'Safari/605.1'), 'hybrid-training-diary://join/ABC123')
  for (const code of [null, 'javascript:1', 'abc123;end', '/abc123']) {
    assert.equal(inviteDestination(code, 'Android Chrome/132.0'), null)
  }
})

test('only the original crew invite path redirects through GitHub Pages 404 handling', () => {
  assert.equal(legacyInvitePath('/join/abc123'), '/join/?code=ABC123')
  assert.equal(legacyInvitePath('/join/ABC123/'), '/join/?code=ABC123')
  for (const path of ['/join/', '/account-deletion', '/join/abc123/elsewhere', '/join/not-a-code']) {
    assert.equal(legacyInvitePath(path), null)
  }
})
