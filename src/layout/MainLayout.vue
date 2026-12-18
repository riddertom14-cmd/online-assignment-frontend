<template>
  <el-container class="layout">
    <el-aside width="220px" class="aside">
      <div class="logo">
        <el-icon size="26"><Notebook /></el-icon>
        <div>
          <div class="logo-title">在线作业系统</div>
          <div class="logo-sub">江西理工大学</div>
        </div>
      </div>
      <el-menu :default-active="$route.path" router class="menu">
        <el-menu-item index="/dashboard"><el-icon><DataBoard /></el-icon>工作台</el-menu-item>
        <el-menu-item index="/assignments"><el-icon><Document /></el-icon>作业管理</el-menu-item>
        <el-menu-item index="/submissions"><el-icon><EditPen /></el-icon>提交与批改</el-menu-item>
        <el-menu-item index="/courses"><el-icon><Reading /></el-icon>课程管理</el-menu-item>
        <template v-if="userStore.isAdmin">
          <el-menu-item index="/classes"><el-icon><School /></el-icon>班级管理</el-menu-item>
          <el-menu-item index="/majors"><el-icon><Collection /></el-icon>专业管理</el-menu-item>
          <el-menu-item index="/users"><el-icon><User /></el-icon>用户管理</el-menu-item>
        </template>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div class="page-title">{{ $route.meta.title || '在线作业系统' }}</div>
        <el-dropdown @command="handleCommand">
          <span class="user-info">
            <el-avatar size="32">{{ userStore.user?.realName?.slice(0, 1) }}</el-avatar>
            <span>{{ userStore.user?.realName }}</span>
            <el-tag size="small">{{ roleText }}</el-tag>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()
const roleText = computed(() => ({ ADMIN: '管理员', TEACHER: '教师', STUDENT: '学生' }[userStore.role] || ''))
function handleCommand(command) {
  if (command === 'logout') {
    userStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.layout { height: 100%; }
.aside { background: #1f3a5f; color: #fff; display: flex; flex-direction: column; }
.logo { display: flex; gap: 12px; align-items: center; padding: 22px 20px; border-bottom: 1px solid rgba(255,255,255,.12); }
.logo-title { font-size: 17px; font-weight: 700; }
.logo-sub { font-size: 12px; color: #b9c9dd; margin-top: 3px; }
.menu { border-right: none; background: transparent; flex: 1; }
.menu :deep(.el-menu-item) { color: #d7e3f2; }
.menu :deep(.el-menu-item:hover) { background: rgba(255,255,255,.08); }
.menu :deep(.el-menu-item.is-active) { background: #2f6fed; color: #fff; }
.header { background: #fff; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 1px 4px rgba(0,0,0,.06); }
.page-title { font-size: 18px; font-weight: 700; }
.user-info { display: flex; align-items: center; gap: 10px; cursor: pointer; }
.main { overflow-y: auto; }
@media (max-width: 768px) { .aside { width: 72px !important; } .logo div, .menu :deep(.el-menu-item) { font-size: 0; } }
</style>
