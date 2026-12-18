<template>
  <div class="page-card">
    <div class="toolbar">
      <el-select v-model="query.assignmentId" placeholder="选择作业" clearable style="width: 260px" @change="load">
        <el-option v-for="a in assignments" :key="a.id" :label="a.title" :value="a.id" />
      </el-select>
      <el-select v-model="query.status" placeholder="提交状态" clearable style="width: 160px" @change="load">
        <el-option label="已提交" value="SUBMITTED" />
        <el-option label="已批改" value="GRADED" />
        <el-option label="已退回" value="RETURNED" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="load">查询</el-button>
      <div class="spacer"></div>
      <el-button v-if="!userStore.isStudent" :disabled="!query.assignmentId" @click="showUnsubmitted">未交名单</el-button>
    </div>
    <el-table :data="records" border stripe>
      <el-table-column prop="assignmentTitle" label="作业" min-width="170" />
      <el-table-column prop="studentName" label="学生" width="110" />
      <el-table-column prop="username" label="学号账号" width="120" />
      <el-table-column label="状态" width="110">
        <template #default="{ row }"><el-tag :type="tagType(row.status)">{{ statusText(row.status) }}</el-tag></template>
      </el-table-column>
      <el-table-column label="迟交" width="80">
        <template #default="{ row }"><el-tag v-if="row.isLate" type="danger">迟交</el-tag><span v-else>否</span></template>
      </el-table-column>
      <el-table-column prop="version" label="提交次数" width="100" />
      <el-table-column prop="score" label="得分" width="90" />
      <el-table-column prop="submitTime" label="提交时间" width="170" />
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="showDetail(row)">查看</el-button>
          <el-button v-if="!userStore.isStudent" size="small" type="primary" @click="openGrade(row)">批改</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination">
      <el-pagination v-model:current-page="query.page" v-model:page-size="query.size" :total="total"
        layout="total, sizes, prev, pager, next" @current-change="load" @size-change="load" />
    </div>

    <el-dialog v-model="gradeVisible" title="批改作业" width="560px">
      <el-descriptions :column="1" border class="mb">
        <el-descriptions-item label="学生">{{ current?.studentName }}</el-descriptions-item>
        <el-descriptions-item label="提交内容">{{ current?.content || '无文字内容' }}</el-descriptions-item>
        <el-descriptions-item label="附件链接">{{ current?.fileUrl || '无' }}</el-descriptions-item>
      </el-descriptions>
      <el-form label-width="90px">
        <el-form-item label="处理方式">
          <el-radio-group v-model="gradeForm.returned">
            <el-radio :value="false">打分</el-radio>
            <el-radio :value="true">退回重交</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="!gradeForm.returned" label="分数">
          <el-input-number v-model="gradeForm.score" :min="0" :max="1000" />
        </el-form-item>
        <el-form-item label="评语"><el-input v-model="gradeForm.comment" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="gradeVisible = false">取消</el-button>
        <el-button type="primary" @click="doGrade">保存批改</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="detailVisible" title="提交详情" size="480px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="作业">{{ current?.assignmentTitle }}</el-descriptions-item>
        <el-descriptions-item label="学生">{{ current?.studentName }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ statusText(current?.status) }}</el-descriptions-item>
        <el-descriptions-item label="得分">{{ current?.score ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="评语">{{ current?.comment || '-' }}</el-descriptions-item>
        <el-descriptions-item label="提交内容">{{ current?.content || '-' }}</el-descriptions-item>
        <el-descriptions-item label="附件链接">{{ current?.fileUrl || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-drawer>

    <el-dialog v-model="unsubmittedVisible" title="未交名单" width="520px">
      <el-table :data="unsubmitted" border>
        <el-table-column prop="username" label="账号" />
        <el-table-column prop="realName" label="姓名" />
      </el-table>
      <el-empty v-if="!unsubmitted.length" description="全班已提交" />
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { assignmentApi, submissionApi } from '../api'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()
const records = ref([])
const assignments = ref([])
const unsubmitted = ref([])
const total = ref(0)
const current = ref(null)
const gradeVisible = ref(false)
const detailVisible = ref(false)
const unsubmittedVisible = ref(false)
const query = reactive({ page: 1, size: 10, assignmentId: null, status: '' })
const gradeForm = reactive({ score: null, comment: '', returned: false })

async function load() {
  const data = await submissionApi.page(query)
  records.value = data.records
  total.value = data.total
}
function statusText(s) { return { SUBMITTED: '已提交', GRADED: '已批改', RETURNED: '已退回' }[s] || s }
function tagType(s) { return { SUBMITTED: 'warning', GRADED: 'success', RETURNED: 'danger' }[s] || '' }
function showDetail(row) { current.value = row; detailVisible.value = true }
function openGrade(row) {
  current.value = row
  Object.assign(gradeForm, { score: row.score, comment: row.comment || '', returned: false })
  gradeVisible.value = true
}
async function doGrade() {
  await submissionApi.grade(current.value.id, gradeForm)
  ElMessage.success('批改成功')
  gradeVisible.value = false
  load()
}
async function showUnsubmitted() {
  unsubmitted.value = await submissionApi.unsubmitted(query.assignmentId)
  unsubmittedVisible.value = true
}
onMounted(async () => {
  const data = await assignmentApi.page({ page: 1, size: 100 })
  assignments.value = data.records
  load()
})
</script>

<style scoped>.mb { margin-bottom: 18px; }</style>
