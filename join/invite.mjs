const messages = {
  ko: ['크루 초대', '앱을 열거나, 코드를 복사해 크루 가입 화면에 입력하세요.', '유효한 초대 코드가 없어요. 초대 링크를 다시 확인하세요.', '초대 코드', '개발용 앱 열기', '코드 복사', '코드를 복사했어요.', '코드를 선택했어요. 복사해 주세요.', 'Google Play에서 설치'],
  ja: ['クルーへの招待', 'アプリを開くか、コードをコピーしてクルー参加画面に入力してください。', '有効な招待コードがありません。招待リンクを確認してください。', '招待コード', '開発版アプリを開く', 'コードをコピー', 'コードをコピーしました。', '選択したコードをコピーしてください。', 'Google Playからインストール'],
  en: ['Crew invitation', 'Open the app or copy the code and enter it on the crew join screen.', 'This link has no valid invite code. Check the link you received.', 'Invite code', 'Open DEV app', 'Copy code', 'Code copied.', 'The code is selected. Copy it to continue.', 'Install from Google Play'],
}

const query = new URLSearchParams(location.search)
const requested = query.get('lang') ?? navigator.language.split('-')[0]
const lang = Object.hasOwn(messages, requested) ? requested : 'en'
const rawCode = query.get('code') ?? ''
const code = /^[A-Fa-f0-9]{6}$/.test(rawCode) ? rawCode.toUpperCase() : ''
const [title, instructions, invalid, codeLabel, open, copy, copied, select, store] = messages[lang]
const $ = (id) => document.getElementById(id)

document.documentElement.lang = lang
document.title = title + ' · OneStep:Log'
$('title').textContent = title
$('instructions').textContent = code ? instructions : invalid
$('store').textContent = store
for (const link of document.querySelectorAll('[hreflang]')) {
  const params = new URLSearchParams({ lang: link.hreflang })
  if (code) params.set('code', code)
  link.search = params.toString()
  if (link.hreflang === lang) link.setAttribute('aria-current', 'page')
}

if (code) {
  $('invite').hidden = false
  $('code-label').textContent = codeLabel
  $('code').value = code
  $('open').textContent = open
  $('open').href = 'hybrid-training-diary-dev://join/' + code
  $('copy').textContent = copy
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code)
      $('copy-status').textContent = copied
    } catch {
      $('code').focus()
      $('code').select()
      $('copy-status').textContent = select
    }
  })
}
