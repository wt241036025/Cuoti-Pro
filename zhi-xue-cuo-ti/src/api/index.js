import request from '@/utils/request'

/**
 * API 接口定义
 * 
 * 所有接口都通过 request.js 中的 axios 实例发送请求
 * baseURL 为 '/api'，配合 vite.config.js 中的 proxy 代理转发到后端
 * 
 * 后端需要返回统一格式：{ code: 200, data: {}, message: '' }
 * code 为 200 或 0 表示成功
 */

// ===== 认证相关 =====
export const authApi = {
  // 登录
  login: (data) => request.post('/auth/login', data),
  // 注册
  register: (data) => request.post('/auth/register', data),
  // 退出登录
  logout: () => request.post('/auth/logout'),
  // 获取用户信息
  getUserInfo: () => request.get('/auth/userinfo'),
  // 修改密码
  changePassword: (data) => request.put('/auth/password', data),
  // 更新个人资料
  updateProfile: (data) => request.put('/auth/profile', data)
}

// ===== 作业上传与批改 =====
export const uploadApi = {
  // 上传作业文件（FormData 格式）
  upload: (formData, onProgress) => request.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    }
  }),
  // 获取批改结果列表
  getResults: (params) => request.get('/upload/results', { params }),
  // 获取批改结果详情
  getResultDetail: (id) => request.get(`/upload/results/${id}`),
  // 获取统计数据
  getStats: () => request.get('/upload/stats')
}

// ===== 知识点强化 =====
export const knowledgeApi = {
  // 获取知识点掌握度列表
  getMastery: () => request.get('/knowledge/mastery'),
  // 获取分层练习题目
  getQuestions: (params) => request.get('/knowledge/questions', { params }),
  // 提交答案
  submitAnswer: (data) => request.post('/knowledge/submit', data),
  // 跳过题目
  skipQuestion: (questionId) => request.post(`/knowledge/skip/${questionId}`)
}

// ===== 学习复盘 =====
export const reviewApi = {
  // 获取复盘统计（支持周期：daily/weekly/monthly/semester）
  getStats: (period) => request.get('/review/stats', { params: { period } }),
  // 获取错题趋势
  getErrorTrend: (params) => request.get('/review/error-trend', { params }),
  // 获取科目分布
  getSubjectDistribution: (params) => request.get('/review/subject-distribution', { params }),
  // 获取错误类型分析
  getErrorTypes: (params) => request.get('/review/error-types', { params })
}

// ===== 阶段评估 =====
export const assessmentApi = {
  // 生成试卷（定向组卷）
  generatePaper: (data) => request.post('/assessment/generate', data),
  // 随机组卷
  randomPaper: (data) => request.post('/assessment/random', data),
  // 获取评估结果
  getResult: (id) => request.get(`/assessment/result/${id}`),
  // 获取成绩对比
  getScoreCompare: () => request.get('/assessment/compare'),
  // 获取知识点掌握变化
  getMasteryChange: () => request.get('/assessment/mastery-change')
}

// ===== 长期追踪 =====
export const trackingApi = {
  // 获取总览数据
  getOverview: () => request.get('/tracking/overview'),
  // 获取知识图谱
  getKnowledgeMap: () => request.get('/tracking/knowledge-map'),
  // 获取间隔重复复习计划
  getReviewPlan: () => request.get('/tracking/review-plan'),
  // 获取学习热力图
  getHeatMap: () => request.get('/tracking/heat-map'),
  // 开始复习
  startReview: () => request.post('/tracking/start-review')
}

// ===== 个人中心 =====
export const profileApi = {
  // 获取个人资料
  getProfile: () => request.get('/profile'),
  // 更新个人资料
  updateProfile: (data) => request.put('/profile', data),
  // 更换头像
  updateAvatar: (formData) => request.put('/profile/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  // 获取学习统计
  getLearningStats: () => request.get('/profile/learning-stats'),
  // 更新学习偏好
  updatePreferences: (data) => request.put('/profile/preferences', data)
}

export default {
  authApi,
  uploadApi,
  knowledgeApi,
  reviewApi,
  assessmentApi,
  trackingApi,
  profileApi
}
