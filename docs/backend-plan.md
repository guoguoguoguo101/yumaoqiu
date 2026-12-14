# 后端开发实施方案 — 晋城矿区职业健康队列与生物样本平台

> **面向后端开发 Agent 的完整交接规格说明书**  
> 前端工程位于 `d:\meikuang`（Vue 3 + TypeScript + Vite + Element Plus + ECharts，内置 **经典蓝 / 极简 / 科技大屏 / 苹果毛玻璃** 四套实时切换主题）。当前前端通过 `src/mock/data.ts` 中的响应式 Store 驱动全部交互。后端只需按照本文档契约提供 `/api/v1/*` 接口，保持响应 JSON 字段（camelCase）与前端模型一致，即可零改造完成前后端联调。

---

## 1. 核心业务能力清单（必须 100% 覆盖）

1. **首页矿区地图与煤矿工人点位展示（`DashboardView.vue`）**：返回晋城市各矿区地理坐标、**在岗煤矿工人数（`activeWorkers`，地图每个矿点直接显示多少名煤矿工人）**、生物样本数、体检报告数、问卷数、历年环境监测批次与合格率。
2. **多源数据接入中心（`DataHubView.vue` - 接入模式）**：支持医院 LIS/体检系统、中心样本库 LIMS 扫码枪、移动端流调平板、井下粉尘监测台账四大通道同步管理；支持 **Excel / CSV / JSON 批量上传 → 预解析校验 → 字段映射确认 → 幂等入库**，并记录接入批次流水。
3. **科研数据筛选与按需提取中心（`DataHubView.vue` - 提取模式）**：支持跨数据集（煤矿工人基线宽表 / 生物样本冻存明细 / 流调问卷表）按矿区多选、接尘工龄区间、风险等级、样本类型等组合筛选，支持**自定义勾选导出列**，流式生成 **CSV（UTF-8 BOM）/ Excel / JSON** 下载，并自动执行实名/脱敏策略。
4. **流调问卷数据处理与质控引擎（`QuestionnaireView.vue`）**：支持问卷多条件筛选、在线录入、**批量自动规则质控**（检测漏填项、识别如“勾选从不吸烟但吸烟包年>0”的逻辑冲突、自动计算 mMRC 与慢性呼吸症状评分）以及单份问卷人工复核纠偏。
5. **生物样本记录与多维筛选管理（`BaselineView.vue`）**：支持按矿区、样本类型（全血/血浆/血清/DNA/诱导痰/尿液）、在库状态（在库/待质检/已出库）、质量分级（A级合格/轻度溶血/待复检）、条码/受试者/盒位关键词组合筛选；支持扫码入库、科研领用出库（自动扣减余量、累加冻融次数）及 **-80℃ 9×9 冻存盒孔位矩阵溯源**。
6. **纵向随访、精准干预、职业病风险评估与多维衰老画像**：支撑队列周期随访任务生成、干预前后肺功能（FEV1/FVC）对比、职业病风险评分预警及个体生物年龄/肺龄/六大器官雷达画像计算。

---

## 2. 推荐技术架构与工程目录

| 层级 | 推荐选型 | 选型理由 |
| :--- | :--- | :--- |
| **Web 框架** | Python 3.11+ / FastAPI | 原生异步高性能，内置 OpenAPI 文档，便于直接集成 pandas（ETL 解析/导出）与科研风险/衰老算法 |
| **ORM & 迁移** | SQLAlchemy 2.0 (Async) + Alembic | 强类型模型映射与可追溯数据库版本迁移 |
| **主数据库** | PostgreSQL 15+ | 支持 `JSONB` 存储动态问卷答卷与体检细分指标，大表复合索引与聚合性能优异 |
| **缓存 & 队列** | Redis 7 + Celery / ARQ | 缓存首页地图聚合指标；异步执行大批量 Excel 导入、大数据集提取导出与全量风险重算 |
| **对象存储** | MinIO (S3 兼容) | 存储原始导入文件、导出的提取数据包、体检胸片报告 PDF、知情同意书扫描件 |

> 如团队统一使用 Java 栈，可等比替换为 **Spring Boot 3 + MyBatis-Plus + EasyExcel + PostgreSQL + Redis**，下文表结构与 REST 接口契约完全通用。

建议在仓库下新建 `d:\meikuang\server`：
```text
d:\meikuang\server\
├── app/
│   ├── main.py                 # FastAPI 入口、CORS、全局异常与审计中间件
│   ├── core/                   # config.py, security.py(JWT), masking.py(脱敏), permissions.py(矿区行级权限)
│   ├── models/                 # SQLAlchemy 实体表定义
│   ├── schemas/                # Pydantic camelCase 请求/响应 Schema
│   ├── api/v1/
│   │   ├── auth.py             # 登录、刷新 Token、当前用户权限
│   │   ├── dashboard.py        # 首页地图矿点煤矿工人数、KPI、排行、趋势
│   │   ├── data_hub.py         # 多源连接器同步、文件上传预解析/确认入库、按需筛选提取下载
│   │   ├── samples.py          # 生物样本多维筛选、入库、出库、9x9冻存盒孔位查询
│   │   ├── questionnaires.py   # 问卷筛选、录入、批量规则质控、人工纠偏
│   │   ├── workers.py          # 煤矿工人基线档案、体检报告、环境监测台账
│   │   ├── followup.py         # 随访计划与待办任务登记
│   │   ├── intervention.py     # 干预方案、入组与疗效曲线
│   │   ├── risk_aging.py       # 职业病风险矩阵与多维衰老全息画像
│   │   └── system.py           # 矿区医院节点、RBAC角色、审计日志
│   └── services/
│       ├── etl_service.py      # CSV/XLSX/JSON 解析、字段映射、校验入库
│       ├── extract_service.py  # 动态条件 SQL 组装、字段裁剪、脱敏、CSV/XLSX 流式导出
│       ├── qc_engine.py        # 流调问卷逻辑冲突检测与呼吸症状自动评分
│       └── risk_aging_algo.py  # 职业病风险评分 v1 & KDM 生物年龄/肺龄测算 v1
├── alembic/
├── scripts/seed_from_mock.py   # 初始化 9 大矿区及演示种子数据
└── docker-compose.yml
```

---

## 3. 全局接口规范与安全脱敏约定

* **Base URL**：`/api/v1`
* **统一响应信封**：
  ```json
  { "code": 0, "msg": "ok", "data": { ... } }
  ```
* **分页结构**：请求参数 `?page=1&pageSize=20`，返回 `{ "items": [...], "total": 20227, "page": 1, "pageSize": 20 }`。
* **JSON 命名**：统一采用 **camelCase**（如 `subjectCode`、`mineName`、`activeWorkers`、`sampleType`）。
* **实名 / 科研脱敏双态控制**：
  * 前端右上角切换“脱敏/实名”时，请求头携带 `X-Privacy-Mask: 1`（或 `0`）。
  * 若当前登录角色 `force_mask = true`（如科研分析员），后端强制执行脱敏（忽略前端传 `0`）：姓名脱敏为 `张*国`，身份证号/手机号掩码处理，仅保留 `subjectCode` 作为唯一关联主键。
* **行级矿区数据隔离**：
  * 集团管理员 / 课题组管理员：`data_scope = ALL`（可查全部 9 个矿区）。
  * 矿区医院医护 / 矿区工会人员：`data_scope = MINE_SCOPED`，查询自动追加 `WHERE mine_id IN (...)`。

---

## 4. 数据库核心表结构设计

### 4.1 矿区与基础人员域
* **`mining_area`（矿区节点表）**
  * `id` (PK, varchar): 如 `sihe`, `zhaozhuang`
  * `name`, `short_name`, `district`: 矿区全称、简称、所属区县
  * `lng` (numeric), `lat` (numeric): 经纬度坐标（用于在晋城地图打点）
  * `active_workers` (int): **在册煤矿工人数量**（可由在职矿工表定时汇总同步，也可手工校准）
  * `hospital`, `custodian`: 依托医院名称、数据保存机构（工会）
  * `established_year` (int), `sync_enabled` (bool)
* **`worker`（煤矿工人受试者主表）**
  * `id` (PK), `subject_code` (UNIQUE, 如 `JC-ZZ-20190412`)
  * `name`, `gender`, `birth_date`, `id_card_cipher`, `id_card_hash`, `phone_cipher`
  * `mine_id` (FK -> `mining_area.id`), `job_type` (工种), `service_years` (总工龄), `dust_exposure_years` (接尘工龄)
  * `smoking_status` (`从不吸烟` / `已戒烟` / `当前吸烟`), `status` (`在册` / `调离` / `失访`)
* **`health_exam`（职业健康体检表）**
  * `id` (PK), `worker_id` (FK), `mine_id`, `exam_date`, `exam_year`
  * `fev1_fvc` (numeric), `fev1_pct` (numeric), `spo2` (numeric), `chest_imaging_conclusion`
  * `lab_indicators` (JSONB: 血常规、生化、炎性因子等 30+ 项指标), `source_batch_id`

### 4.2 生物样本库域
* **`bio_sample`（生物样本记录表 — 支撑多维筛选）**
  * `id` (PK), `barcode` (UNIQUE, 样本管条码 `BIO-JC-2025-...`)
  * `worker_id` (FK), `subject_code`, `mine_id` (冗余加速按矿区筛选)
  * `sample_type` (`全血` / `血清` / `血浆` / `DNA` / `诱导痰` / `尿液`)
  * `volume_ul` (初始容量), `remain_ul` (当前余量), `freeze_thaw_count` (冻融次数)
  * `freezer_name`, `box_code`, `well_pos` (如 `C4`，唯一约束 `(freezer_name, box_code, well_pos)` 仅针对在库状态)
  * `collected_date`, `quality_grade` (`A级合格` / `轻度溶血` / `待复检`), `status` (`在库` / `待质检` / `已出库`)
* **`bio_sample_tx`（样本出入库流转日志表）**
  * `id`, `sample_id`, `action` (`IN` / `CHECKOUT` / `RETURN`), `delta_ul`, `purpose`, `approval_no`, `operator_id`, `created_at`

### 4.3 流调问卷与环境监测域
* **`questionnaire_record`（职业健康流调问卷表）**
  * `id` (PK), `q_code` (UNIQUE), `worker_id` (FK), `subject_code`, `mine_id`, `job_type`, `dust_years`
  * `smoking_status`, `pack_years` (numeric), `mask_compliance`, `cough_symptom`, `dyspnea_mmrc` (int 0-4), `sleep_hours`
  * `raw_answers` (JSONB: 完整问卷原始题目键值)
  * `symptom_score` (int 0-100), `completeness` (numeric)
  * `qc_status` (`质控通过` / `待复核` / `逻辑异常`), `qc_issue` (varchar), `reviewed_by`, `filled_at`
* **`env_monitor`（矿井作业环境监测表）**
  * `id`, `mine_id`, `monitor_year`, `batch_no`, `dust_level_avg` (mg/m³), `noise_avg`, `pass_rate` (numeric), `report_url`

### 4.4 数据接入与提取域
* **`data_connector`（外部数据源连接配置表）**
  * `id`, `name`, `source_org`, `protocol`, `data_type`, `endpoint_config` (JSONB), `today_count`, `total_synced`, `last_sync_time`, `status`
* **`ingestion_batch_log`（数据接入批次流水表）**
  * `id`, `batch_no` (UNIQUE), `source_name`, `target_module`, `rows_parsed`, `rows_imported`, `rows_rejected`, `error_details` (JSONB), `operator_name`, `imported_at`, `status`

### 4.5 随访、干预、风险与衰老画像域
* `followup_plan`, `followup_task`, `intervention_program`, `intervention_enrollment`, `risk_assessment`, `aging_portrait`, `sys_user`, `sys_role`, `audit_log`。

---

## 5. 各功能模块详细 API 接口规格

### 5.1 首页：矿区数据地图（展示各矿点煤矿工人数与多维资产）
1. `GET /api/v1/dashboard/overview?year=ALL`
   * **功能**：一次或拆分返回顶部 KPI（`workers` 在岗煤矿工人总数、`bio` 样本总数、`exam` 体检报告数、`quest` 问卷数、`env` 环境监测批次）及 9 个矿区点位数组。
   * **矿点元素必含字段**：
     ```json
     {
       "id": "zhaozhuang",
       "name": "赵庄矿区",
       "shortName": "赵庄煤矿",
       "district": "长治/高平北翼接壤区",
       "coords": [112.885, 35.965],
       "activeWorkers": 4120,
       "hospital": "赵庄医院",
       "custodian": "赵庄工会",
       "bioSamples": 3900,
       "examReports": 19305,
       "questionnaires": 3255,
       "envBatches": 5,
       "envYears": ["19", "21", "22", "23", "24"],
       "envPassRate": 95.8,
       "dustLevelAvg": 1.95,
       "highRiskCount": 128
     }
     ```
2. `GET /api/v1/dashboard/mines/{mineId}/trend`：返回该矿区近 5 年体检报告数与生物样本入库增长序列。

### 5.2 数据接入与提取中心（核心新增模块）
#### A. 数据接入（Data Ingestion）
1. `GET /api/v1/data-hub/connectors`：获取 LIS、LIMS、流调平板、环境监测连接器状态与今日/累计同步量。
2. `POST /api/v1/data-hub/connectors/{id}/sync`：手动触发增量拉取同步，返回本次新增条数与最新同步时间。
3. `POST /api/v1/data-hub/import/preview`（`multipart/form-data`：`file` + `targetModule`）
   * **后端逻辑**：使用 `pandas` / `openpyxl` 读取上传的 `.csv` / `.xlsx` / `.json`；自动匹配标准表头，执行字段类型、必填项、矿区字典、`subjectCode`/`barcode` 唯一性预检；将临时解析结果缓存于 Redis（TTL 30min，返回 `stagingToken`、前 50 行预览及每行 `valid` 校验结果）。
4. `POST /api/v1/data-hub/import/commit`（参数：`{ stagingToken, targetModule, duplicateStrategy: "skip" | "upsert" }`）
   * **后端逻辑**：在数据库事务中批量写入目标表（`bio_sample` / `worker` / `questionnaire_record` / `health_exam`），写入 `ingestion_batch_log`，并刷新 Redis 首页统计缓存。
5. `GET /api/v1/data-hub/logs`：分页查询数据接入批次流水。

#### B. 数据筛选与提取（Data Extraction）
1. `POST /api/v1/data-hub/extract/preview`
   * **请求体**：
     ```json
     {
       "dataset": "miners",
       "mineNames": ["赵庄矿区", "寺河矿区"],
       "riskLevel": "高风险",
       "minDustYears": 15,
       "sampleType": "ALL",
       "qcStatus": "ALL",
       "fields": ["subjectCode", "name", "mineName", "jobType", "dustExposureYears", "fev1Fvc", "riskLevel"],
       "page": 1,
       "pageSize": 50
     }
     ```
   * **后端逻辑**：使用白名单字段校验（严防 SQL 注入）动态构建 SQLAlchemy 查询，按当前用户权限与 `X-Privacy-Mask` 脱敏后返回总命中条数与预览分页。
2. `POST /api/v1/data-hub/extract/export`
   * **请求体**：同上 + `"format": "csv" | "xlsx" | "json"`。
   * **后端逻辑**：≤ 5 万行时通过 `StreamingResponse` 流式输出文件（CSV 头部写入 `\uFEFF` UTF-8 BOM 以兼容 Windows Excel 直接打开）；> 5 万行或含敏感实名字段时创建导出审批单并后台异步打包至 MinIO，同时写入 `audit_log`。

### 5.3 流调问卷数据处理中心（核心新增模块）
1. `GET /api/v1/questionnaires`
   * **支持筛选参数**：`keyword`（问卷号/受试者编码/姓名）、`mineName`、`qcStatus`（`质控通过`/`待复核`/`逻辑异常`）、`smokingStatus`、`minMmrc`（0~4）、`page`、`pageSize`。
2. `GET /api/v1/questionnaires/stats`：返回总份数、质控通过数、待复核数、逻辑冲突数、mMRC ≥ 2 级人数。
3. `POST /api/v1/questionnaires`：在线新增问卷，入库时同步调用 `qc_engine.evaluate(record)` 自动计算 `symptomScore` 与 `qcStatus`。
4. `POST /api/v1/questionnaires/batch-qc`
   * **批量质控规则引擎**：
     * 逻辑冲突规则 1：`smokingStatus == '从不吸烟'` 且 `packYears > 0` → 标记 `逻辑异常`；
     * 逻辑冲突规则 2：`dustYears > serviceYears` 或 `dustYears > age - 18` → 标记 `逻辑异常`；
     * 高危临床复核规则：`dyspneaMmrc >= 3` → 标记 `待复核`（提示转介职防科）；
     * 完整性规则：必填项完整度 `< 95%` → 标记 `待复核`；其余标记 `质控通过`；
     * 症状评分公式：综合接尘年限、吸烟包年、咳嗽咳痰程度、mMRC 分级与防尘口罩依从性标准化为 `0~100` 分。
5. `PUT /api/v1/questionnaires/{id}/review`：保存医护/质控员纠偏后的问卷字段，重新校验无冲突后置为 `质控通过` 并记录复核人。

### 5.4 生物样本记录与多维筛选（核心增强模块）
1. `GET /api/v1/samples`
   * **多维筛选参数**：`keyword`（条码/受试者编码/矿工姓名/盒号/孔位）、`mineName`、`sampleType`（全血/血浆/血清/DNA/诱导痰/尿液）、`status`（在库/待质检/已出库）、`qualityGrade`、`collectedFrom`、`collectedTo`、`page`、`pageSize`。
2. `POST /api/v1/samples`：扫码新增样本入库（校验目标冰箱盒孔位未被占用）。
3. `POST /api/v1/samples/{id}/checkout`：登记样本出库领用（扣减 `remainUl`，`freezeThawCount + 1`，余量为 0 或整管领出时置为 `已出库`，写 `bio_sample_tx` 审计流水）。
4. `GET /api/v1/storage/boxes?freezer=...&boxCode=...`：返回 9×9（A1~I9）孔位占用矩阵及选中孔位的受试者、矿区、温控与伦理知情同意书详情。

### 5.5 煤矿工人基线、随访、干预、风险评估与衰老画像
* `GET /api/v1/workers`（支持 `keyword`, `mineName`, `riskLevel`, `minDustYears` 多维筛选）
* `GET /api/v1/env-monitors`（各矿区历年粉尘/噪声合格率台账）
* `GET /api/v1/followup/plans`, `GET /api/v1/followup/tasks`, `POST /api/v1/followup/tasks/{id}/complete`
* `GET /api/v1/interventions/programs`, `GET /api/v1/interventions/effect-curve`
* `GET /api/v1/risk/scatter`, `GET /api/v1/risk/alerts`, `POST /api/v1/risk/enroll-intervention`
* `GET /api/v1/aging/portraits/{workerId}`（返回日历年龄、生物学年龄、呼吸肺龄、六大器官年轻态雷达分值与历年 BioAge Gap 纵向轨迹）

---

## 6. 建议实施里程碑（供后端 Agent 按序执行）

1. **Step 1 — 数据库与鉴权底座**：搭建 FastAPI + PostgreSQL + Redis，编写 Alembic 迁移脚本创建上述核心表，运行 `seed_from_mock.py` 导入 9 大矿区及初始演示数据，打通 JWT + 矿区行级权限 + `X-Privacy-Mask` 序列化脱敏中间件。
2. **Step 2 — 首页地图矿点与样本/基线筛选接口**：实现 `/dashboard/*`、`/samples` 多维筛选与冻存盒孔位接口、`/workers` 基线筛选接口。
3. **Step 3 — 数据接入 ETL 与自定义提取引擎**：实现 `/data-hub/connectors`、CSV/Excel/JSON 上传预解析与事务入库、动态字段勾选提取流式导出。
4. **Step 4 — 流调问卷质控引擎与业务闭环模块**：实现 `/questionnaires` 筛选、录入、批量逻辑质控与人工复核纠偏，以及随访、干预、风险评分与衰老画像接口，补齐 `pytest` 自动化测试。
