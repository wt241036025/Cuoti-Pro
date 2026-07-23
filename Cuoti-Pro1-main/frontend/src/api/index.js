import request from '@/utils/request'

/**
 * API 接口定义 — 对接 Smart Learning Agent 后端
 *
 * 后端统一返回：{ code: 0, data: {...}, message: "success" }
 * request.js 拦截器已处理 code === 0 为成功
 *
 * 后端真实端点清单（22 个）：
 *   GET    /                         健康检查
 *   GET    /api/plugins              插件列表
 *   POST   /api/auth/register        注册
 *   POST   /api/auth/login           登录
 *   POST   /api/auth/logout          登出
 *   GET    /api/auth/me              当前用户信息
 *   PUT    /api/auth/me              更新个人资料
 *   PUT    /api/auth/password        修改密码
 *   GET    /api/audit-logs/me        审计日志
 *   POST   /api/assignments          上传作业 (multipart)
 *   GET    /api/assignments          作业列表
 *   GET    /api/assignments/{id}     作业详情
 *   GET    /api/tasks/{task_id}      任务进度
 *   PUT    /api/questions/{id}       修正题目
 *   GET    /api/dashboard            首页仪表盘
 *   GET    /api/mastery              掌握度列表
 *   GET    /api/wrong-questions      错题列表
 *   POST   /api/practices            生成练习题
 *   GET    /api/practices/{id}       练习详情（含题目）
 *   POST   /api/practices/{id}/submit  提交练习答案
 */

// ===== 认证 API =====
export const authApi = {
  /** 注册 POST /api/auth/register */
  register: (data) => request.post('/auth/register', data),

  /** 登录 POST /api/auth/login */
  login: (data) => request.post('/auth/login', data),

  /** 登出 POST /api/auth/logout */
  logout: () => request.post('/auth/logout'),

  /** 获取当前用户信息 GET /api/auth/me */
  getUserInfo: () => request.get('/auth/me'),

  /** 更新个人资料 PUT /api/auth/me */
  updateProfile: (data) => request.put('/auth/me', data),

  /** 修改密码 PUT /api/auth/password */
  changePassword: (data) => request.put('/auth/password', data)
}

// ===== 作业上传与批改 =====
export const uploadApi = {
  /** 上传作业 POST /api/assignments (multipart) */
  uploadAssignment: (formData) => request.post('/assignments', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000
  }),

  /** 轮询任务进度 GET /api/tasks/{taskId} */
  getTaskStatus: (taskId) => request.get(`/tasks/${taskId}`),

  /** 作业列表 GET /api/assignments */
  getList: () => request.get('/assignments'),

  /** 作业详情（含批改题目）GET /api/assignments/{id} */
  getDetail: (id) => request.get(`/assignments/${id}`),

  /** 修正题目 PUT /api/questions/{questionId} */
  updateQuestion: (questionId, data) => request.put(`/questions/${questionId}`, data)
}

// ===== 学习仪表盘 =====
export const dashboardApi = {
  /** 首页统计 GET /api/dashboard
   *  返回: { assignment_count, wrong_count, weak_points: [{subject, knowledge_point, mastery_score}] }
   */
  getStats: () => request.get('/dashboard')
}

// ===== 知识点掌握度 =====
export const masteryApi = {
  /** 掌握度列表 GET /api/mastery
   *  返回: [{ id, subject, knowledge_point, mastery_score, correct_count, wrong_count }]
   */
  getList: () => request.get('/mastery')
}

// ===== 错题本 =====
export const errorBookApi = {
  /** 错题列表 GET /api/wrong-questions?subject=xxx
   *  返回: [{ id, subject, knowledge_point, wrong_reason, wrong_count, status, question: {...} }]
   */
  getList: (params) => request.get('/wrong-questions', { params })
}

// ===== 分层练习 =====
export const practiceApi = {
  /** 生成练习题 POST /api/practices
   *  请求: { subject, knowledge_point, difficulty, question_count }
   *  难度: "基础补漏" | "同类变式" | "综合提升" | "高考真题"
   *  返回: { id, subject, knowledge_point, difficulty, question_count, status, questions: [...] }
   */
  generate: (data) => request.post('/practices', data),

  /** 获取练习详情 GET /api/practices/{id}
   *  返回: 含 questions 数组及之前的提交答案
   */
  getDetail: (id) => request.get(`/practices/${id}`),

  /** 提交练习答案 POST /api/practices/{id}/submit
   *  请求: { answers: [{ question_id, answer }] }
   *  返回: 含批改结果 (每条 answer 含 is_correct, score, explanation)
   */
  submit: (practiceId, data) => request.post(`/practices/${practiceId}/submit`, data)
}

// ===== 审计日志（可选，个人中心调试用）=====
export const auditApi = {
  /** 获取当前用户的审计日志 GET /api/audit-logs/me */
  getMyLogs: (params) => request.get('/audit-logs/me', { params })
}

export default {
  authApi,
  uploadApi,
  dashboardApi,
  masteryApi,
  errorBookApi,
  practiceApi,
  auditApi
}
