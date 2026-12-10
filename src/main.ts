import { createAxyl } from '@com2usplatform/hiveaxyl'
import { auth } from '@com2usplatform/hiveaxyl/auth'
import { token } from '@com2usplatform/hiveaxyl/token'
import { createLogin, type LoginResult } from './login'
import { publicConfig } from './public-config'
import './style.css'

const form = document.querySelector<HTMLFormElement>('#login')!
const username = document.querySelector<HTMLInputElement>('#username')!
const password = document.querySelector<HTMLInputElement>('#password')!
const submit = document.querySelector<HTMLButtonElement>('#submit')!
const logout = document.querySelector<HTMLButtonElement>('#logout')!
const title = document.querySelector<HTMLElement>('#title')!
const account = document.querySelector<HTMLElement>('#account')!
const accountMessage = document.querySelector<HTMLElement>('#account-message')!
const status = document.querySelector<HTMLElement>('#status')!

form.addEventListener('submit', (event) => event.preventDefault())

const loginMessages = new Map([
  ['username_verify_failed', '아이디 또는 비밀번호를 확인해 주세요.'],
  ['grant_required_missing', '이 앱에서는 기존 계정으로 로그인해 주세요.'],
  ['InvalidArgument', '아이디와 비밀번호 형식을 확인해 주세요.'],
  ['ResourceExhausted', '잠시 후 다시 시도해 주세요.'],
])

function report(result: Exclude<LoginResult, { kind: 'success' }>) {
  const code = result.kind === 'failure' ? result.error.code : result.code
  console.warn('Hive Axyl', { kind: result.kind, step: result.step, code })
  return code
}

function showLogin(message = '') {
  title.textContent = '로그인'
  account.hidden = true
  accountMessage.textContent = ''
  form.hidden = false
  status.textContent = message
}

function start() {
  const appId = import.meta.env.VITE_AXYL_APP_ID?.trim() || publicConfig.appId
  const clientId = import.meta.env.VITE_AXYL_CLIENT_ID?.trim() || publicConfig.clientId
  if (!appId || !clientId) {
    showLogin('Hive Axyl 앱 설정을 연결하면 로그인할 수 있습니다.')
    return
  }

  const created = createAxyl({ appId, clientId, modules: { auth: auth(), token: token() } })
  if (created.kind === 'failure') {
    console.warn('Hive Axyl 초기화', created.error.code)
    showLogin('로그인을 시작할 수 없습니다. HTTPS 또는 localhost에서 앱을 열어 주세요.')
    return
  }

  const axyl = created.client
  axyl.session.on('storagefallback', () => {})
  const login = createLogin(axyl, { clientId })
  let sessionVersion = 0
  let busy = false

  if (!axyl.session.isSignedIn()) showLogin()
  axyl.session.on('change', ({ state, reason }) => {
    sessionVersion += 1
    if (state === 'signedOut') {
      showLogin(reason === 'logout' ? '로그아웃되었습니다.' : '다시 로그인해 주세요.')
      username.focus()
    }
  })
  submit.disabled = false

  form.addEventListener('submit', async () => {
    if (busy || axyl.session.isSignedIn()) return
    const name = username.value.trim()
    if (!name || !password.value) {
      status.textContent = '아이디와 비밀번호를 입력해 주세요.'
      return
    }
    busy = true
    submit.disabled = true
    status.textContent = '로그인 중…'
    try {
      const result = await login.username(name, password.value)
      if (result.kind === 'success') {
        if (!axyl.session.isSignedIn() || axyl.session.playerId() !== result.playerId) return
        form.hidden = true
        account.hidden = false
        title.textContent = result.isBlock ? '이용 제한' : '로그인 완료'
        accountMessage.textContent = result.isBlock ? '이 계정의 이용이 제한되어 있습니다.' : `${name}님, 환영합니다.`
        status.textContent = result.isNewAccount ? '새 계정이 생성되었습니다.' : ''
        logout.focus()
        return
      }
      const code = report(result)
      if (!axyl.session.isSignedIn()) {
        status.textContent = loginMessages.get(code) ?? '로그인에 실패했습니다. 다시 시도해 주세요.'
      }
    } finally {
      password.value = ''
      busy = false
      submit.disabled = false
    }
  })

  logout.addEventListener('click', async () => {
    if (busy || !axyl.session.isSignedIn()) return
    busy = true
    logout.disabled = true
    status.textContent = '로그아웃 중…'
    const version = sessionVersion
    try {
      const result = await login.logout()
      if (result.sessionCleared || version !== sessionVersion || !axyl.session.isSignedIn()) return
      if (result.kind === 'success') {
        status.textContent = ''
        return
      }
      report(result)
      status.textContent = '로그아웃을 완료하지 못했습니다. 다시 시도해 주세요.'
    } finally {
      busy = false
      logout.disabled = false
    }
  })
}

start()
