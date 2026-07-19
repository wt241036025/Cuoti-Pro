<template>
  <div class="upload-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">作业上传与自动批改</h1>
      <p class="page-subtitle">支持图片（JPG / PNG）和 PDF 格式，上传后 AI 自动识别并批改</p>
    </div>

    <!-- 统计卡片 -->
    <div class="grid-4 stats-grid">
      <div
        v-for="item in stats"
        :key="item.label"
        class="stat-card"
        :class="`stat-${item.color}`"
      >
        <div class="stat-icon">
          <el-icon><component :is="item.icon" /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">
            {{ item.value }}<span class="stat-unit">{{ item.unit }}</span>
          </div>
          <div class="stat-label">{{ item.label }}</div>
        </div>
      </div>
    </div>

    <!-- 上传区域 -->
    <div class="upload-card">
      <el-upload
        ref="uploadRef"
        class="upload-area"
        drag
        multiple
        :auto-upload="false"
        :accept="acceptTypes"
        :on-change="handleFileChange"
        :file-list="fileList"
        :show-file-list="true"
      >
        <div class="upload-inner">
          <div class="upload-icon-wrapper">
            <el-icon class="upload-icon"><UploadFilled /></el-icon>
          </div>
          <div class="upload-text">将作业文件拖到此处，或<em>点击上传</em></div>
          <div class="upload-hint">支持 JPG、PNG、PDF 格式，单文件不超过 10MB，可同时上传多个文件</div>
        </div>
      </el-upload>

      <!-- 操作按钮 -->
      <div class="upload-actions" v-if="fileList.length > 0">
        <el-button
          type="primary"
          size="large"
          :loading="uploading"
          :disabled="fileList.length === 0"
          @click="submitUpload"
        >
          {{ uploading ? '批改中...' : `开始上传（${fileList.length} 个文件）` }}
        </el-button>
        <el-button size="large" :disabled="uploading" @click="clearFiles">清空列表</el-button>
      </div>

      <!-- 上传进度 -->
      <div class="progress-wrapper" v-if="uploading || progress === 100">
        <div class="progress-label">
          <span>{{ progress === 100 ? '批改完成' : '正在上传与 AI 批改...' }}</span>
          <span>{{ progress }}%</span>
        </div>
        <el-progress
          :percentage="progress"
          :status="progress === 100 ? 'success' : ''"
          :stroke-width="10"
          :show-text="false"
        />
      </div>
    </div>

    <!-- 最近批改结果 -->
    <div class="result-card">
      <div class="result-header">
        <div class="result-title">
          <el-icon><Document /></el-icon>
          <span>最近批改结果</span>
          <el-tag type="info" effect="plain" round>{{ tableData.length }} 条</el-tag>
        </div>
        <el-button text :loading="refreshing" @click="loadResults">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>

      <el-table
        :data="tableData"
        stripe
        highlight-current-row
        style="width: 100%"
        empty-text="暂无批改记录，上传作业后将自动展示"
      >
        <el-table-column prop="id" label="题号" width="90" align="center" />
        <el-table-column prop="subject" label="科目" width="100">
          <template #default="{ row }">
            <el-tag :type="getSubjectTagType(row.subject)" effect="plain" size="small">
              {{ row.subject }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="question" label="题目" show-overflow-tooltip min-width="220" />
        <el-table-column prop="score" label="得分" width="90" align="center">
          <template #default="{ row }">
            <span class="score-cell" :class="getScoreClass(row.score)">{{ row.score }}分</span>
          </template>
        </el-table-column>
        <el-table-column prop="errorType" label="错误类型" width="130">
          <template #default="{ row }">
            <el-tag v-if="row.errorType" type="danger" size="small" effect="light">
              {{ row.errorType }}
            </el-tag>
            <span v-else class="no-error">
              <el-icon><CircleCheck /></el-icon> 正确
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="knowledgePoint" label="知识点" width="160">
          <template #default="{ row }">
            <el-tag type="info" size="small" effect="plain">{{ row.knowledgePoint }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  UploadFilled, Document, Refresh, CircleCheck,
  Upload, TrendCharts, Warning
} from '@element-plus/icons-vue'
import { uploadApi } from '@/api'

/* ============ 常量 ============ */
// 允许的文件类型
const acceptTypes = '.jpg,.jpeg,.png,.pdf'
// 允许的 MIME 类型
const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']

/* ============ 响应式数据 ============ */
// 上传组件实例
const uploadRef = ref(null)
// 待上传文件列表
const fileList = ref([])
// 是否正在上传
const uploading = ref(false)
// 是否正在刷新
const refreshing = ref(false)
// 上传进度
const progress = ref(0)

// 统计数据（mock 初始值，后端接通后会被覆盖）
const stats = ref([
  { label: '本月上传', value: 12, unit: '份', icon: Upload, color: 'purple' },
  { label: '平均得分', value: 86, unit: '分', icon: TrendCharts, color: 'green' },
  { label: '累计错题', value: 47, unit: '道', icon: Document, color: 'red' },
  { label: '薄弱知识点', value: 8, unit: '个', icon: Warning, color: 'purple' }
])

// 表格数据（mock 初始数据，后端未接通时用于演示）
const tableData = ref([
  { id: 'Q001', subject: '数学', question: '已知函数 f(x) = x² - 2x + 1，求其最小值及对应的 x 值', score: 8, errorType: '计算错误', knowledgePoint: '二次函数' },
  { id: 'Q002', subject: '物理', question: '一物体从 20m 高处自由落下，求落地时的速度（g=10m/s²）', score: 10, errorType: '', knowledgePoint: '自由落体' },
  { id: 'Q003', subject: '英语', question: 'Choose the correct answer: He ___ to school every day.', score: 6, errorType: '语法错误', knowledgePoint: '一般现在时' },
  { id: 'Q004', subject: '数学', question: '解方程组：2x + y = 5，x - y = 1', score: 9, errorType: '', knowledgePoint: '二元一次方程' },
  { id: 'Q005', subject: '化学', question: '写出氢气在氧气中燃烧的化学方程式', score: 5, errorType: '配平错误', knowledgePoint: '化学方程式' }
])

/* ============ 数据加载 ============ */
// 加载统计数据
async function loadStats() {
  try {
    const res = await uploadApi.getStats()
    if (res && res.data) {
      const d = res.data
      stats.value[0].value = d.monthlyUpload ?? d.monthly_uploads ?? 12
      stats.value[1].value = d.avgScore ?? d.avg_score ?? 86
      stats.value[2].value = d.totalErrors ?? d.total_errors ?? 47
      stats.value[3].value = d.weakPoints ?? d.weak_points ?? 8
    }
  } catch (e) {
    // 后端未接通，使用 mock 默认值
    console.warn('统计数据加载失败，使用默认值', e)
  }
}

// 加载批改结果
async function loadResults() {
  refreshing.value = true
  try {
    const res = await uploadApi.getResults()
    if (res && res.data) {
      const d = res.data
      // 兼容多种返回结构
      tableData.value = Array.isArray(d) ? d : (d.list || d.results || [])
    }
  } catch (e) {
    // 后端未接通，使用 mock 默认值
    console.warn('批改结果加载失败，使用默认值', e)
  } finally {
    refreshing.value = false
  }
}

/* ============ 上传逻辑 ============ */
// 文件选择变化时的处理（校验大小与类型）
function handleFileChange(file, fl) {
  // 校验文件大小（10MB）
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error(`文件 ${file.name} 超过 10MB，请压缩后上传`)
    const index = fl.indexOf(file)
    if (index > -1) fl.splice(index, 1)
    fileList.value = fl
    return
  }
  // 校验文件类型
  if (file.raw && !allowedTypes.includes(file.raw.type)) {
    ElMessage.error(`文件 ${file.name} 格式不支持，仅支持 JPG/PNG/PDF`)
    const index = fl.indexOf(file)
    if (index > -1) fl.splice(index, 1)
    fileList.value = fl
    return
  }
  fileList.value = fl
}

// 清空文件列表
function clearFiles() {
  fileList.value = []
  uploadRef.value?.clearFiles()
}

// 提交上传
async function submitUpload() {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择文件')
    return
  }

  uploading.value = true
  progress.value = 0

  try {
    // 构造 FormData
    const formData = new FormData()
    fileList.value.forEach((file) => {
      // file.raw 才是真实的 File 对象
      formData.append('files', file.raw)
    })

    // 调用上传接口，传入进度回调
    await uploadApi.upload(formData, (p) => {
      progress.value = p
    })

    // 确保 100%
    progress.value = 100
    ElMessage.success('上传成功，AI 批改完成')

    // 清空文件列表
    clearFiles()

    // 上传完成后刷新结果表格与统计数据
    await Promise.all([loadResults(), loadStats()])
  } catch (e) {
    console.error('上传失败：', e)
    ElMessage.error('上传失败，请重试')
    // 演示模式：模拟进度完成并清空
    progress.value = 100
    setTimeout(() => {
      clearFiles()
    }, 800)
  } finally {
    // 延迟关闭 loading，让用户看到 100%
    setTimeout(() => {
      uploading.value = false
      setTimeout(() => {
        progress.value = 0
      }, 600)
    }, 500)
  }
}

/* ============ 工具方法 ============ */
// 得分等级 class（假设满分 10 分）
function getScoreClass(score) {
  if (score >= 9) return 'score-high'
  if (score >= 6) return 'score-mid'
  return 'score-low'
}

// 科目对应的 tag 类型
function getSubjectTagType(subject) {
  const map = { 数学: 'primary', 物理: 'success', 英语: 'warning', 化学: 'danger', 语文: 'info' }
  return map[subject] || 'info'
}

/* ============ 生命周期 ============ */
onMounted(() => {
  loadStats()
  loadResults()
})
</script>

<style scoped lang="scss">
/* 统计卡片 */
.stats-grid {
  margin-bottom: 24px;
}

.stat-card {
  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: var(--radius-md);
  padding: 22px 24px;
  box-shadow: var(--shadow-sm);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-lg);
  }

  .stat-icon {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    flex-shrink: 0;
  }

  .stat-content {
    min-width: 0;
  }

  .stat-value {
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.1;
    color: var(--ink);
  }

  .stat-unit {
    font-size: 14px;
    font-weight: 500;
    color: var(--ink-tertiary);
    margin-left: 3px;
  }

  .stat-label {
    font-size: 13px;
    color: var(--ink-secondary);
    margin-top: 4px;
  }

  // 图标背景色：紫色、绿色、红色、紫色
  &.stat-purple .stat-icon {
    background: rgba(139, 92, 246, 0.12);
    color: var(--purple);
  }
  &.stat-green .stat-icon {
    background: rgba(16, 185, 129, 0.12);
    color: var(--success);
  }
  &.stat-red .stat-icon {
    background: rgba(239, 68, 68, 0.12);
    color: var(--danger);
  }
}

/* 上传卡片 */
.upload-card {
  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: var(--radius-lg);
  padding: 28px;
  box-shadow: var(--shadow-sm);
  margin-bottom: 24px;
}

.upload-area {
  width: 100%;

  :deep(.el-upload) {
    width: 100%;
  }

  :deep(.el-upload-dragger) {
    width: 100%;
    padding: 44px 20px;
    border: 2px dashed rgba(99, 102, 241, 0.25);
    border-radius: var(--radius-md);
    background: rgba(99, 102, 241, 0.02);
    transition: all 0.3s;

    &:hover {
      border-color: var(--accent);
      background: rgba(99, 102, 241, 0.05);
    }
  }
}

.upload-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.upload-icon-wrapper {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  background: var(--gradient-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.3);
}

.upload-icon {
  font-size: 32px;
  color: white;
}

.upload-text {
  font-size: 16px;
  color: var(--ink);
  font-weight: 600;

  em {
    color: var(--accent);
    font-style: normal;
  }
}

.upload-hint {
  font-size: 13px;
  color: var(--ink-tertiary);
  margin-top: 6px;
}

.upload-actions {
  margin-top: 20px;
  display: flex;
  gap: 12px;
  justify-content: center;
}

.progress-wrapper {
  margin-top: 20px;
  padding: 16px 20px;
  background: rgba(99, 102, 241, 0.04);
  border-radius: var(--radius-sm);

  .progress-label {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    color: var(--ink-secondary);
    margin-bottom: 8px;
    font-weight: 600;
  }
}

/* 结果卡片 */
.result-card {
  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: var(--radius-lg);
  padding: 24px 28px;
  box-shadow: var(--shadow-sm);
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;

  .result-title {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 17px;
    font-weight: 700;
    color: var(--ink);

    .el-icon {
      color: var(--accent);
      font-size: 20px;
    }
  }
}

/* 表格内样式 */
.score-cell {
  font-weight: 700;
  font-size: 14px;

  &.score-high { color: var(--success); }
  &.score-mid { color: var(--warning); }
  &.score-low { color: var(--danger); }
}

.no-error {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--success);
  font-size: 13px;
  font-weight: 500;
}

:deep(.el-table) {
  background: transparent;

  th.el-table__cell {
    background: rgba(99, 102, 241, 0.04) !important;
    color: var(--ink-secondary);
    font-weight: 600;
    font-size: 13px;
  }

  .el-table__row:hover > td {
    background: rgba(99, 102, 241, 0.03) !important;
  }
}

/* 响应式 */
@media (max-width: 768px) {
  .result-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
