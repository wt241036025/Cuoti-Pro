import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api'

/**
 * userStore — 对接 Smart Learning Agent 后端认证
 *
 * ## 登录/注册流程（后端无 PoW，直接用户名+密码）
 *   POST /api/auth/login    →  { code:0, data: { user, access_token, token_type } }
 *   POST /api/auth/register →  { code:0, data: { user, access_token, token_type } }
 *   POST /api/auth/logout   →  { code:0, data: { logged_out: true } }
 *   GET  /api/auth/me       →  { code:0, data: user }
 *   PUT  /api/auth/me       →  { code:0, data: user }
 *   PUT  /api/auth/password →  { code:0, data: { updated: true } }
 */

export const useUserStore = defineStore('user', () => {

  /* ========== State ========== */
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))

  /* ========== Getters ========== */
  const isLoggedIn = computed(() => !!token.value)

  /* ========== Token 续期监听 ========== */
  if (typeof window !== 'undefined') {
    window.addEventListener('token-refresh', (e) => {
      token.value = e.detail
    })
  }

  /* ========== 认证方法 ========== */

  /**
   * 登录
   * @param {{ username: string, password: string }} form
   */
  async function login(form) {
    const res = await authApi.login({
      username: form.username,
      password: form.password
    })
    applyAuthData(res.data)
    return res
  }

  /**
   * 注册
   * @param {{ username: string, password: string, nickname: string, grade?: string, main_subject?: string }} form
   */
  async function register(form) {
    const res = await authApi.register({
      username: form.username,
      password: form.password,
      nickname: form.nickname,
      grade: form.grade || undefined,
      main_subject: form.main_subject || undefined
    })
    applyAuthData(res.data)
    return res
  }

  /**
   * 登出
   */
  async function logout() {
    try {
      await authApi.logout()
    } catch (e) {
      console.warn('[logout] API 调用失败（已忽略）:', e?.message)
    }
    clearLocalState()
  }

  /**
   * 刷新用户信息 GET /api/auth/me
   */
  async function fetchUserInfo() {
    const res = await authApi.getUserInfo()
    userInfo.value = res.data
    localStorage.setItem('userInfo', JSON.stringify(res.data))
    return res.data
  }

  /**
   * 更新个人资料 PUT /api/auth/me
   * @param {{ nickname?: string, grade?: string|null, school?: string|null, main_subject?: string|null }} data
   */
  async function updateProfile(data) {
    const res = await authApi.updateProfile(data)
    userInfo.value = { ...userInfo.value, ...res.data }
    localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
    return res.data
  }

  /**
   * 修改密码 PUT /api/auth/password
   */
  async function changePassword(currentPassword, newPassword) {
    const res = await authApi.changePassword({
      current_password: currentPassword,
      new_password: newPassword
    })
    return res.data
  }

  /* ======== 内部工具 ======== */

  function applyAuthData(data) {
    const { access_token, user } = data
    token.value = access_token
    userInfo.value = user
    localStorage.setItem('token', access_token)
    localStorage.setItem('userInfo', JSON.stringify(user))
  }

  function clearLocalState() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  function $reset() {
    clearLocalState()
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    login,
    register,
    logout,
    fetchUserInfo,
    updateProfile,
    changePassword,
    $reset
  }
})
