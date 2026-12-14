const packageName = 'app.hybrid.diary'
const scheme = 'hybrid-training-diary'
const storeUrl = 'https://play.google.com/store/apps/details?id=' + packageName

export function inviteDestination(code, userAgent) {
  if (!/^[a-f0-9]{6}$/i.test(code ?? '')) return null
  const path = 'join/' + code.toUpperCase()
  if (/Android/i.test(userAgent) && /Chrome\//i.test(userAgent)) {
    // Use a link activated by the visitor. Chrome handles the fallback if the app is absent.
    return 'intent://' + path + '#Intent;scheme=' + scheme + ';package=' + packageName +
      ';S.browser_fallback_url=' + encodeURIComponent(storeUrl) + ';end'
  }
  return scheme + '://' + path
}

const copy = {
  ko: ['?? ??', 'OneStep ??? ??? ?????. ?? ??? ??? ?? ??? ??? ? ???.',
    'OneStep ??', '?? ??', '?? ??? ?? ??? ???.'],
  ja: ['?????', 'OneStep??????????????????????????????????????',
    'OneStep???', '?????', '???????????????'],
  en: ['Crew invite', 'Open OneStep to preview the invite. You can enter the code below after installing the app.',
    'Open OneStep', 'Invite code', 'Check your invite link.'],
}

if (typeof window !== 'undefined') {
  const code = new URLSearchParams(window.location.search).get('code')
  const browserLanguage = navigator.language?.split('-')[0]
  const language = browserLanguage === 'ko' || browserLanguage === 'ja' ? browserLanguage : 'en'
  const [title, instructions, openLabel, codeLabel, invalid] = copy[language]
  const open = document.querySelector('#open')
  const codeText = document.querySelector('#code')
  const destination = inviteDestination(code, navigator.userAgent)
  document.documentElement.lang = language
  document.title = title + ' ? OneStep'
  document.querySelector('#title').textContent = title
  document.querySelector('#instructions').textContent = destination ? instructions : invalid
  document.querySelector('#store').href = storeUrl
  open.textContent = openLabel
  if (destination) {
    codeText.textContent = codeLabel + ' ? ' + code.toUpperCase()
    codeText.hidden = false
    open.href = destination
    open.hidden = false
  }
}
