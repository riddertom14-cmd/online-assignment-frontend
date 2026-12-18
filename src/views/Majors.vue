<template>
  <div class="page-card">
    <div class="toolbar">
      <el-input v-model="query.keyword" placeholder="搜索专业名称或代码" clearable style="width: 260px" @keyup.enter="load" />
      <el-button type="primary" :icon="Search" @click="load">搜索</el-button>
      <div class="spacer"></div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新增专业</el-button>
    </div>
    <el-table :data="records" border stripe>
      <el-table-column prop="code" label="专业代码" width="160" />
      <el-table-column prop="name" label="专业名称" min-width="240" />
      <el-table-column prop="createTime" label="创建时间" width="190" />
      <el-table-column label="操作" width="160">
        <template #default="{ row }"><el-button size="small" @click="openEdit(row)">编辑</el-button><el-button size="small" type="danger" @click="remove(row)">删除</el-button></template>
      </el-table-column>
    </el-table>
    <div class="pagination"><el-pagination v-model:current-page="query.page" v-model:page-size="query.size" :total="total" layout="total, sizes, prev, pager, next" @current-change="load" @size-change="load" /></div>
    <el-dialog v-model="visible" :title="form.id ? '编辑专业' : '新增专业'" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="专业名称" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="专业代码" prop="code"><el-input v-model="form.code" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="visible=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template>
    </el-dialog>
  </div>
</template>
<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { majorApi } from '../api'
const records=ref([]);const total=ref(0);const visible=ref(false);const formRef=ref()
const query=reactive({page:1,size:10,keyword:''})
const form=reactive({id:null,name:'',code:''})
const rules={name:[{required:true,message:'请输入专业名称',trigger:'blur'}],code:[{required:true,message:'请输入专业代码',trigger:'blur'}]}
async function load(){const d=await majorApi.page(query);records.value=d.records;total.value=d.total}
function openCreate(){Object.assign(form,{id:null,name:'',code:''});visible.value=true}
function openEdit(row){Object.assign(form,{...row});visible.value=true}
async function save(){await formRef.value.validate();form.id?await majorApi.update(form.id,form):await majorApi.create(form);ElMessage.success('保存成功');visible.value=false;load()}
async function remove(row){await ElMessageBox.confirm(`确定删除专业「${row.name}」吗？`,'提示',{type:'warning'});await majorApi.delete(row.id);ElMessage.success('删除成功');load()}
onMounted(load)
</script>
