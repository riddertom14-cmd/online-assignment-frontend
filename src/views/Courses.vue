<template>
  <div class="page-card">
    <div class="toolbar">
      <el-input v-model="query.keyword" placeholder="搜索课程名称或代码" clearable style="width: 260px" @keyup.enter="load" />
      <el-button type="primary" :icon="Search" @click="load">搜索</el-button>
      <div class="spacer"></div>
      <el-button v-if="userStore.isAdmin" type="primary" :icon="Plus" @click="openCreate">新增课程</el-button>
    </div>
    <el-table :data="records" border stripe>
      <el-table-column prop="code" label="课程代码" width="120" />
      <el-table-column prop="name" label="课程名称" min-width="180" />
      <el-table-column prop="teacherName" label="授课教师" width="120" />
      <el-table-column prop="credit" label="学分" width="80" />
      <el-table-column prop="semester" label="学期" width="130" />
      <el-table-column label="面向班级" min-width="220">
        <template #default="{ row }">{{ row.classNames?.join('、') }}</template>
      </el-table-column>
      <el-table-column v-if="userStore.isAdmin" label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination"><el-pagination v-model:current-page="query.page" v-model:page-size="query.size" :total="total" layout="total, sizes, prev, pager, next" @current-change="load" @size-change="load" /></div>

    <el-dialog v-model="visible" :title="form.id ? '编辑课程' : '新增课程'" width="620px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="课程名称" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="课程代码" prop="code"><el-input v-model="form.code" /></el-form-item>
        <el-form-item label="授课教师" prop="teacherId">
          <el-select v-model="form.teacherId" style="width: 100%" placeholder="请选择教师">
            <el-option v-for="t in teachers" :key="t.id" :label="t.realName" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="面向班级">
          <el-select v-model="form.classIds" multiple style="width: 100%" placeholder="可多选">
            <el-option v-for="c in classes" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="学分"><el-input-number v-model="form.credit" :min="0" :step="0.5" /></el-form-item>
        <el-form-item label="学期" prop="semester"><el-input v-model="form.semester" placeholder="如 2026-2027-1" /></el-form-item>
        <el-form-item label="简介"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { classApi, courseApi, userApi } from '../api'
import { useUserStore } from '../stores/user'
const userStore = useUserStore()
const records = ref([]); const total = ref(0); const teachers = ref([]); const classes = ref([])
const query = reactive({ page: 1, size: 10, keyword: '' })
const visible = ref(false); const formRef = ref()
const form = reactive({ id: null, name: '', code: '', teacherId: null, classIds: [], credit: 2, semester: '2026-2027-1', description: '' })
const rules = { name: [{ required: true, message: '请输入课程名称', trigger: 'blur' }], code: [{ required: true, message: '请输入课程代码', trigger: 'blur' }], teacherId: [{ required: true, message: '请选择教师', trigger: 'change' }], semester: [{ required: true, message: '请输入学期', trigger: 'blur' }] }
async function load() { const d = await courseApi.page(query); records.value = d.records; total.value = d.total }
function openCreate() { Object.assign(form, { id: null, name: '', code: '', teacherId: null, classIds: [], credit: 2, semester: '2026-2027-1', description: '' }); visible.value = true }
function openEdit(row) { Object.assign(form, { ...row, classIds: [...(row.classIds || [])] }); visible.value = true }
async function save() { await formRef.value.validate(); form.id ? await courseApi.update(form.id, form) : await courseApi.create(form); ElMessage.success('保存成功'); visible.value = false; load() }
async function remove(row) { await ElMessageBox.confirm(`确定删除课程「${row.name}」吗？`, '提示', { type: 'warning' }); await courseApi.delete(row.id); ElMessage.success('删除成功'); load() }
onMounted(async () => { load(); classes.value = await classApi.list(); if (userStore.isAdmin) teachers.value = await userApi.list({ role: 'TEACHER' }) })
</script>
