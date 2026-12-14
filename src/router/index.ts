import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import MainLayout from '@/layout/MainLayout.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: '矿区数据地图', group: '首页', affix: true }
      },
      {
        path: 'exam-summary',
        name: 'ExamSummary',
        component: () => import('@/views/ExamSummaryView.vue'),
        meta: { title: '2020-2024体检汇总', group: '体检分析' }
      },
      {
        path: 'achievements',
        name: 'Achievements',
        component: () => import('@/views/AchievementsView.vue'),
        meta: { title: '科研成果展示', group: '科研产出' }
      },
      {
        path: 'data-hub',
        name: 'DataHub',
        component: () => import('@/views/DataHubView.vue'),
        meta: { title: '数据接入与提取', group: '数据中心' }
      },
      {
        path: 'baseline',
        name: 'Baseline',
        component: () => import('@/views/BaselineView.vue'),
        meta: { title: '生物样本与基线筛选', group: '基线资料' }
      },
      {
        path: 'questionnaire',
        name: 'Questionnaire',
        component: () => import('@/views/QuestionnaireView.vue'),
        meta: { title: '流调问卷处理', group: '问卷管理' }
      },
      {
        path: 'followup',
        name: 'FollowUp',
        component: () => import('@/views/FollowUpView.vue'),
        meta: { title: '队列随访追踪', group: '随访管理' }
      },
      {
        path: 'intervention',
        name: 'Intervention',
        component: () => import('@/views/InterventionView.vue'),
        meta: { title: '精准健康干预', group: '干预管理' }
      },
      {
        path: 'risk',
        name: 'RiskAssessment',
        component: () => import('@/views/RiskView.vue'),
        meta: { title: '职业病风险预警', group: '风险评估' }
      },
      {
        path: 'aging',
        name: 'AgingPortrait',
        component: () => import('@/views/AgingPortraitView.vue'),
        meta: { title: '多维衰老全息画像', group: '衰老画像' }
      },
      {
        path: 'system',
        name: 'SystemAdmin',
        component: () => import('@/views/SystemView.vue'),
        meta: { title: '机构节点与权限安全', group: '系统管理' }
      },
      {
        path: 'cloud-budget',
        name: 'CloudBudget',
        component: () => import('@/views/CloudBudgetView.vue'),
        meta: { title: '云资源预算', group: '系统管理' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
