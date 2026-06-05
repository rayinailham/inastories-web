import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import CreateNovel from '../views/CreateNovel.vue'
import CreateNovelManual from '../views/CreateNovelManual.vue'
import BrainstormINA from '../views/BrainstormINA.vue'
import NovelDetail from '../views/NovelDetail.vue'
import Settings from '../views/Settings.vue'
import ChatSessions from '../views/ChatSessions.vue'
import ChatView from '../views/ChatView.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/create',
    name: 'Create',
    component: CreateNovel
  },
  {
    path: '/create/manual',
    name: 'CreateManual',
    component: CreateNovelManual
  },
  {
    path: '/create/brainstorm',
    name: 'Brainstorm',
    component: BrainstormINA
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings
  },
  {
    path: '/novel/:slug',
    name: 'NovelDetail',
    component: NovelDetail,
    props: true
  },
  {
    path: '/novel/:slug/write/:chapterSlug?',
    name: 'ChapterEditor',
    component: () => import('../views/ChapterEditor.vue'),
    props: true
  },
  {
    path: '/chats',
    name: 'ChatSessions',
    component: ChatSessions
  },
  {
    path: '/chat/:id',
    name: 'ChatView',
    component: ChatView
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
