<template>
  <div>
    <el-row :gutter="16">
      <el-col v-for="card in cards" :key="card.label" :xs="12" :sm="8" :lg="4">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-value">{{ card.value ?? '-' }}</div>
          <div class="stat-label">{{ card.label }}</div>
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="16" class="chart-row">
      <el-col :xs="24" :lg="14">
        <div class="page-card">
          <h3>作业完成情况</h3>
          <div ref="barRef" class="chart"></div>
        </div>
      </el-col>
      <el-col :xs="24" :lg="10">
        <div class="page-card">
          <h3>成绩概览</h3>
          <div ref="pieRef" class="chart"></div>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="平均分">{{ stats.averageScore ?? '-' }}</el-descriptions-item>
            <el-descriptions-item label="最高分">{{ stats.maxScore ?? '-' }}</el-descriptions-item>
            <el-descriptions-item label="最低分">{{ stats.minScore ?? '-' }}</el-descriptions-item>
            <el-descriptions-item label="及格率">{{ stats.passRate ?? '-' }}%</el-descriptions-item>
          </el-descriptions>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import * as echarts from 'echarts'
import { statisticsApi } from '../api'

const stats = ref({})
const barRef = ref()
const pieRef = ref()
const cards = computed(() => [
  { label: '课程数量', value: stats.value.courseCount },
  { label: '作业数量', value: stats.value.assignmentCount },
  { label: '提交数量', value: stats.value.submissionCount },
  { label: '已批改', value: stats.value.gradedCount },
  { label: '学生人数', value: stats.value.studentCount },
  { label: '提交率', value: stats.value.submitRate == null ? '-' : stats.value.submitRate + '%' }
])

onMounted(async () => {
  stats.value = await statisticsApi.overview()
  const bar = echarts.init(barRef.value)
  bar.setOption({
    tooltip: {},
    xAxis: { type: 'category', data: ['作业', '提交', '已批改'] },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: [stats.value.assignmentCount || 0, stats.value.submissionCount || 0, stats.value.gradedCount || 0], itemStyle: { color: '#2f6fed' } }]
  })
  const pie = echarts.init(pieRef.value)
  const pass = stats.value.passRate || 0
  pie.setOption({
    tooltip: { trigger: 'item' },
    series: [{ type: 'pie', radius: ['45%', '70%'], data: [
      { value: pass, name: '及格率' },
      { value: Math.max(0, 100 - pass), name: '未及格率' }
    ] }]
  })
})
</script>

<style scoped>
.stat-card { text-align: center; margin-bottom: 16px; }
.stat-value { font-size: 30px; font-weight: 700; color: #2f6fed; }
.stat-label { color: #909399; margin-top: 6px; }
.chart-row { margin-top: 4px; }
.chart { height: 300px; }
h3 { margin-top: 0; }
</style>
