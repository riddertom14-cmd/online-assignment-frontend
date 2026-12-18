<template>
  <div class="page-card">
    <div class="toolbar">
      <el-input v-model="query.keyword" placeholder="搜索班级名称" clearable style="width: 240px" @keyup.enter="load" />
      <el-button type="primary" :icon="Search" @click="load">搜索</el-button>
      <div class="spacer"></div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新增班级</el-button>
    </div>
    <el-table :data="records" border stripe>
      <el-table-column prop="name" label="班级名称" min-width="200" />
      <el-table-column prop="majorName" label="所属专业" min-width="200" />
      <el-table-column prop="grade" label="年级" width="120" />
      <el-table-column label="操作" width="160">
        <template #default="{ row }"><el-button size="small" @click="openEdit(row)">编辑</el-button><el-button size="small" type="danger" @click="remove(row)">删除</el-button></template>
      </el-table-column>
    </el-table>
    <div class="pagination"><el-pagination v-model:current-page="query.page" v-model:page-size="query.size" :total="total" layout="total, sizes, prev, pager, next" @current-change="load" @size-change="load" /></div>
    <el-dialog v-model="visible" :title="form.id ? '编辑班级' : '新增班级'" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="班级名称" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="所属专业" prop="majorId"><el-select v-model="form.majorId" style="width:100%"><el-option v-for="m in majors" :key="m.id" :label="m.name" :value="m.id" /></el-select></el-form-item>
        <el-form-item label="年级" prop="grade"><el-input-number v-model="form.grade" :min="2020" :max="2035" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="visible=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template>
    </el-dialog>
  </div>
</template>
<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { classApi, majorApi } from '../api'
const records=ref([]);const total=ref(0);const majors=ref([]);const visible=ref(false);const formRef=ref()
const query=reactive({page:1,size:10,keyword:''})
const form=reactive({id:null,name:'',majorId:null,grade:2024})
const rules={name:[{required:true,message:'请输入班级名称',trigger:'blur'}],majorId:[{required:true,message:'请选择专业',trigger:'change'}],grade:[{required:true,message:'请输入年级',trigger:'blur'}]}
async function load(){const d=await classApi.page(query);records.value=d.records;total.value=d.total}
function openCreate(){Object.assign(form,{id:null,name:'',majorId:null,grade:2024});visible.value=true}
function openEdit(row){Object.assign(form,{...row});visible.value=true}
async function save(){await formRef.value.validate();form.id?await classApi.update(form.id,form):await classApi.create(form);ElMessage.success('保存成功');visible.value=false;load()}
async function remove(row){await ElMessageBox.confirm(`确定删除班级「${row.name}」吗？`,'提示',{type:'warning'});await classApi.delete(row.id);ElMessage.success('删除成功');load()}
onMounted(async()=>{load();majors.value=await majorApi.list()})
</script>
