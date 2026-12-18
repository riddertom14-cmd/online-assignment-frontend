<template>
  <div class="page-card">
    <div class="toolbar">
      <el-input v-model="query.keyword" placeholder="搜索账号或姓名" clearable style="width: 240px" @keyup.enter="load" />
      <el-select v-model="query.role" placeholder="角色" clearable style="width: 140px" @change="load">
        <el-option label="管理员" value="ADMIN" /><el-option label="教师" value="TEACHER" /><el-option label="学生" value="STUDENT" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="load">搜索</el-button>
      <div class="spacer"></div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新增用户</el-button>
    </div>
    <el-table :data="records" border stripe>
      <el-table-column prop="username" label="账号" width="140" />
      <el-table-column prop="realName" label="姓名" width="120" />
      <el-table-column label="角色" width="110"><template #default="{ row }"><el-tag>{{ roleText(row.role) }}</el-tag></template></el-table-column>
      <el-table-column prop="className" label="班级" min-width="160" />
      <el-table-column prop="phone" label="手机号" width="140" />
      <el-table-column prop="email" label="邮箱" min-width="200" />
      <el-table-column label="状态" width="90"><template #default="{ row }"><el-tag :type="row.status ? 'success' : 'danger'">{{ row.status ? '启用' : '禁用' }}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }"><el-button size="small" @click="openEdit(row)">编辑</el-button><el-button size="small" type="danger" @click="remove(row)">删除</el-button></template>
      </el-table-column>
    </el-table>
    <div class="pagination"><el-pagination v-model:current-page="query.page" v-model:page-size="query.size" :total="total" layout="total, sizes, prev, pager, next" @current-change="load" @size-change="load" /></div>

    <el-dialog v-model="visible" :title="form.id ? '编辑用户' : '新增用户'" width="600px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="账号" prop="username"><el-input v-model="form.username" /></el-form-item>
        <el-form-item label="密码"><el-input v-model="form.password" type="password" show-password :placeholder="form.id ? '留空不修改' : '留空默认 123456'" /></el-form-item>
        <el-form-item label="姓名" prop="realName"><el-input v-model="form.realName" /></el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" style="width:100%"><el-option label="管理员" value="ADMIN" /><el-option label="教师" value="TEACHER" /><el-option label="学生" value="STUDENT" /></el-select>
        </el-form-item>
        <el-form-item v-if="form.role === 'STUDENT'" label="班级">
          <el-select v-model="form.classId" style="width:100%" placeholder="请选择班级"><el-option v-for="c in classes" :key="c.id" :label="c.name" :value="c.id" /></el-select>
        </el-form-item>
        <el-form-item label="手机号"><el-input v-model="form.phone" /></el-form-item>
        <el-form-item label="邮箱"><el-input v-model="form.email" /></el-form-item>
        <el-form-item label="状态"><el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="启用" inactive-text="禁用" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="visible=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template>
    </el-dialog>
  </div>
</template>
<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { classApi, userApi } from '../api'
const records=ref([]);const total=ref(0);const classes=ref([]);const visible=ref(false);const formRef=ref()
const query=reactive({page:1,size:10,keyword:'',role:''})
const form=reactive({id:null,username:'',password:'',realName:'',role:'STUDENT',classId:null,phone:'',email:'',status:1})
const rules={username:[{required:true,message:'请输入账号',trigger:'blur'}],realName:[{required:true,message:'请输入姓名',trigger:'blur'}],role:[{required:true,message:'请选择角色',trigger:'change'}]}
function roleText(r){return {ADMIN:'管理员',TEACHER:'教师',STUDENT:'学生'}[r]||r}
async function load(){const d=await userApi.page(query);records.value=d.records;total.value=d.total}
function openCreate(){Object.assign(form,{id:null,username:'',password:'',realName:'',role:'STUDENT',classId:null,phone:'',email:'',status:1});visible.value=true}
function openEdit(row){Object.assign(form,{...row,password:''});visible.value=true}
async function save(){await formRef.value.validate();form.id?await userApi.update(form.id,form):await userApi.create(form);ElMessage.success('保存成功');visible.value=false;load()}
async function remove(row){await ElMessageBox.confirm(`确定删除用户「${row.realName}」吗？`,'提示',{type:'warning'});await userApi.delete(row.id);ElMessage.success('删除成功');load()}
onMounted(async()=>{load();classes.value=await classApi.list()})
</script>
