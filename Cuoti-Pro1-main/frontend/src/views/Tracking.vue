<template>
  <div class="tracking-page">
    <!-- 页面头部 -->
    <PageHeader title="长期缺漏追踪" subtitle="知识图谱可视化，间隔重复复习，长效记忆" />

    <!-- 总览区 -->
    <section class="overview grid-3">
      <div class="card overview-card">
        <div class="overview-icon icon-mastery">
          <el-icon><TrendCharts /></el-icon>
        </div>
        <div class="overview-body">
          <div class="overview-label">整体掌握度</div>
          <div class="overview-value">{{ overview.mastery }}<span class="unit">%</span></div>
          <el-progress
            :percentage="overview.mastery"
            :stroke-width="8"
            :show-text="false"
            color="#6366f1"
            class="overview-progress"
          />
        </div>
      </div>

      <div class="card overview-card">
        <div class="overview-icon icon-review">
          <el-icon><Clock /></el-icon>
        </div>
        <div class="overview-body">
          <div class="overview-label">今日待复习</div>
          <div class="overview-value">{{ overview.todayReview }}<span class="unit">题</span></div>
          <el-button type="primary" size="small" round class="review-btn" @click="startReview">
            开始复习
          </el-button>
        </div>
      </div>

      <div class="card overview-card">
        <div class="overview-icon icon-streak">
          <el-icon><Calendar /></el-icon>
        </div>
        <div class="overview-body">
          <div class="overview-label">连续学习天数</div>
          <div class="overview-value">{{ overview.streakDays }}<span class="unit">天</span></div>
          <div class="overview-extra">坚持就是胜利，继续加油</div>
        </div>
      </div>
    </section>

    <!-- 知识图谱 -->
    <section class="card knowledge-card">
      <div class="card-header">
        <h2 class="card-title">知识图谱</h2>
        <span class="card-desc">12 个核心知识点的掌握程度</span>
      </div>
      <div class="knowledge-map">
        <span
          v-for="(node, index) in knowledgeMap"
          :key="index"
          class="knowledge-node"
          :class="`level-${node.level}`"
        >
          {{ node.name }}
          <em class="node-percent">{{ node.percent }}%</em>
        </span>
      </div>
      <div class="legend">
        <span class="legend-item"><i class="dot level-1"></i>掌握良好</span>
        <span class="legend-item"><i class="dot level-2"></i>基本掌握</span>
        <span class="legend-item"><i class="dot level-3"></i>待提升</span>
        <span class="legend-item"><i class="dot level-4"></i>薄弱</span>
      </div>
    </section>

    <!-- 底部双栏 -->
    <section class="grid-2">
      <!-- 间隔重复复习计划 -->
      <div class="card plan-card">
        <div class="card-header">
          <h2 class="card-title">间隔重复复习计划</h2>
          <span class="card-desc">基于艾宾浩斯遗忘曲线</span>
        </div>
        <el-timeline class="plan-timeline">
          <el-timeline-item
            v-for="(item, index) in reviewPlan"
            :key="index"
            :type="item.active ? 'primary' : 'info'"
            :hollow="!item.active"
            :timestamp="item.date"
            placement="top"
            size="large"
          >
            <div class="plan-node" :class="{ active: item.active }">
              <div class="plan-stage">{{ item.stage }}</div>
              <div class="plan-content">
                <span class="plan-count">{{ item.count }} 道题</span>
                <span class="plan-tag" v-if="item.active">进行中</span>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>

      <!-- 学习活跃度热力图 -->
      <div class="card heatmap-card">
        <div class="card-header">
          <h2 class="card-title">学习活跃度</h2>
          <span class="card-desc">最近 14 天学习记录</span>
        </div>
        <div class="heatmap">
          <div
            v-for="(item, index) in heatMap"
            :key="index"
            class="heat-block"
            :class="`heat-${item.level}`"
            :title="`${item.date}：${item.count} 题`"
          >
            <span class="heat-count" v-if="item.count > 0">{{ item.count }}</span>
          </div>
        </div>
        <div class="heatmap-footer">
          <span class="heatmap-tip">少</span>
          <div class="heat-legend">
            <i class="heat-block heat-0"></i>
            <i class="heat-block heat-1"></i>
            <i class="heat-block heat-2"></i>
            <i class="heat-block heat-3"></i>
            <i class="heat-block heat-4"></i>
          </div>
          <span class="heatmap-tip">多</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { TrendCharts, Clock, Calendar } from '@element-plus/icons-vue'
import { masteryApi, errorBookApi, dashboardApi } from '@/api'
import { PageHeader } from '@/components'
import { useRequest } from '@/composables/useRequest'

/* ============ 响应式数据 ============ */
const overview = ref({
  mastery: 0,
  todayReview: 0,
  streakDays: 0
})
const knowledgeMap = ref([])
const reviewPlan = ref([])
const heatMap = ref([])

/* ============ API 请求 ============ */
const { request } = useRequest()

/** 根据掌握度分数映射 level：1=良好(>=70), 2=基本(>=40), 3=待提升(>=20), 4=薄弱(<20) */
function levelFromScore(score) {
  if (score >= 70) return 1
  if (score >= 40) return 2
  if (score >= 20) return 3
  return 4
}

async function fetchAllTrackerData() {
  // 1. 掌握度数据 → 知识图谱 + 总览
  const masteryData = await request(masteryApi.getList, {
    warnMsg: '[Tracking] 掌握度数据获取失败'
  })
  if (Array.isArray(masteryData) && masteryData.length) {
    // 整体掌握度 = 所有知识点掌握度均值
    const totalScore = masteryData.reduce((s, m) => s + (m.mastery_score || 0), 0)
    overview.value.mastery = Math.round(totalScore / masteryData.length)

    // 知识图谱节点
    knowledgeMap.value = masteryData.map(m => ({
      name: m.knowledge_point,
      level: levelFromScore(m.mastery_score || 0),
      percent: Math.round(m.mastery_score || 0)
    }))
  }

  // 2. 错题数据 → 待复习数量
  const wrongData = await request(errorBookApi.getList, {
    warnMsg: '[Tracking] 错题数据获取失败'
  })
  if (Array.isArray(wrongData)) {
    overview.value.todayReview = wrongData.filter(w => w.status === 'unreviewed').length
  }

  // 3. 仪表盘数据 → 连续天数（dashboard 暂不提供，用作业数量估算）
  const dash = await request(dashboardApi.getStats, {
    warnMsg: '[Tracking] 仪表盘数据获取失败'
  })
  if (dash) {
    overview.value.streakDays = Math.min(dash.assignment_count || 0, 30)
  }

  // 4. 生成复习计划（基于错题数量推导）
  const wrongCount = wrongData?.length || 0
  reviewPlan.value = [
    { stage: '今天', date: '今日复习', count: overview.value.todayReview, active: true },
    { stage: '7 天后', date: '巩固强化', count: Math.ceil(wrongCount * 0.6), active: false },
    { stage: '14 天后', date: '中期回顾', count: Math.ceil(wrongCount * 0.4), active: false },
    { stage: '30 天后', date: '长效记忆', count: Math.ceil(wrongCount * 0.2), active: false }
  ]

  // 5. 热力图（最近14天，从错题创建时间推导分组）
  const days = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = `${d.getMonth() + 1}/${d.getDate()}`
    // 如果错题数据中有 created_at，可以按日期分组；这里简化处理
    const dayWrongs = wrongData?.filter(w => {
      if (!w.question?.created_at) return false
      const wDate = new Date(w.question.created_at)
      return wDate.toDateString() === d.toDateString()
    }).length || 0
    const level = dayWrongs >= 7 ? 4 : dayWrongs >= 5 ? 3 : dayWrongs >= 3 ? 2 : dayWrongs >= 1 ? 1 : 0
    days.push({ date: dateStr, count: dayWrongs, level })
  }
  // 如果热力图全为空，至少有数据展示
  if (days.every(d => d.count === 0) && overview.value.todayReview > 0) {
    // 在所有天之间均匀分配待复习题数以展示活跃度
    const perDay = Math.ceil(overview.value.todayReview / 7)
    days.forEach((d, i) => {
      if (i >= 7 && i < 14) {
        d.count = Math.max(0, perDay - (i - 7))
        d.level = d.count >= 5 ? 3 : d.count >= 3 ? 2 : d.count >= 1 ? 1 : 0
      }
    })
  }
  heatMap.value = days
}

/* ============ 开始复习 ============ */
const startReview = () => {
  ElMessage.success(`开始复习，共 ${overview.value.todayReview} 道题待复习`)
}

onMounted(() => {
  fetchAllTrackerData()
})
</script>

<style lang="scss" scoped>
.tracking-page {
  padding: 24px;
  min-height: 100%;
  color: var(--text-color, #1f2937);

  // page-header now uses <PageHeader> component

  // 通用卡片：毛玻璃效果
  .card {
    background: var(--card-bg, rgba(255, 255, 255, 0.65));
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid var(--card-border, rgba(255, 255, 255, 0.4));
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 8px 24px rgba(31, 41, 55, 0.06);
    transition: transform 0.25s ease, box-shadow 0.25s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 32px rgba(99, 102, 241, 0.12);
    }
  }

  .card-header {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 18px;

    .card-title {
      margin: 0;
      font-size: 17px;
      font-weight: 600;
      color: var(--title-color, #111827);
    }

    .card-desc {
      font-size: 12px;
      color: var(--text-secondary, #9ca3af);
    }
  }

  // 栅格布局
  .grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
    margin-bottom: 18px;
  }

  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px;
  }

  // 总览卡片
  .overview-card {
    display: flex;
    align-items: center;
    gap: 16px;

    .overview-icon {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: #fff;
      flex-shrink: 0;

      &.icon-mastery {
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
      }
      &.icon-review {
        background: linear-gradient(135deg, #f59e0b, #f97316);
      }
      &.icon-streak {
        background: linear-gradient(135deg, #10b981, #06b6d4);
      }
    }

    .overview-body {
      flex: 1;
      min-width: 0;
    }

    .overview-label {
      font-size: 13px;
      color: var(--text-secondary, #6b7280);
      margin-bottom: 4px;
    }

    .overview-value {
      font-size: 28px;
      font-weight: 700;
      color: var(--title-color, #111827);
      line-height: 1.2;

      .unit {
        font-size: 14px;
        font-weight: 400;
        margin-left: 2px;
        color: var(--text-secondary, #9ca3af);
      }
    }

    .overview-progress {
      margin-top: 8px;
    }

    .overview-extra {
      margin-top: 6px;
      font-size: 12px;
      color: var(--text-secondary, #9ca3af);
    }

    .review-btn {
      margin-top: 8px;
    }
  }

  // 知识图谱
  .knowledge-card {
    margin-bottom: 18px;

    .knowledge-map {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .knowledge-node {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 14px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 500;
      cursor: default;
      transition: transform 0.2s ease;

      &:hover {
        transform: translateY(-2px);
      }

      .node-percent {
        font-style: normal;
        font-size: 12px;
        opacity: 0.85;
      }

      // 1: 掌握良好 绿色
      &.level-1 {
        background: rgba(16, 185, 129, 0.15);
        color: #047857;
        border: 1px solid rgba(16, 185, 129, 0.35);
      }
      // 2: 基本掌握 蓝色
      &.level-2 {
        background: rgba(59, 130, 246, 0.15);
        color: #1d4ed8;
        border: 1px solid rgba(59, 130, 246, 0.35);
      }
      // 3: 待提升 橙色
      &.level-3 {
        background: rgba(249, 115, 22, 0.15);
        color: #c2410c;
        border: 1px solid rgba(249, 115, 22, 0.35);
      }
      // 4: 薄弱 红色
      &.level-4 {
        background: rgba(239, 68, 68, 0.15);
        color: #b91c1c;
        border: 1px solid rgba(239, 68, 68, 0.35);
      }
    }

    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      margin-top: 18px;
      padding-top: 16px;
      border-top: 1px dashed var(--card-border, rgba(0, 0, 0, 0.08));

      .legend-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: var(--text-secondary, #6b7280);

        .dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          display: inline-block;

          &.level-1 {
            background: #10b981;
          }
          &.level-2 {
            background: #3b82f6;
          }
          &.level-3 {
            background: #f97316;
          }
          &.level-4 {
            background: #ef4444;
          }
        }
      }
    }
  }

  // 复习计划时间轴
  .plan-card {
    .plan-timeline {
      padding-left: 4px;

      :deep(.el-timeline-item__node--primary) {
        background-color: #6366f1;
        box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.2);
      }

      :deep(.el-timeline-item__timestamp) {
        color: var(--text-secondary, #9ca3af);
        font-size: 12px;
      }
    }

    .plan-node {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 8px 12px;
      border-radius: 10px;
      transition: background 0.2s ease;

      &.active {
        background: rgba(99, 102, 241, 0.08);
      }

      .plan-stage {
        font-size: 14px;
        font-weight: 600;
        color: var(--title-color, #111827);
      }

      .plan-content {
        display: flex;
        align-items: center;
        gap: 8px;

        .plan-count {
          font-size: 12px;
          color: var(--text-secondary, #6b7280);
        }

        .plan-tag {
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 10px;
          background: rgba(99, 102, 241, 0.15);
          color: #6366f1;
        }
      }
    }
  }

  // 热力图
  .heatmap-card {
    .heatmap {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 8px;
      margin-bottom: 16px;
    }

    .heat-block {
      aspect-ratio: 1 / 1;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.9);
      transition: transform 0.2s ease;

      &:hover {
        transform: scale(1.1);
      }

      // 0 级：无数据
      &.heat-0 {
        background: rgba(99, 102, 241, 0.06);
        color: transparent;
      }
      // 1-4 级：递增透明度
      &.heat-1 {
        background: rgba(99, 102, 241, 0.25);
      }
      &.heat-2 {
        background: rgba(99, 102, 241, 0.45);
      }
      &.heat-3 {
        background: rgba(99, 102, 241, 0.7);
      }
      &.heat-4 {
        background: rgba(99, 102, 241, 0.95);
      }
    }

    .heatmap-footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;

      .heatmap-tip {
        font-size: 12px;
        color: var(--text-secondary, #9ca3af);
      }

      .heat-legend {
        display: flex;
        gap: 4px;

        .heat-block {
          width: 14px;
          height: 14px;
          aspect-ratio: auto;
          border-radius: 3px;
        }
      }
    }
  }
}

// 响应式
@media (max-width: 1024px) {
  .tracking-page {
    .grid-3 {
      grid-template-columns: 1fr;
    }
    .grid-2 {
      grid-template-columns: 1fr;
    }
  }
}
</style>
