<script setup lang="ts">
import { reactive, ref } from 'vue'
import { Hide, View } from '@element-plus/icons-vue'
import { useAppRouter } from '@app/router'
import { useSessionStore } from '@stores/session'
import PortalHeader from '@shared/components/PortalHeader.vue'
import '@/styles/pages/login.css'

const router = useAppRouter()
const session = useSessionStore()
const errorMessage = ref('')
const showPassword = ref(false)
const form = reactive({
  account: '',
  password: '',
})

const submit = async () => {
  errorMessage.value = ''

  try {
    await session.login(form.account, form.password)
    router.replace('/')
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '登录失败'
  }
}
</script>

<template>
  <main class="portal-page login-page">
    <PortalHeader />
    <div class="portal-surface login-surface">
      <section class="login-panel" aria-label="登录表单">
        <h1>用户登录</h1>

        <form class="login-form" @submit.prevent="submit">
          <label class="login-field">
            <span>邮箱 Email</span>
            <input v-model="form.account" autocomplete="username" type="email" />
          </label>
          <label class="login-field">
            <span>密码 Password</span>
            <input
              v-model="form.password"
              autocomplete="current-password"
              :type="showPassword ? 'text' : 'password'"
            />
            <button
              class="password-toggle"
              type="button"
              :aria-label="showPassword ? '隐藏密码' : '显示密码'"
              @click="showPassword = !showPassword"
            >
              <component :is="showPassword ? Hide : View" />
            </button>
          </label>

          <p v-if="errorMessage" class="form-error">{{ errorMessage }}</p>

          <button class="primary-button" type="submit" :disabled="session.state.loading">
            {{ session.state.loading ? '登录中...' : '登录 Sign In' }}
          </button>
        </form>

        <div class="login-links">
          <a href="#" @click.prevent>忘记密码？ <span>Forgot your password?</span></a>
          <a href="#" @click.prevent>没有账户？ <span>No account? Sign up here.</span></a>
        </div>
      </section>
    </div>
  </main>
</template>
