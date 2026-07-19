d:\智能错题Agent\前端开发\error-agent-frontend\src\views\Upload.vue

<template>
  <div class="upload-container">
    <el-card class="upload-card">
      <template #header>
        <div class="card-header">
          <span>📚 作业上传与智能批改</span>
        </div>
      </template>

      <!-- 上传区域 -->
      <el-upload
        ref="uploadRef"
        drag
        multiple
        :auto-upload="false"
        :on-change="handleFileChange"
        :on-remove="handleFileRemove"
        accept=".jpg,.jpeg,.png,.pdf"
        class="upload-area"
      >
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 jpg/png/pdf 格式，支持多文件上传
          </div>
        </template>
      </el-upload>

      <!-- 已选文件列表 -->
      <div v-if="fileList.length > 0" class="file-list">
        <h4>已选择 {{ fileList.length }} 个文件：</h4>
        <el-tag
          v-for="(file, index) in fileList"
          :key="index"
          closable
          @close="removeFile(index)"
          style="margin: 5px"
        >
          {{ file.name }}
        </el-tag>
      </div>

      <!-- 进度条 -->
      <div v-if="uploading" class="progress-section">
        <el-progress
          :percentage="uploadProgress"
          :status="uploadProgress === 100 ? 'success' : ''"
          :stroke-width="20"
          :text-inside="true"
        />
        <p class="progress-text">正在上传并批改中... {{ uploadProgress }}%</p>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button
          type="primary"
          size="large"
          :loading="uploading"
          :disabled="fileList.length === 0"
          @click="startUpload"
        >
          {{ uploading ? '上传中...' : '开始上传' }}
        </el-button>
        <el-button size="large" @click="clearFiles" :disabled="uploading">
          清空文件
        </el-button>
      </div>
    </el-card>

    <!-- 批改结果区域 -->
    <el-card v-if="resultList.length > 0" class="result-card">
      <template #header>
        <div class="card-header">
          <span>📊 批改结果</span>
          <el-select
            v-model="selectedSubject"
            placeholder="筛选科目"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="subject in subjectOptions"
              :key="subject"
              :label="subject"
              :value="subject"
            />
          </el-select>
        </div>
      </template>

      <el-table
        :data="filteredResults"
        stripe
        highlight-current-row
        @row-click="handleRowClick"
        style="width: 100%"
      >
        <el-table-column prop="subject" label="科目" width="120" />
        <el-table-column prop="question" label="题目" show-overflow-tooltip />
        <el-table-column prop="score" label="得分" width="100">
          <template #default="{ row }">
            <el-tag :type="getScoreType(row.score)">
              {{ row.score }}分
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="errorType" label="错误类型" width="150" />
        <el-table-column prop="knowledgePoint" label="知识点" width="180" />
      </el-table>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="题目详情"
      width="600px"
      :before-close="handleCloseDialog"
    >
      <el-descriptions :column="1" border v-if="currentDetail">
        <el-descriptions-item label="科目">
          {{ currentDetail.subject }}
        </el-descriptions-item>
        <el-descriptions-item label="题目内容">
          {{ currentDetail.question }}
        </el-descriptions-item>
        <el-descriptions-item label="得分">
          <el-tag :type="getScoreType(currentDetail.score)" size="large">
            {{ currentDetail.score }}分
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="错误类型">
          {{ currentDetail.errorType }}
        </el-descriptions-item>
        <el-descriptions-item label="涉及知识点">
          {{ currentDetail.knowledgePoint }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import request from '@/utils/request'

const uploadRef = ref(null)
const fileList = ref([])
const uploading = ref(false)
const uploadProgress = ref(0)
const resultList = ref([])
const selectedSubject = ref('')
const dialogVisible = ref(false)
const currentDetail = ref(null)

const subjectOptions = computed(() => {
  const subjects = [...new Set(resultList.value.map((item) => item.subject))]
  return subjects.sort()
})

const filteredResults = computed(() => {
  if (!selectedSubject.value) return resultList.value
  return resultList.value.filter((item) => item.subject === selectedSubject.value)
})

function handleFileChange(uploadFile) {
  fileList.value.push(uploadFile)
}

function handleFileRemove(uploadFile) {
  const index = fileList.value.findIndex((f) => f.uid === uploadFile.uid)
  if (index > -1) {
    fileList.value.splice(index, 1)
  }
}

function removeFile(index) {
  fileList.value.splice(index, 1)
}

function clearFiles() {
  fileList.value = []
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }
}

async function startUpload() {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择要上传的文件')
    return
  }

  uploading.value = true
  uploadProgress.value = 0

  const formData = new FormData()
  fileList.value.forEach((file) => {
    formData.append('files', file.raw)
  })

  try {
    const response = await request.post('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          uploadProgress.value = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          )
        }
      },
    })

    if (response.results && Array.isArray(response.results)) {
      resultList.value = response.results
      ElMessage.success(`成功批改 ${response.results.length} 道题目！`)
      
      if (uploadProgress.value < 100) {
        const interval = setInterval(() => {
          uploadProgress.value += 10
          if (uploadProgress.value >= 100) {
            clearInterval(interval)
            uploading.value = false
          }
        }, 100)
      } else {
        uploading.value = false
      }
    } else {
      ElMessage.error('返回数据格式异常')
      uploading.value = false
    }
  } catch (error) {
    console.error('上传失败:', error)
    ElMessage.error('上传失败，请重试')
    uploading.value = false
    uploadProgress.value = 0
  }
}

function getScoreType(score) {
  if (score >= 90) return 'success'
  if (score >= 60) return 'warning'
  return 'danger'
}

function handleRowClick(row) {
  currentDetail.value = row
  dialogVisible.value = true
}

function handleCloseDialog() {
  dialogVisible.value = false
  currentDetail.value = null
}
</script>

<style scoped>
.upload-container {
  max-width: 1200px;
  margin: 20px auto;
  padding: 0 20px;
}

.upload-card,
.result-card {
  margin-bottom: 30px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
}

.upload-area {
  margin: 20px 0;
}

.file-list {
  margin: 15px 0;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.file-list h4 {
  margin-bottom: 10px;
  color: #606266;
}

.progress-section {
  margin: 20px 0;
  padding: 15px;
  background-color: #ecf5ff;
  border-radius: 4px;
}

.progress-text {
  text-align: center;
  margin-top: 10px;
  color: #409eff;
  font-weight: bold;
}

.action-buttons {
  text-align: center;
  margin-top: 25px;
}

.action-buttons .el-button {
  min-width: 150px;
  margin: 0 10px;
}
</style>