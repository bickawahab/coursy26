import { createRouter, createWebHistory } from 'vue-router'
import StartView from '../views/StartView.vue'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {path: '/',
      name: 'home',
      component: HomeView

    },
  {
      path: '/classroom',
      name: 'Start',
      component: StartView
  },

    {
    path: '/single',
    name: 'SingleStartView',
    component: () => import('../views/SingleStartView.vue')
    },

    {
    path: '/single/quiz',
    name: 'SingleQuizView',
    component: () => import('../views/SingleQuizView.vue')
    },

    {
      path: '/poll/:id',
      name: 'PollView',
      component: () => import('../views/PollView.vue')
    },
    {
      path: '/lobby/:id',
      name: 'LobbyView',
      component: () => import('../views/LobbyView.vue')
    },
    {
      path: '/create/',
      name: 'CreateView',
      component: () => import('../views/CreateView.vue')
    },
    {
      path: '/result/:id',
      name: 'ResultView',
      component: () => import('../views/ResultView.vue')
    }
  ]
})

export default router
