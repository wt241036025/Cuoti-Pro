<template>
  <div class="auth-overlay">
    <div class="auth-container">
      <div class="auth-card">
        <!-- Logo -->
        <div class="auth-logo">
          <div class="auth-logo-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
              <path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z" />
            </svg>
          </div>
          <div class="auth-title">智学错题</div>
          <div class="auth-subtitle">AI 驱动的个性化学习伴侣</div>
        </div>

        <!-- Tab 切换 -->
        <div class="auth-tabs">
          <div class="auth-tab" :class="{ active: activeTab === 'login' }" @click="activeTab = 'login'">
            登录
          </div>
          <div class="auth-tab" :class="{ active: activeTab === 'register' }" @click="activeTab = 'register'">
            注册
          </div>
        </div>

        <!-- 登录表单 -->
        <el-form
          v-if="activeTab === 'login'"
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="auth-form active"
          @submit.prevent="handleLogin"
        >
          <el-form-item prop="account">
            <el-input
              v-model="loginForm.account"
              placeholder="邮箱 / 手机号 / 学号"
              :prefix-icon="Message"
              size="large"
            />
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="密码"
              :prefix-icon="Lock"
              size="large"
              show-password
            />
          </el-form-item>
          <div class="auth-options">
            <el-checkbox v-model="loginForm.remember">记住我</el-checkbox>
            <a href="#" class="auth-link">忘记密码？</a>
          </div>
          <el-button
            type="primary"
            size="large"
            style="width: 100%; border-radius: 980px;"
            :loading="loading"
            @click="handleLogin"
          >
            登录
          </el-button>

          <!-- 第三方登录 -->
          <div class="auth-divider">其他登录方式</div>
          <div class="auth-social">
            <div class="auth-social-btn">
              <el-icon style="color: #07c160;"><ChatDotRound /></el-icon>
              微信
            </div>
            <div class="auth-social-btn">
              <el-icon style="color: #ff4d4f;"><Avatar /></el-icon>
              QQ
            </div>
            <div class="auth-social-btn">
              <el-icon style="color: #000000;"><Apple /></el-icon>
              Apple
            </div>
          </div>
        </el-form>

        <!-- 注册表单 -->
        <el-form
          v-else
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules"
          class="auth-form active"
          @submit.prevent="handleRegister"
        >
          <!-- 角色选择 -->
          <div class="role-label">选择角色</div>
          <div class="role-select">
            <div
              v-for="role in roles"
              :key="role.value"
              class="role-option"
              :class="{ selected: registerForm.role === role.value }"
              @click="registerForm.role = role.value"
            >
              <div class="role-icon">
                <el-icon><component :is="role.icon" /></el-icon>
              </div>
              <div class="role-name">{{ role.label }}</div>
              <div class="role-desc">{{ role.desc }}</div>
            </div>
          </div>

          <el-form-item prop="nickname">
            <el-input v-model="registerForm.nickname" placeholder="昵称" :prefix-icon="User" size="large" />
          </el-form-item>
          <el-form-item prop="account">
            <el-input v-model="registerForm.account" placeholder="邮箱 / 手机号" :prefix-icon="Message" size="large" />
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="registerForm.password"
              type="password"
              placeholder="设置密码（8-20位）"
              :prefix-icon="Lock"
              size="large"
              show-password
              @input="checkPasswordStrength"
            />
            <div class="password-strength">
              <div class="strength-bar" :class="strengthClass[0]"></div>
              <div class="strength-bar" :class="strengthClass[1]"></div>
              <div class="strength-bar" :class="strengthClass[2]"></div>
            </div>
            <div class="strength-text" :style="{ color: strengthColor }">{{ strengthText }}</div>
          </el-form-item>
          <el-form-item prop="confirmPassword">
            <el-input
              v-model="registerForm.confirmPassword"
              type="password"
              placeholder="确认密码"
              :prefix-icon="Lock"
              size="large"
              show-password
            />
          </el-form-item>

          <el-checkbox v-model="registerForm.agree">
            我已阅读并同意<a href="#" class="auth-link">用户协议</a>和<a href="#" class="auth-link">隐私政策</a>
          </el-checkbox>

          <el-button
            type="primary"
            size="large"
            style="width: 100%; border-radius: 980px; margin-top: 16px;"
            :loading="loading"
            @click="handleRegister"
          >
            注册并登录
          </el-button>
        </el-form>

        <div class="auth-footer">登录即代表你同意我们的服务条款</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Message, Lock, User, ChatDotRound, Avatar, School, Setting, UserFilled } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('login')
const loading = ref(false)
const loginFormRef = ref()
const registerFormRef = ref()

// 登录表单
const loginForm = reactive({
  account: '',
  password: '',
  remember: true
})

const loginRules = {
  account: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

// 注册表单
const registerForm = reactive({
  role: 'student',
  nickname: '',
  account: '',
  password: '',
  confirmPassword: '',
  agree: false
})

const registerRules = {
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  account: [{ required: true, message: '请输入邮箱或手机号', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, max: 20, message: '密码长度 8-20 位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 角色选项
const roles = [
  { value: 'student', label: '学生', desc: '上传作业、练习', icon: School },
  { value: 'teacher', label: '教师', desc: '布置、批改作业', icon: Setting },
  { value: 'parent', label: '家长', desc: '查看学习报告', icon: UserFilled }
]

// 密码强度
const strengthClass = ref(['', '', ''])
const strengthText = ref('密码强度：未输入')
const strengthColor = ref('var(--ink-tertiary)')

function checkPasswordStrength(password) {
  strengthClass.value = ['', '', '']

  if (!password) {
    strengthText.value = '密码强度：未输入'
    strengthColor.value = 'var(--ink-tertiary)'
    return
  }

  let strength = 0
  if (password.length >= 8) strength++
  if (password.length >= 12 && /[A-Z]/.test(password) && /[a-z]/.test(password)) strength++
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) strength++

  if (strength === 0 || strength === 1) {
    strengthClass.value = ['active-1', '', '']
    strengthText.value = '密码强度：弱'
    strengthColor.value = 'var(--danger)'
  } else if (strength === 2) {
    strengthClass.value = ['active-2', 'active-2', '']
    strengthText.value = '密码强度：中'
    strengthColor.value = 'var(--warning)'
  } else {
    strengthClass.value = ['active-3', 'active-3', 'active-3']
    strengthText.value = '密码强度：强'
    strengthColor.value = 'var(--success)'
  }
}

// 登录
async function handleLogin() {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      await userStore.login({
        account: loginForm.account,
        password: loginForm.password
      })
      ElMessage.success('登录成功')
      router.push('/')
    } catch (error) {
      // 错误已在 request.js 中处理
      // 如果后端还没接通，这里用 mock 数据演示
      mockLogin()
    } finally {
      loading.value = false
    }
  })
}

// 注册
async function handleRegister() {
  if (!registerFormRef.value) return
  await registerFormRef.value.validate(async (valid) => {
    if (!valid) return
    if (!registerForm.agree) {
      ElMessage.warning('请先同意用户协议')
      return
    }

    loading.value = true
    try {
      await userStore.register({
        role: registerForm.role,
        nickname: registerForm.nickname,
        account: registerForm.account,
        password: registerForm.password
      })
      ElMessage.success('注册成功')
      router.push('/')
    } catch (error) {
      mockLogin()
    } finally {
      loading.value = false
    }
  })
}

// Mock 登录（后端未接通时使用，方便先看效果）
function mockLogin() {
  userStore.token = 'mock-token-for-demo'
  userStore.userInfo = {
    nickname: registerForm.nickname || loginForm.account || '李同学',
    grade: '初二 · 3班',
    role: registerForm.role || 'student'
  }
  localStorage.setItem('token', userStore.token)
  localStorage.setItem('userInfo', JSON.stringify(userStore.userInfo))
  ElMessage.success('登录成功（演示模式）')
  router.push('/')
}
</script>

<style scoped lang="scss">
.auth-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background:
    radial-gradient(ellipse 60% 50% at 30% 20%, rgba(99, 102, 241, 0.15) 0%, transparent 60%),
    radial-gradient(ellipse 60% 50% at 70% 80%, rgba(139, 92, 246, 0.12) 0%, transparent 60%),
    radial-gradient(ellipse 80% 60% at 50% 50%, rgba(6, 182, 212, 0.06) 0%, transparent 70%),
    linear-gradient(180deg, #f8f9fc 0%, #eef2ff 100%);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.auth-container {
  width: 100%;
  max-width: 440px;
}

.auth-card {
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(40px) saturate(180%);
  -webkit-backdrop-filter: blur(40px) saturate(180%);
  border-radius: var(--radius-lg);
  padding: 44px 38px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.1), 0 8px 24px rgba(99, 102, 241, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.6);
}

.auth-logo {
  text-align: center;
  margin-bottom: 30px;

  .auth-logo-icon {
    width: 72px;
    height: 72px;
    background: var(--gradient-primary);
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 18px;
    box-shadow: 0 12px 32px rgba(99, 102, 241, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.3);
  }

  .auth-title {
    font-size: 25px;
    font-weight: 700;
    letter-spacing: -0.02em;
    margin-bottom: 5px;
  }

  .auth-subtitle {
    font-size: 14px;
    color: var(--ink-tertiary);
  }
}

.auth-tabs {
  display: flex;
  gap: 4px;
  background: rgba(0, 0, 0, 0.04);
  padding: 4px;
  border-radius: var(--radius-sm);
  margin-bottom: 28px;

  .auth-tab {
    flex: 1;
    padding: 10px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.25s;
    color: var(--ink-secondary);
    text-align: center;

    &.active {
      background: var(--surface-solid);
      color: var(--ink);
      box-shadow: var(--shadow-sm);
    }
  }
}

.auth-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.auth-link {
  color: var(--accent);
  font-weight: 500;
}

.auth-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 24px 0;
  color: var(--ink-tertiary);
  font-size: 13px;

  &::before, &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: rgba(0, 0, 0, 0.08);
  }
}

.auth-social {
  display: flex;
  gap: 12px;

  .auth-social-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 12px;
    border: 1px solid rgba(0, 0, 0, 0.06);
    border-radius: var(--radius-sm);
    background: rgba(255, 255, 255, 0.6);
    cursor: pointer;
    transition: all 0.25s;
    font-size: 14px;
    font-weight: 500;

    &:hover {
      background: var(--surface-solid);
      box-shadow: var(--shadow-sm);
      transform: translateY(-2px);
    }
  }
}

.auth-footer {
  text-align: center;
  margin-top: 24px;
  font-size: 13px;
  color: var(--ink-tertiary);
}

/* 角色选择 */
.role-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
  margin-bottom: 10px;
}

.role-select {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;

  .role-option {
    flex: 1;
    padding: 16px 12px;
    border: 1.5px solid rgba(0, 0, 0, 0.06);
    border-radius: var(--radius-sm);
    text-align: center;
    cursor: pointer;
    transition: all 0.25s;
    background: rgba(255, 255, 255, 0.5);

    &:hover {
      border-color: rgba(99, 102, 241, 0.3);
      background: rgba(255, 255, 255, 0.8);
      transform: translateY(-2px);
    }

    &.selected {
      border-color: var(--accent);
      background: rgba(99, 102, 241, 0.06);
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.12);

      .role-icon {
        background: var(--gradient-primary);
        color: white;
        box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
      }
    }
  }

  .role-icon {
    width: 36px;
    height: 36px;
    margin: 0 auto 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    background: rgba(0, 0, 0, 0.04);
    transition: all 0.25s;
  }

  .role-name {
    font-size: 14px;
    font-weight: 600;
  }

  .role-desc {
    font-size: 11px;
    color: var(--ink-tertiary);
    margin-top: 2px;
  }
}

/* 密码强度 */
.password-strength {
  display: flex;
  gap: 4px;
  margin-top: 8px;
  width: 100%;

  .strength-bar {
    flex: 1;
    height: 3px;
    border-radius: 2px;
    background: rgba(0, 0, 0, 0.08);
    transition: background 0.3s;

    &.active-1 { background: var(--danger); }
    &.active-2 { background: var(--warning); }
    &.active-3 { background: var(--success); }
  }
}

.strength-text {
  font-size: 11px;
  margin-top: 4px;
}

:deep(.el-input__wrapper) {
  border-radius: var(--radius-sm);
  padding: 14px 16px;
}
</style>
