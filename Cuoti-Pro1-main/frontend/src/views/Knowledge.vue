<template>
  <div class="knowledge-page">
    <!-- 页面头部 -->
    <PageHeader title="薄弱知识点强化" subtitle="针对薄弱环节，分层练习，逐步提升" gradient />

    <!-- 知识点掌握度区 -->
    <section class="mastery-section">
      <div class="section-header">
        <h2 class="section-title">知识点掌握度</h2>
        <span class="section-tip">点击卡片开始对应知识点的强化练习</span>
      </div>

      <div class="grid-3">
        <div
          v-for="item in masteryList"
          :key="item.id"
          class="mastery-card"
          :class="`status-${item.status}`"
          @click="focusKnowledge(item)"
        >
          <!-- 顶部信息 -->
          <div class="mastery-card-top">
            <div class="mastery-meta">
              <span class="mastery-subject">{{ item.subject }}</span>
              <el-tag
                :type="statusTagType(item.status)"
                effect="light"
                round
                size="small"
              >
                {{ statusLabel(item.status) }}
              </el-tag>
            </div>
            <h3 class="mastery-name">{{ item.name }}</h3>
          </div>

          <!-- SVG 圆环进度条 -->
          <div class="mastery-ring">
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle
                class="ring-track"
                cx="60"
                cy="60"
                :r="ringRadius"
                fill="none"
                stroke-width="10"
              />
              <circle
                class="ring-progress"
                cx="60"
                cy="60"
                :r="ringRadius"
                fill="none"
                stroke-width="10"
                stroke-linecap="round"
                :stroke="ringColor(item.status)"
                :stroke-dasharray="ringCircumference"
                :stroke-dashoffset="ringOffset(item.mastery)"
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div class="ring-center">
              <span class="ring-value">{{ item.mastery }}<small>%</small></span>
              <span class="ring-label">掌握度</span>
            </div>
          </div>

          <!-- 底部进度条 -->
          <div class="mastery-footer">
            <div class="linear-progress">
              <div
                class="linear-progress-bar"
                :style="{
                  width: item.mastery + '%',
                  background: ringColor(item.status)
                }"
              ></div>
            </div>
            <div class="mastery-stats">
              <span>已练习 {{ item.practiced }} 题</span>
              <span>正确率 {{ item.accuracy }}%</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 分层练习区 -->
    <section class="practice-section">
      <div class="section-header">
        <h2 class="section-title">分层练习</h2>
        <span class="section-tip">按难度逐级提升，建议按顺序完成</span>
      </div>

      <!-- 难度选项卡 -->
      <el-tabs v-model="activeDifficulty" class="difficulty-tabs" @tab-change="onDifficultyChange">
        <el-tab-pane label="基础题" name="basic">
          <template #label>
            <span class="tab-label">
              <i class="tab-dot" style="background: var(--success);"></i>
              基础题
            </span>
          </template>
        </el-tab-pane>
        <el-tab-pane label="变式题" name="variation">
          <template #label>
            <span class="tab-label">
              <i class="tab-dot" style="background: var(--teal);"></i>
              变式题
            </span>
          </template>
        </el-tab-pane>
        <el-tab-pane label="提高题" name="advanced">
          <template #label>
            <span class="tab-label">
              <i class="tab-dot" style="background: var(--warning);"></i>
              提高题
            </span>
          </template>
        </el-tab-pane>
        <el-tab-pane label="真题" name="real">
          <template #label>
            <span class="tab-label">
              <i class="tab-dot" style="background: var(--danger);"></i>
              真题
            </span>
          </template>
        </el-tab-pane>
      </el-tabs>

      <!-- 题目卡片 -->
      <div v-loading="questionLoading" class="question-wrapper">
        <div v-if="currentQuestion" class="question-card">
          <!-- 题目头部 -->
          <div class="question-header">
            <div class="question-no">
              <span class="q-index">{{ currentIndex + 1 }}</span>
              <span class="q-total">/ {{ questions.length }}</span>
            </div>
            <div class="question-tags">
              <el-tag size="small" effect="light" round>{{ difficultyLabel(activeDifficulty) }}</el-tag>
              <el-tag size="small" type="info" effect="plain" round>{{ currentQuestion.subject }}</el-tag>
              <el-tag size="small" type="info" effect="plain" round>{{ currentQuestion.knowledge }}</el-tag>
            </div>
          </div>

          <!-- 题目内容 -->
          <div class="question-content">{{ currentQuestion.content }}</div>

          <!-- 选项 -->
          <div class="options">
            <div
              v-for="opt in currentQuestion.options"
              :key="opt.key"
              class="option"
              :class="{
                selected: selectedOption === opt.key,
                correct: submitted && opt.key === currentQuestion.answer,
                wrong: submitted && selectedOption === opt.key && opt.key !== currentQuestion.answer
              }"
              @click="selectOption(opt.key)"
            >
              <span class="option-key">{{ opt.key }}</span>
              <span class="option-text">{{ opt.text }}</span>
              <el-icon v-if="submitted && opt.key === currentQuestion.answer" class="option-icon correct-icon">
                <CircleCheck />
              </el-icon>
              <el-icon v-else-if="submitted && selectedOption === opt.key" class="option-icon wrong-icon">
                <CircleClose />
              </el-icon>
            </div>
          </div>

          <!-- 答案解析 -->
          <transition name="fade">
            <div v-if="submitted" class="analysis">
              <div class="analysis-header">
                <el-icon :color="isCorrect ? 'var(--success)' : 'var(--danger)'">
                  <component :is="isCorrect ? CircleCheck : CircleClose" />
                </el-icon>
                <span :style="{ color: isCorrect ? 'var(--success)' : 'var(--danger)' }">
                  {{ isCorrect ? '回答正确' : '回答错误' }}
                </span>
              </div>
              <div class="analysis-body">
                <div class="analysis-row">
                  <span class="analysis-label">正确答案：</span>
                  <span class="analysis-answer">{{ currentQuestion.answer }}</span>
                </div>
                <div class="analysis-row">
                  <span class="analysis-label">解析：</span>
                  <span class="analysis-text">{{ currentQuestion.analysis }}</span>
                </div>
              </div>
            </div>
          </transition>

          <!-- 操作按钮 -->
          <div class="question-actions">
            <el-button
              size="large"
              round
              :disabled="!selectedOption || submitted"
              :loading="submitting"
              type="primary"
              @click="handleSubmit"
            >
              提交答案
            </el-button>
            <el-button
              size="large"
              round
              :disabled="submitting"
              @click="handleSkip"
            >
              跳过本题
            </el-button>
            <el-button
              v-if="submitted"
              size="large"
              round
              type="primary"
              plain
              @click="handleNext"
            >
              {{ currentIndex + 1 >= questions.length ? '完成练习' : '下一题' }}
            </el-button>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else-if="!questionLoading" class="empty-state">
          <el-empty :description="focusedKnowledge ? '该难度下暂无题目' : '请先点击上方知识点卡片选择练习目标'" />
        </div>
      </div>
    </section>

    <!-- 完成提示 -->
    <el-dialog v-model="finishVisible" title="练习完成" width="420px" align-center>
      <div class="finish-content">
        <el-icon :size="56" color="var(--success)"><CircleCheck /></el-icon>
        <h3>太棒了！</h3>
        <p>你已完成本组 {{ questions.length }} 道{{ difficultyLabel(activeDifficulty) }}的练习</p>
        <div class="finish-stats">
          <div class="finish-stat">
            <span class="finish-stat-value">{{ correctCount }}</span>
            <span class="finish-stat-label">答对</span>
          </div>
          <div class="finish-stat">
            <span class="finish-stat-value">{{ questions.length - correctCount }}</span>
            <span class="finish-stat-label">答错</span>
          </div>
          <div class="finish-stat">
            <span class="finish-stat-value">{{ accuracyPercent }}%</span>
            <span class="finish-stat-label">正确率</span>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button round @click="finishVisible = false">关闭</el-button>
        <el-button round type="primary" @click="restartPractice">再来一组</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { CircleCheck, CircleClose } from '@element-plus/icons-vue'
import { masteryApi, practiceApi } from '@/api'
import { PageHeader } from '@/components'
import { useRequest } from '@/composables/useRequest'

/* ============ 前端难度 ↔ 后端难度映射 ============ */
const DIFFICULTY_FRONT_TO_BACK = {
  basic: '基础补漏',
  variation: '同类变式',
  advanced: '综合提升',
  real: '高考真题'
}
const DIFFICULTY_LABEL = {
  basic: '基础题',
  variation: '变式题',
  advanced: '提高题',
  real: '真题'
}
function difficultyLabel(key) {
  return DIFFICULTY_LABEL[key] || '题目'
}

/* ============ 掌握度状态映射 ============ */
function statusFromScore(score) {
  if (score >= 70) return 'good'
  if (score >= 40) return 'improve'
  return 'weak'
}

const STATUS_META = {
  weak: { label: '薄弱', tagType: 'danger', color: '#ef4444' },
  improve: { label: '待提升', tagType: 'warning', color: '#f59e0b' },
  good: { label: '良好', tagType: 'success', color: '#10b981' }
}
function statusLabel(s) { return STATUS_META[s]?.label || '未知' }
function statusTagType(s) { return STATUS_META[s]?.tagType || 'info' }
function ringColor(s) { return STATUS_META[s]?.color || '#6366f1' }

/* ============ SVG 圆环 ============ */
const ringRadius = 52
const ringCircumference = 2 * Math.PI * ringRadius
function ringOffset(m) {
  const safe = Math.max(0, Math.min(100, m))
  return ringCircumference * (1 - safe / 100)
}

/* ============ 响应式状态 ============ */
const masteryList = ref([])
const activeDifficulty = ref('basic')
const questions = ref([])
const currentIndex = ref(0)
const selectedOption = ref('')
const submitted = ref(false)
const submitting = ref(false)
const questionLoading = ref(false)
const correctCount = ref(0)
const finishVisible = ref(false)

// 当前选中的知识点（用于生成练习）
const focusedKnowledge = ref(null)
// 当前练习的 practice_id（用于提交答案）
const currentPracticeId = ref(null)

const currentQuestion = computed(() => questions.value[currentIndex.value] || null)
const isCorrect = computed(
  () => submitted.value && selectedOption.value === currentQuestion.value?.answer
)
const accuracyPercent = computed(() => {
  if (!questions.value.length) return 0
  return Math.round((correctCount.value / questions.value.length) * 100)
})

/* ============ 数据获取 ============ */
const { request } = useRequest()

/** 获取掌握度列表 GET /api/mastery */
async function fetchMastery() {
  const data = await request(masteryApi.getList, {
    warnMsg: '[Knowledge] 获取掌握度失败'
  })
  if (Array.isArray(data) && data.length) {
    masteryList.value = data.map((item, i) => ({
      id: item.id || i + 1,
      name: item.knowledge_point,
      subject: item.subject || '未知',
      mastery: Math.round(item.mastery_score || 0),
      status: statusFromScore(item.mastery_score || 0),
      practiced: (item.correct_count || 0) + (item.wrong_count || 0),
      accuracy: item.correct_count + item.wrong_count > 0
        ? Math.round((item.correct_count / (item.correct_count + item.wrong_count)) * 100)
        : 0,
      // 保留原始字段供后续练习生成使用
      _subject: item.subject,
      _knowledge_point: item.knowledge_point
    }))
  }
}

/** 生成练习 POST /api/practices → GET /api/practices/{id} */
async function fetchQuestions() {
  if (!focusedKnowledge.value) {
    questions.value = []
    return
  }
  questionLoading.value = true
  try {
    const genRes = await practiceApi.generate({
      subject: focusedKnowledge.value._subject,
      knowledge_point: focusedKnowledge.value._knowledge_point,
      difficulty: DIFFICULTY_FRONT_TO_BACK[activeDifficulty.value] || '基础补漏',
      question_count: 5
    })
    const practiceData = genRes?.data
    if (practiceData?.id) {
      currentPracticeId.value = practiceData.id
      // 获取详情（含题目）
      const detailRes = await practiceApi.getDetail(practiceData.id)
      const detail = detailRes?.data
      if (detail?.questions && detail.questions.length) {
        questions.value = detail.questions.map((q) => ({
          id: q.id,
          question_number: q.question_number,
          subject: detail.subject || focusedKnowledge.value._subject,
          knowledge: detail.knowledge_point || focusedKnowledge.value._knowledge_point,
          content: q.content,
          options: [
            { key: 'A', text: q.standard_answer || '见解析' }
          ],
          answer: q.standard_answer || '',
          analysis: q.explanation || '',
          _practiceId: practiceData.id
        }))
      } else {
        questions.value = []
        ElMessage.info('暂无题目，请稍后重试')
      }
    } else {
      questions.value = []
      ElMessage.warning('练习生成失败，请重试')
    }
  } catch (e) {
    console.warn('[Knowledge] 练习加载失败:', e?.message)
    questions.value = []
    ElMessage.error('练习加载失败，请重试')
  } finally {
    questionLoading.value = false
    resetQuestionState()
  }
}

/* ============ 交互逻辑 ============ */
function onDifficultyChange() {
  fetchQuestions()
}

function focusKnowledge(item) {
  focusedKnowledge.value = item
  const diffMap = { weak: 'basic', improve: 'variation', good: 'advanced' }
  const target = diffMap[item.status] || 'basic'
  if (activeDifficulty.value !== target) {
    activeDifficulty.value = target
  }
  fetchQuestions()
  nextTick(() => {
    document.querySelector('.practice-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

function selectOption(key) {
  if (submitted.value) return
  selectedOption.value = key
}

async function handleSubmit() {
  if (!selectedOption.value) {
    ElMessage.warning('请先选择一个答案')
    return
  }
  if (!currentPracticeId.value || !currentQuestion.value) return

  submitting.value = true
  try {
    await practiceApi.submit(currentPracticeId.value, {
      answers: [{
        question_id: currentQuestion.value.id,
        answer: selectedOption.value
      }]
    })
  } catch (e) {
    console.warn('[Knowledge] 提交答案失败:', e?.message)
  } finally {
    submitting.value = false
    submitted.value = true
    if (isCorrect.value) {
      correctCount.value++
      ElMessage.success('回答正确！')
    } else {
      ElMessage.error('回答错误，请查看解析')
    }
  }
}

async function handleSkip() {
  ElMessage.info('已跳过本题')
  goNext()
}

function handleNext() {
  if (currentIndex.value + 1 >= questions.value.length) {
    finishVisible.value = true
    return
  }
  goNext()
}

function goNext() {
  if (currentIndex.value + 1 >= questions.value.length) {
    finishVisible.value = true
    return
  }
  currentIndex.value++
  resetQuestionState()
}

function resetQuestionState() {
  selectedOption.value = ''
  submitted.value = false
}

function restartPractice() {
  finishVisible.value = false
  currentIndex.value = 0
  correctCount.value = 0
  resetQuestionState()
  fetchQuestions()
}

onMounted(() => {
  fetchMastery()
})
</script>

<style scoped lang="scss">
.knowledge-page {
  padding: 8px 4px 48px;
}


/* ===== 区块通用 ===== */
.section-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 20px;

  .section-title {
    font-size: 20px;
    font-weight: 700;
    letter-spacing: -0.015em;
  }

  .section-tip {
    font-size: 13px;
    color: var(--ink-tertiary);
  }
}

.mastery-section {
  margin-bottom: 48px;
}

/* ===== 知识点卡片 ===== */
.mastery-card {
  position: relative;
  background: var(--surface);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: var(--radius-lg);
  padding: 28px 24px 24px;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: var(--accent);
    opacity: 0.85;
  }

  &.status-weak::before { background: var(--danger); }
  &.status-improve::before { background: var(--warning); }
  &.status-good::before { background: var(--success); }

  &:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-lg);
    border-color: rgba(99, 102, 241, 0.2);
  }
}

.mastery-card-top {
  margin-bottom: 18px;

  .mastery-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  .mastery-subject {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-tertiary);
    padding: 3px 10px;
    background: rgba(0, 0, 0, 0.04);
    border-radius: 999px;
  }

  .mastery-name {
    font-size: 19px;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: var(--ink);
  }
}

/* ===== 圆环进度 ===== */
.mastery-ring {
  position: relative;
  width: 120px;
  height: 120px;
  margin: 0 auto 22px;
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    transform: rotate(0deg);
  }

  .ring-track {
    stroke: rgba(0, 0, 0, 0.06);
  }

  .ring-progress {
    transition: stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .ring-center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    .ring-value {
      font-size: 26px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--ink);

      small {
        font-size: 14px;
        font-weight: 600;
        color: var(--ink-tertiary);
        margin-left: 1px;
      }
    }

    .ring-label {
      font-size: 11px;
      color: var(--ink-tertiary);
      margin-top: 2px;
    }
  }
}

/* ===== 底部进度条 ===== */
.mastery-footer {
  .linear-progress {
    height: 6px;
    background: rgba(0, 0, 0, 0.05);
    border-radius: 999px;
    overflow: hidden;
    margin-bottom: 10px;

    .linear-progress-bar {
      height: 100%;
      border-radius: 999px;
      transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    }
  }

  .mastery-stats {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: var(--ink-tertiary);
  }
}

/* ===== 分层练习区 ===== */
.practice-section {
  .difficulty-tabs {
    margin-bottom: 8px;

    :deep(.el-tabs__header) {
      margin-bottom: 24px;
    }

    :deep(.el-tabs__nav-wrap::after) {
      height: 1px;
      background: var(--separator);
    }

    :deep(.el-tabs__item) {
      font-size: 15px;
      font-weight: 600;
      color: var(--ink-secondary);
      padding: 0 22px;

      &.is-active {
        color: var(--accent);
      }
    }

    :deep(.el-tabs__active-bar) {
      background: var(--gradient-primary);
      height: 3px;
      border-radius: 3px;
    }
  }

  .tab-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;

    .tab-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
    }
  }
}

/* ===== 题目卡片 ===== */
.question-wrapper {
  min-height: 320px;
}

.question-card {
  background: var(--surface);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: var(--radius-lg);
  padding: 32px;
  box-shadow: var(--shadow-md);
  transition: transform 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-lg);
  }
}

.question-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;

  .question-no {
    display: flex;
    align-items: baseline;
    gap: 2px;

    .q-index {
      font-size: 28px;
      font-weight: 700;
      color: var(--accent);
      letter-spacing: -0.02em;
    }

    .q-total {
      font-size: 15px;
      color: var(--ink-tertiary);
      font-weight: 600;
    }
  }

  .question-tags {
    display: flex;
    gap: 8px;
  }
}

.question-content {
  font-size: 17px;
  line-height: 1.7;
  color: var(--ink);
  margin-bottom: 24px;
  font-weight: 500;
  letter-spacing: -0.005em;
}

/* ===== 选项 ===== */
.options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.option {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.55);
  border: 1.5px solid rgba(0, 0, 0, 0.06);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.25s ease;

  .option-key {
    width: 30px;
    height: 30px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.04);
    color: var(--ink-secondary);
    border-radius: 8px;
    font-weight: 700;
    font-size: 14px;
    transition: all 0.25s ease;
  }

  .option-text {
    flex: 1;
    font-size: 15px;
    color: var(--ink);
    line-height: 1.5;
  }

  .option-icon {
    font-size: 20px;
  }

  &:hover {
    border-color: var(--accent);
    transform: translateX(2px);
    background: rgba(255, 255, 255, 0.85);

    .option-key {
      background: var(--accent-light);
      color: var(--accent);
    }
  }

  &.selected {
    border-color: var(--accent);
    background: var(--accent-light);

    .option-key {
      background: var(--accent);
      color: #fff;
    }
  }

  &.correct {
    border-color: var(--success);
    background: rgba(16, 185, 129, 0.08);

    .option-key {
      background: var(--success);
      color: #fff;
    }

    .correct-icon {
      color: var(--success);
    }
  }

  &.wrong {
    border-color: var(--danger);
    background: rgba(239, 68, 68, 0.08);

    .option-key {
      background: var(--danger);
      color: #fff;
    }

    .wrong-icon {
      color: var(--danger);
    }
  }
}

/* ===== 答案解析 ===== */
.analysis {
  background: rgba(99, 102, 241, 0.05);
  border: 1px solid rgba(99, 102, 241, 0.12);
  border-radius: var(--radius-sm);
  padding: 18px 20px;
  margin-bottom: 24px;

  .analysis-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 15px;
    font-weight: 700;
    margin-bottom: 12px;

    .el-icon {
      font-size: 18px;
    }
  }

  .analysis-row {
    display: flex;
    font-size: 14px;
    line-height: 1.7;
    color: var(--ink-secondary);

    & + .analysis-row {
      margin-top: 6px;
    }

    .analysis-label {
      flex-shrink: 0;
      font-weight: 600;
      color: var(--ink);
    }

    .analysis-answer {
      color: var(--success);
      font-weight: 700;
      margin-left: 2px;
    }

    .analysis-text {
      color: var(--ink-secondary);
    }
  }
}

/* ===== 操作按钮 ===== */
.question-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

/* ===== 空状态 ===== */
.empty-state {
  background: var(--surface);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(0, 0, 0, 0.04);
  padding: 60px 0;
}

/* ===== 完成弹窗 ===== */
.finish-content {
  text-align: center;
  padding: 12px 0 8px;

  h3 {
    font-size: 22px;
    font-weight: 700;
    margin: 14px 0 6px;
    color: var(--ink);
  }

  p {
    color: var(--ink-secondary);
    font-size: 14px;
    margin-bottom: 22px;
  }

  .finish-stats {
    display: flex;
    justify-content: center;
    gap: 36px;

    .finish-stat {
      display: flex;
      flex-direction: column;
      align-items: center;

      .finish-stat-value {
        font-size: 26px;
        font-weight: 700;
        color: var(--accent);
        letter-spacing: -0.02em;
      }

      .finish-stat-label {
        font-size: 12px;
        color: var(--ink-tertiary);
        margin-top: 2px;
      }
    }
  }
}

/* ===== 过渡 ===== */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* ===== 响应式 ===== */
@media (max-width: 900px) {
  .question-card {
    padding: 22px 18px;
  }

  .question-content {
    font-size: 15px;
  }

  .question-actions {
    :deep(.el-button) {
      flex: 1;
      min-width: 120px;
    }
  }
}
</style>
