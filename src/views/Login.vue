<template>
  <div class="login-page">
    <div class="login-panel">
      <div class="brand">
        <el-icon size="44"><Notebook /></el-icon>
        <h1>计算机学科在线作业系统</h1>
        <p>作业发布 · 在线提交 · 教师批改 · 数据统计</p>
        <div class="brand-tags">
          <el-tag effect="dark">SpringBoot</el-tag>
          <el-tag effect="dark" type="success">Vue 3</el-tag>
          <el-tag effect="dark" type="warning">MySQL</el-tag>
        </div>
      </div>
      <el-card class="login-card" shadow="never">
        <h2>用户登录</h2>
        <el-form ref="formRef" :model="form" :rules="rules" size="large" @keyup.enter="submit">
          <el-form-item prop="username">
            <el-input v-model="form.username" placeholder="请输入用户名" :prefix-icon="User" />
          </el-form-item>
          <el-form-item prop="password">
            <el-input v-model="form.password" type="password" show-password placeholder="请输入密码" :prefix-icon="Lock" />
          </el-form-item>
          <el-button type="primary" class="login-btn" :loading="loading" @click="submit">登 录</el-button>
        </el-form>
        <el-divider>演示账号（密码均为 123456）</el-divider>
        <div class="demo-accounts">
          <el-button @click="fill('admin')">管理员 admin</el-button>
          <el-button @click="fill('teacher01')">教师 teacher01</el-button>
          <el-button @click="fill('stu001')">学生 stu001</el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref()
const loading = ref(false)
const form = reactive({ username: '', password: '' })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}
function fill(username) {
  form.username = username
  form.password = '123456'
}
async function submit() {
  await formRef.value.validate()
  loading.value = true
  try {
    await userStore.login(form)
    router.push('/dashboard')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page { min-height: 100%; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #16345f 0%, #2f6fed 55%, #57a7ff 100%); padding: 24px; }
.login-panel { width: min(980px, 100%); display: grid; grid-template-columns: 1.1fr .9fr; gap: 42px; align-items: center; }
.brand { color: #fff; }
.brand h1 { font-size: 38px; margin: 20px 0 12px; }
.brand p { color: #dbeafe; font-size: 16px; }
.brand-tags { display: flex; gap: 10px; margin-top: 26px; }
.login-card { border-radius: 14px; padding: 12px 10px; }
.login-card h2 { text-align: center; margin: 8px 0 26px; }
.login-btn { width: 100%; }
.demo-accounts { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
@media (max-width: 820px) { .login-panel { grid-template-columns: 1fr; } .brand { text-align: center; } .brand-tags { justify-content: center; } }
</style>
