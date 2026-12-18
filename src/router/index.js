import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/login', component: () => import('../views/Login.vue') },
  {
    path: '/',
    component: () => import('../layout/MainLayout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '工作台' } },
      { path: 'assignments', component: () => import('../views/Assignments.vue'), meta: { title: '作业管理' } },
      { path: 'submissions', component: () => import('../views/Submissions.vue'), meta: { title: '提交与批改' } },
      { path: 'courses', component: () => import('../views/Courses.vue'), meta: { title: '课程管理' } },
      { path: 'classes', component: () => import('../views/Classes.vue'), meta: { title: '班级管理', roles: ['ADMIN'] } },
      { path: 'majors', component: () => import('../views/Majors.vue'), meta: { title: '专业管理', roles: ['ADMIN'] } },
      { path: 'users', component: () => import('../views/Users.vue'), meta: { title: '用户管理', roles: ['ADMIN'] } }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (to.path !== '/login' && !token) return next('/login')
  if (to.path === '/login' && token) return next('/dashboard')
  if (to.meta.roles && user && !to.meta.roles.includes(user.role)) return next('/dashboard')
  next()
})

export default router
