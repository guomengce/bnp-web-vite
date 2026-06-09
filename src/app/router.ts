import type { Component } from 'vue'
import { computed, markRaw, reactive } from 'vue'
import AssetsPage from '@pages/assets/AssetsPage.vue'
import CreditCardPage from '@pages/credit-card/CreditCardPage.vue'
import HomePage from '@pages/home/HomePage.vue'
import LoginPage from '@pages/login/LoginPage.vue'
import PortalModulePage from '@pages/modules/PortalModulePage.vue'
import RecordsPage from '@pages/records/RecordsPage.vue'
import ServicesPage from '@pages/services/ServicesPage.vue'
import SettingsPage from '@pages/settings/SettingsPage.vue'
import { useSessionStore } from '@stores/session'

export type RouteName =
  | 'home'
  | 'login'
  | 'trust'
  | 'services'
  | 'credit-card'
  | 'assets'
  | 'records'
  | 'settings'

export type AppRoute = {
  path: string
  name: RouteName
  title: string
  component: Component
  meta: {
    requiresAuth: boolean
  }
}

const routes: AppRoute[] = [
  {
    path: '/',
    name: 'home',
    title: 'BNP Privilege Trust',
    component: markRaw(HomePage),
    meta: {
      requiresAuth: true,
    },
  },
  {
    path: '/login',
    name: 'login',
    title: 'Login',
    component: markRaw(LoginPage),
    meta: {
      requiresAuth: false,
    },
  },
  {
    path: '/trust',
    name: 'trust',
    title: 'Trust',
    component: markRaw(PortalModulePage),
    meta: {
      requiresAuth: true,
    },
  },
  {
    path: '/services',
    name: 'services',
    title: 'Services',
    component: markRaw(ServicesPage),
    meta: {
      requiresAuth: true,
    },
  },
  {
    path: '/credit-card',
    name: 'credit-card',
    title: 'Credit Card',
    component: markRaw(CreditCardPage),
    meta: {
      requiresAuth: true,
    },
  },
  {
    path: '/assets',
    name: 'assets',
    title: 'Asset',
    component: markRaw(AssetsPage),
    meta: {
      requiresAuth: true,
    },
  },
  {
    path: '/records',
    name: 'records',
    title: 'Records',
    component: markRaw(RecordsPage),
    meta: {
      requiresAuth: true,
    },
  },
  {
    path: '/settings',
    name: 'settings',
    title: 'Settings',
    component: markRaw(SettingsPage),
    meta: {
      requiresAuth: true,
    },
  },
]

const state = reactive({
  path: window.location.pathname,
})

const findRoute = (path: string) => routes.find((route) => route.path === path) ?? routes[0]

const replacePath = (path: string) => {
  window.history.replaceState(null, '', path)
  state.path = path
}

window.addEventListener('popstate', () => {
  state.path = window.location.pathname
})

export const useAppRouter = () => {
  const session = useSessionStore()
  const currentRoute = computed(() => {
    const route = findRoute(state.path)

    if (route.meta.requiresAuth && !session.state.token) {
      return routes[1]
    }

    if (route.name === 'login' && session.state.token) {
      return routes[0]
    }

    return route
  })

  const push = (path: string) => {
    if (state.path !== path) {
      window.history.pushState(null, '', path)
      state.path = path
    }
  }

  const replace = (path: string) => {
    if (state.path !== path) {
      replacePath(path)
    }
  }

  return {
    routes,
    currentRoute,
    push,
    replace,
  }
}
