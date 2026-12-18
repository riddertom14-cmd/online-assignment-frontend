<template>
  <div class="page-card">
    <div class="toolbar">
      <el-input v-model="query.keyword" placeholder="搜索作业标题" clearable style="width: 240px" @keyup.enter="load" />
      <el-button type="primary" :icon="Search" @click="load">搜索</el-button>
      <div class="spacer"></div>
      <el-button v-if="!userStore.isStudent" type="primary" :icon="Plus" @click="openCreate">发布作业</el-button>
    </div>
    <el-table :data="records" border stripe>
      <el-table-column prop="title" label="作业标题" min-width="170" />
      <el-table-column prop="courseName" label="课程" min-width="140" />
      <el-table-column prop="className" label="班级" min-width="140" />
      <el-table-column prop="deadline" label="截止时间" width="170" />
      <el-table-column label="提交情况" width="120">
        <template #default="{ row }">{{ row.submittedCount }}/{{ row.totalStudents }}</template>
      </el-table-column>
      <el-table-column label="状态" width="110">
        <template #default="{ row }">
          <el-tag :type="statusType(row)">{{ statusText(row) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column v-if="userStore.isStudent" label="我的成绩" width="100">
        <template #default="{ row }">{{ row.myScore ?? '-' }}</template>
      </el-table-column>
      <el-table-column label="操作" width="250" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="showDetail(row)">详情</el-button>
          <el-button v-if="userStore.isStudent && row.myStatus !== 'GRADED'" size="small" type="primary" @click="openSubmit(row)">
            {{ row.myStatus === 'NOT_SUBMITTED' ? '提交' : '重新提交' }}
          </el-button>
          <template v-if="!userStore.isStudent">
            <el-button size="small" @click="openEdit(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="remove(row)">删除</el-button>
          </template>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination">
      <el-pagination v-model:current-page="query.page" v-model:page-size="query.size" :total="total"
        layout="total, sizes, prev, pager, next" @current-change="load" @size-change="load" />
    </div>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑作业' : '发布作业'" width="620px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="课程" prop="courseId">
          <el-select v-model="form.courseId" placeholder="请选择课程" style="width: 100%" @change="onCourseChange">
            <el-option v-for="c in courses" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="班级" prop="classId">
          <el-select v-model="form.classId" placeholder="请选择班级" style="width: 100%">
            <el-option v-for="c in availableClasses" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="标题" prop="title"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="作业要求" prop="content"><el-input v-model="form.content" type="textarea" :rows="5" /></el-form-item>
        <el-form-item label="截止时间" prop="deadline">
          <el-date-picker v-model="form.deadline" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" style="width: 100%" />
        </el-form-item>
        <el-form-item label="满分"><el-input-number v-model="form.totalScore" :min="1" :max="1000" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="submitVisible" title="提交作业" width="620px">
      <el-form label-width="90px">
        <el-form-item label="作业">{{ current?.title }}</el-form-item>
        <el-form-item label="提交内容"><el-input v-model="submitForm.content" type="textarea" :rows="7" placeholder="填写作业内容、代码说明或完成情况" /></el-form-item>
        <el-form-item label="附件链接"><el-input v-model="submitForm.fileUrl" placeholder="可选：网盘或代码仓库链接" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="submitVisible = false">取消</el-button>
        <el-button type="primary" @click="doSubmit">确认提交</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="detailVisible" title="作业详情" size="480px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="标题">{{ current?.title }}</el-descriptions-item>
        <el-descriptions-item label="课程">{{ current?.courseName }}</el-descriptions-item>
        <el-descriptions-item label="班级">{{ current?.className }}</el-descriptions-item>
        <el-descriptions-item label="截止时间">{{ current?.deadline }}</el-descriptions-item>
        <el-descriptions-item label="满分">{{ current?.totalScore }}</el-descriptions-item>
        <el-descriptions-item label="作业要求">{{ current?.content }}</el-descriptions-item>
      </el-descriptions>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { assignmentApi, classApi, courseApi, submissionApi } from '../api'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()
const records = ref([])
const total = ref(0)
const courses = ref([])
const classes = ref([])
const query = reactive({ page: 1, size: 10, keyword: '' })
const dialogVisible = ref(false)
const submitVisible = ref(false)
const detailVisible = ref(false)
const current = ref(null)
const formRef = ref()
const form = reactive({ id: null, courseId: null, classId: null, title: '', content: '', deadline: '', totalScore: 100 })
const submitForm = reactive({ assignmentId: null, content: '', fileUrl: '' })
const rules = {
  courseId: [{ required: true, message: '请选择课程', trigger: 'change' }],
  classId: [{ required: true, message: '请选择班级', trigger: 'change' }],
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入作业要求', trigger: 'blur' }],
  deadline: [{ required: true, message: '请选择截止时间', trigger: 'change' }]
}
const availableClasses = computed(() => {
  const course = courses.value.find(c => c.id === form.courseId)
  if (!course?.classIds?.length) return classes.value
  return classes.value.filter(c => course.classIds.includes(c.id))
})
async function load() {
  const data = await assignmentApi.page(query)
  records.value = data.records
  total.value = data.total
}
async function loadOptions() {
  courses.value = await courseApi.list()
  classes.value = await classApi.list()
}
function statusText(row) {
  if (userStore.isStudent) return { NOT_SUBMITTED: '未提交', SUBMITTED: '已提交', GRADED: '已批改', RETURNED: '已退回' }[row.myStatus] || row.status
  return { DRAFT: '草稿', PUBLISHED: '已发布', CLOSED: '已截止' }[row.status] || row.status
}
function statusType(row) {
  const s = userStore.isStudent ? row.myStatus : row.status
  return { GRADED: 'success', PUBLISHED: 'success', SUBMITTED: 'warning', RETURNED: 'danger', CLOSED: 'info', NOT_SUBMITTED: 'danger' }[s] || ''
}
function openCreate() {
  Object.assign(form, { id: null, courseId: null, classId: null, title: '', content: '', deadline: '', totalScore: 100 })
  dialogVisible.value = true
}
function openEdit(row) {
  Object.assign(form, { ...row })
  dialogVisible.value = true
}
function onCourseChange() { form.classId = null }
async function save() {
  await formRef.value.validate()
  if (form.id) await assignmentApi.update(form.id, form)
  else await assignmentApi.create(form)
  ElMessage.success('保存成功')
  dialogVisible.value = false
  load()
}
async function remove(row) {
  await ElMessageBox.confirm(`确定删除作业「${row.title}」吗？提交记录也会一并删除。`, '提示', { type: 'warning' })
  await assignmentApi.delete(row.id)
  ElMessage.success('删除成功')
  load()
}
function showDetail(row) { current.value = row; detailVisible.value = true }
function openSubmit(row) {
  current.value = row
  Object.assign(submitForm, { assignmentId: row.id, content: '', fileUrl: '' })
  submitVisible.value = true
}
async function doSubmit() {
  await submissionApi.submit(submitForm)
  ElMessage.success('提交成功')
  submitVisible.value = false
  load()
}
onMounted(() => { load(); loadOptions() })
</script>
