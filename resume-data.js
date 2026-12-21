/**
 * CONTENT SSOT — 個人互動式履歷與作品集單一事實來源
 * 嚴禁在此檔案中撰寫 DOM 操作、HTML 標籤字串或樣式邏輯。
 *
 * 雙語結構：RESUME_DATA_ZH（繁體中文）與 RESUME_DATA_EN（英文）欄位結構必須完全一致，
 * 最後統一掛載至 window.RESUME_LOCALES，由 app.js 依使用者語言偏好擇一渲染（預設英文）。
 * 注意：experience[].tags 與 skills[].items 以字串比對連動篩選，同一語系內兩邊字串必須一致。
 */
var RESUME_DATA_ZH = Object.freeze({
  meta: {
    pageTitle: 'Chen-Lun Chen (Dominique) — 後端系統與平台工程師履歷',
    description:
      '具備 7 年正式環境開發與維運經驗的後端工程師，專注於 Go、AWS 與 Kubernetes (EKS) 事件驅動系統與高可靠度架構設計。',
    lang: 'zh-Hant-TW'
  },

  ui: {
    skipLink: '跳至主要內容',
    languageToggle: {
      text: 'EN',
      textLang: 'en',
      ariaLabel: 'Switch to English（切換為英文）'
    },
    studio: {
      openLabel: '外觀與版面',
      panelAriaLabel: '外觀與版面設定',
      closeAriaLabel: '關閉外觀與版面設定'
    },
    brandCode: 'CV // 2026',
    navAriaLabel: '主要區塊導覽',
    styleSwitcher: {
      barAriaLabel: '全站視覺風格切換器',
      label: 'VISUAL STYLE',
      styles: [
        { id: 'swiss', label: '01 Swiss Grid' },
        { id: 'brutal', label: '02 Neo-Brutalism' },
        { id: 'terminal', label: '03 Terminal' },
        { id: 'editorial', label: '04 Editorial' },
        { id: 'paper', label: '05 Warm Paper' },
        { id: 'blueprint', label: '06 Blueprint' }
      ]
    },
    layoutSwitcher: {
      barAriaLabel: '全站版面結構切換器',
      label: 'PAGE LAYOUT',
      layouts: [
        { id: 'classic', label: '01 經典單頁流' },
        { id: 'sidebar', label: '02 左固定名片＋右作品集' },
        { id: 'bento-page', label: '03 多欄 Bento 矩陣' },
        { id: 'editorial-wide', label: '04 編輯式寬幅敘事' },
        { id: 'split-stage', label: '05 雙欄策展舞台' },
        { id: 'orbit-grid', label: '06 環形導覽矩陣' },
        { id: 'masonry-flow', label: '07 錯落作品牆' },
        { id: 'timeline-wide', label: '08 橫向時間軸' },
        { id: 'focus-canvas', label: '09 沉浸焦點版面' },
        { id: 'particle-stage', label: '10 粒子策展舞台' }
      ]
    },
    particleStage: {
      label: '粒子策展舞台',
      chapters: [
        { id: 'stage-hero', roman: 'I.', number: '01', title: 'Hero 開場', kind: 'flow' },
        { id: 'stage-highlights', roman: 'II.', number: '02', title: '核心成果指標', kind: 'metrics' },
        { id: 'stage-cases', roman: 'III.', number: '03', title: '精選代表作', kind: 'cases' },
        { id: 'stage-skills', roman: 'IV.', number: '04', title: '技能領域', kind: 'skills' }
      ],
      skillForms: ['radar', 'grid', 'bridge']
    },
    particleSwitcher: {
      barAriaLabel: '背景微粒效果切換器',
      label: 'BG PARTICLES',
      stageHint: '粒子策展舞台正在接管背景微粒；切回其他版面即可重新設定。',
      stageTitle: '粒子策展舞台正在接管背景微粒',
      modes: [
        { id: 'magnetic', label: '01 磁吸微粒' },
        { id: 'dot-matrix', label: '02 瑞士點陣' },
        { id: 'constellation', label: '03 節點連線' },
        { id: 'flow-field', label: '04 流場點雲' },
        { id: 'off', label: '00 關閉' }
      ],
      extraModes: [
        { id: 'magnetic-vector', label: '05 磁力指南針' },
        { id: 'topographic', label: '06 等高線地形' },
        { id: 'silk-ribbons', label: '07 絲綢波紋' },
        { id: 'ascii-grid', label: '08 互動字元場' },
        { id: 'ripple-interference', label: '09 水波紋干涉' },
        { id: 'orbital-rings', label: '10 3D 視差星軌' }
      ]
    },
    sectionLayoutSwitcher: {
      barAriaLabel: '工作經歷與技能版型切換器',
      label: 'SECTION LAYOUT',
      earlyAccordionTitle: '早期經歷精簡摘要',
      earlyAccordionCountSuffix: '份早期經歷',
      earlyToggleExpand: '展開早期經歷',
      earlyToggleCollapse: '收合早期經歷',
      scrollSpyHint: '捲動或滑鼠停留左欄經歷自動對應技能；點擊右側技能標籤可反向篩選',
      scrollSpyClearFilter: '顯示全部經歷',
      scrollSpyActiveFilterPrefix: '已篩選技能：',
      scrollSpyEmptyMatch: '目前沒有符合此技能標籤的經歷。',
      masterDetailListLabel: '歷任公司垂直選單（支援方向鍵 ↑ ↓ 切換）',
      layouts: [
        { id: 'sticky-follow', label: '01 Sticky 單卡跟隨' },
        { id: 'bento-balance', label: '02 Bento 雙卡平衡' },
        { id: 'scroll-spy', label: '03 Scroll Spy 雙向高亮' },
        { id: 'master-detail', label: '04 Master-Detail 切換器' },
        { id: 'timeline', label: '05 獨立垂直時間軸' }
      ]
    },
    themeToggle: {
      toDarkLabel: '切換為深色模式',
      toLightLabel: '切換為淺色模式',
      darkText: 'DARK',
      lightText: 'LIGHT'
    },
    navItems: [
      { id: 'highlights', label: '量化亮點' },
      { id: 'cases', label: '代表案例' },
      { id: 'experience', label: '工作經歷' },
      { id: 'skills', label: '實戰技能' },
      { id: 'education', label: '學歷證照' },
      { id: 'qa', label: '面試問答' }
    ],
    sections: {
      lookingForTag: 'FOCUS & TARGET',
      lookingForTitle: '目前專注領域 ／ 尋求職位目標',
      coreSkillsLabel: 'CORE STACK / 核心技能',
      highlightsTag: '01 / HIGHLIGHTS',
      highlightsTitle: '核心量化亮點',
      roleFitTag: 'ROLE FIT MATCH',
      roleFitTitle: '為什麼我適合這個職位',
      roleFitSubtitle: 'Senior / Lead Software Engineer · 大型 B2B SaaS × 高流量電商平台',
      roleFitEvidenceLabel: '↓ 對應我的實戰證據',
      casesTag: '02 / CASE STUDIES',
      casesTitle: '代表作因果拆解',
      casesSubtitle: 'Problem ➔ Action ➔ Result',
      casePerspectiveSwitcher: {
        ariaLabel: '代表作敘事視角切換器',
        label: 'PERSPECTIVE',
        options: [
          {
            id: 'ux',
            label: '使用者與規格視角',
            hint: '目前檢視【使用者與規格視角】：聚焦使用者會遇到的問題、規格邊界情境、等待時間與防呆保護機制。'
          },
          {
            id: 'business',
            label: '產品轉換與商業視角',
            hint: '目前檢視【產品轉換與商業視角】：將技術實作轉譯為 PM 與主管易懂的商業價值——風險排除、多品牌擴展效率與營運止損。'
          }
        ]
      },
      caseLabels: {
        problem: 'Problem · 真實痛點',
        action: 'Action · 關鍵決策與做法',
        result: 'Result · 可驗證成果',
        architecture: '系統設計要點',
        expand: '展開系統設計要點',
        collapse: '收合系統設計要點'
      },
      qaTag: '06 / PRE-INTERVIEW Q&A',
      qaTitle: '面試官常見深度問答',
      qaSubtitle: '針對產品決策取捨、跨團隊溝通與入職 30 天規劃的預先回應',
      qaLabels: {
        interviewerPrefix: '面試官追問',
        answerLabel: '我的實務回應',
        expand: '翻面看回答',
        collapse: '翻回提問',
        flipAll: '全部翻面',
        flipAllBack: '全部翻回'
      },
      experienceTag: '03 / EXPERIENCE',
      experienceTitle: '工作經歷',
      skillsTag: '04 / CAPABILITIES',
      skillsTitle: '實戰技能與應用場景',
      skillsFilterAriaLabel: '依應用企業篩選技能',
      skillsFilterAll: '全部企業',
      skillsAppliedPrefix: '應用企業：',
      educationTag: '05 / CREDENTIALS',
      educationTitle: '學歷與專業認證',
      educationSubTitle: '學歷背景',
      certificationsSubTitle: '證照與語言檢定'
    },
    actions: {
      copyEmail: '複製 Email',
      copiedEmail: '已複製',
      copyFailed: '請手動複製'
    },
    footer: {
      note: '純原生 HTML5 / CSS Variables / Vanilla JS 組裝（Zero-Build），資料單一來源管理。',
      copyrightPrefix: '© 2026',
      shortcutsLabel: '鍵盤快捷鍵',
      shortcuts: [
        { key: 'D', label: '深色／淺色' },
        { key: 'V', label: '使用者／商業視角' },
        { key: 'F', label: '翻面全部問答' },
        { key: 'P', label: '切換背景微粒' }
      ]
    }
  },

  profile: {
    name: 'Chen-Lun Chen',
    preferredName: 'Dominique',
    headline: '後端系統與平台工程師 · 7 年正式環境開發與維運經驗',
    location: 'Taipei, Taiwan',
    summary:
      '7 年正式環境經驗的後端工程師，主力以 Go 在 AWS 與 Kubernetes（EKS）上打造事件驅動系統。專注讓系統在部分元件故障時仍能穩定運作：防重複執行、中途失敗自動修復、上線前壓力測試，以及比使用者更早發現異常的告警。負責服務從規格設計到線上問題處理的完整流程，並與合作廠商對齊跨系統串接。',
    contacts: [
      {
        type: 'email',
        label: 'Email',
        value: 'dominiquechenlun@gmail.com',
        href: 'mailto:dominiquechenlun@gmail.com',
        external: false,
        copyable: true
      },
      {
        type: 'linkedin',
        label: 'LinkedIn',
        value: 'linkedin.com/in/chen-lun-chen',
        href: 'https://www.linkedin.com/in/chen-lun-chen',
        external: true,
        copyable: false
      }
    ]
  },

  lookingFor: {
    statusLabel: 'OPEN TO OPPORTUNITIES',
    targetRoles: [
      '資深後端工程師（Senior Backend Engineer）',
      '平台／雲端架構工程師（Platform Engineer）',
      '高可靠度事件驅動系統開發'
    ],
    focusAreas: [
      'Go / TypeScript 事件驅動與多租戶架構',
      'AWS & Kubernetes (EKS) 雲端基礎設施',
      '上線前壓測調校與跨系統介面整合'
    ],
    locationPreference: 'Taipei, Taiwan · 歡迎後端系統架構與雲端平台工程相關職缺交流'
  },

  highlights: [
    {
      id: 'HL-01',
      metric: '75×',
      baseline: '~5 分鐘 ➔ ~4 秒',
      title: '第三方資料同步效能提升',
      description:
        '改以 DynamoDB updated_at 欄位搭配 promotion_id 全域次級索引（GSI）執行增量同步，消除耗時掃描並大幅縮短資料更新延遲。',
      company: 'Shopline'
    },
    {
      id: 'HL-02',
      metric: '211 RPS',
      baseline: '100 RPS 100% · 突發 99.6%',
      title: '10 萬名會員上線前壓測驗證',
      description:
        '針對 Node.js Lambda + SQS + MongoDB 會員綁定服務執行壓力測試，精準追查出瓶頸來自 MongoDB 連線池上限而非運算資源，調校後穩定通過高流量驗證。',
      company: 'Shopline'
    },
    {
      id: 'HL-03',
      metric: '7 Brands',
      baseline: '~2,270 會員 · 82% 覆蓋率',
      title: '零重構規模化擴展多品牌平台',
      description:
        '打造設定檔驅動的多租戶會員自動化系統，透過分店家獨立佇列排序與權杖桶限流控制，無須改寫核心架構即順利支援 7 個國際品牌上線。',
      company: 'Shopline'
    }
  ],

  roleFit: [
    {
      id: 'FIT-01',
      painPoint: '尖峰上線前，找出真正的效能瓶頸',
      evidence:
        '針對 10 萬名會員的 Node.js Lambda + SQS + MongoDB 服務執行壓測，確認瓶頸來自 MongoDB 連線池而非運算資源；調校後達成 100 RPS 100% 成功，並承受 211 RPS 突發流量、成功率 99.6%。'
    },
    {
      id: 'FIT-02',
      painPoint: '新增租戶，不必改寫核心程式碼',
      evidence:
        '擔任多品牌會員自動化專案負責人，以設定檔驅動規則、分店家 MessageGroupId 與 20 QPS 權杖桶限流隔離租戶；零重構擴展至 7 個國際品牌，完成約 2,270 名會員轉換並維持 82% 自動化測試覆蓋率。'
    },
    {
      id: 'FIT-03',
      painPoint: '訊息重送或中途失敗時，資料仍保持一致',
      evidence:
        '主導 Go on EKS 推薦獎勵系統，以 4 個 SQS 消費者、MongoDB 多文件交易、Valkey SETNX 與唯一索引防止重複發放，再由復原掃描排程處理未完成任務；並在開發前推動拆單歸因規格簽核至 PRD v1.4。'
    }
  ],

  caseStudies: [
    {
      id: 'CASE-01',
      company: 'Shopline',
      period: '2022 – Present',
      title: '推薦獎勵發放系統：補齊拆單規格斷點與防重複發放設計',
      tags: ['Go', 'Kubernetes (EKS)', 'AWS SQS', 'MongoDB Transactions', 'Valkey SETNX'],
      perspectives: {
        ux: {
          problem:
            '開發動工前缺乏針對「訂單拆單」情境的推薦歸因規則，若按原需求上線，消費者拆單結帳後將面臨獎勵歸屬不明或漏發的體驗斷點；此外，分散式多消費者處理若遇中途失敗，也容易造成重複領獎或領獎狀態卡死。',
          action:
            '於開發前主動發掘未定義的拆單歸因邊界情境，推動跨團隊對齊流程並完成 PRD 簽核（定版至 v1.4）。架構上於 EKS 建置 4 個 SQS 消費者搭配 MongoDB 多文件交易，以「Valkey SETNX 閘門 + MongoDB 唯一索引」雙層守衛並改以資料庫狀態作為真實依據，加上復原掃描排程自動搶救未完成作業。',
          result:
            '系統已正式部署上線穩定運行，從體驗設計與規格源頭消除拆單情境的預期落差，確保終端使用者推薦獎勵「不重複、不漏發」。'
        },
        business: {
          problem:
            '促銷推薦活動一旦遇到消費者拆單退換貨，若系統沒有先定義好歸因與防重發規則，上線後會直接演變成獎勵超發的財務漏洞，或因漏發引發客訴與人工對帳負擔。',
          action:
            '在進入開發前先把隱藏的拆單規則漏洞攤開談定（PRD v1.4 簽核定案），避免事後返工重改；並透過雙層防呆與自動復原機制，把「活動高流量期間重複出帳」的營運風險從架構層徹底鎖死。',
          result:
            '零返工順利部署上線，以自動化機制取代人工補單對帳，保護促銷活動預算並降低潛在客服爭議風險。'
        }
      },
      architectureNotes: [
        '4 個 SQS 消費者（Go on EKS）搭配 MongoDB 多文件交易確保狀態一致性',
        '雙層防重複守衛：Valkey SETNX 閘門 + MongoDB 唯一索引，並以資料庫狀態為單一依據',
        'Recovery Scanner 排程自動回收並重試「標記中但未完成」的異常任務'
      ]
    },
    {
      id: 'CASE-02',
      company: 'Shopline',
      period: '2022 – Present',
      title: '多品牌會員資格自動化系統：租戶流量隔離與零重構擴展',
      tags: ['AWS SQS FIFO', 'Redis Token Bucket', 'MongoDB', 'Idempotent Consumers'],
      perspectives: {
        ux: {
          problem:
            '單一合作店家進行大量會員批次匯入時，會瞬間佔滿下游 20 QPS 的 API 呼叫額度，連帶拖慢其他正常營運店家的會員開通速度；同時佇列訊息重送或零星失敗若未處理，會讓會員資格顯示與實際狀態不一致。',
          action:
            '擔任專案負責人，以 SQS FIFO 與 MongoDB 設計「設定檔驅動」的 Email 網域規則引擎，依各合作店家切分 MessageGroupId 確保處理順序，並以 Redis 權杖桶限流將呼叫量穩定控制在 20 QPS 內，隔離個別店家大量匯入對其他使用者的等待衝擊。',
          result:
            '在不影響既有店家會員開通體驗的前提下，平滑支援 7 個國際品牌上線，累計完成轉換約 2,270 名會員，並維持 82% 自動化測試覆蓋率。'
        },
        business: {
          problem:
            '企業客戶常有跨國多品牌擴展需求，若每接一個新品牌就要客製修改程式碼或各自建置管線，不僅交付排程拖長，單一大客戶批次匯入還會把整個平台的合作店家一起拖垮。',
          action:
            '把商業規則抽離成「設定檔驅動引擎」並做好租戶隔離：新品牌上線只要調整設定檔即可套用，不必重寫核心邏輯；同時透過限流保護確保任何一家客戶做大型匯入活動時，其他品牌的轉換流程照常運作。',
          result:
            '從 1 個品牌零重構擴展至 7 個國際品牌，大幅省下跨國導入的重複開發工時，實際帶動約 2,270 名會員完成資格轉換。'
        }
      },
      architectureNotes: [
        '設定檔驅動的 Email 網域規則引擎，新品牌無須客製修改程式碼即可上線',
        'Per-merchant MessageGroupId 排序加上 Redis 權杖桶限流（嚴控於 20 QPS 上限內）',
        '冪等消費者搭配定期補償工作，自動消化訊息重複投遞與零星失敗'
      ]
    },
    {
      id: 'CASE-03',
      company: 'Shopline',
      period: '2022 – Present',
      title: '第三方資料同步 75 倍加速與主動式告警轉型',
      tags: ['DynamoDB GSI', 'Grafana', 'Loki', 'Prometheus', 'Slack Alerting'],
      perspectives: {
        ux: {
          problem:
            '第三方促銷資料同步耗時約 5 分鐘，造成前後端狀態出現明顯等待落差；此外，團隊原本仰賴 Rollbar 被動記錄錯誤，往往要等到終端使用者或合作夥伴察覺異常並回報後才開始追查。',
          action:
            '改以 DynamoDB updated_at 欄位搭配 promotion_id 全域次級索引（GSI）實作增量同步取代耗時掃描；並將監控體系從 Rollbar 遷移至自建 Grafana / Loki / Prometheus 加上 Slack 即時告警，把異常偵測點前移至使用者受影響之前。',
          result:
            '資料同步等待時間從約 5 分鐘縮短至約 4 秒（效能提升 75 倍），成功將異常處理節奏從「使用者先遇到障礙」轉為主動預警攔截。'
        },
        business: {
          problem:
            '5 分鐘的同步延遲容易讓促銷活動開跑或更新時出現前後資訊不同步；更棘手的是「等合作夥伴或消費者寫信回報才發現故障」，每次發生都會直接傷害平台商譽並增加跨部門救火成本。',
          action:
            '透過增量索引把資料同步延遲壓低 75 倍，讓活動狀態幾乎即時一致；同時建立自建監控與 Slack 即時告警，確保系統出現異常訊號時工程團隊第一時間介入止血，不必等到客訴進線。',
          result:
            '同步耗時由 ~5 分鐘降至 ~4 秒（75×），且維運模式從被動救火轉型為主動告警，顯著提升跨系統整合的穩定度與合作夥伴信任感。'
        }
      },
      architectureNotes: [
        'DynamoDB updated_at 增量同步搭配 promotion_id 全域次級索引（GSI）',
        '自建 Grafana / Loki / Prometheus 與 Slack 即時告警取代被動錯誤追蹤',
        '同階段主導 Ruby-on-EC2 至 NestJS-on-Lambda 分階段遷移，各階段皆設明確回滾條件'
      ]
    }
  ],

  experience: [
    {
      id: 'exp-shopline',
      company: 'Shopline',
      role: 'Software Engineer',
      period: 'Dec 2022 – Present',
      yearLabel: '2022 – Now',
      location: 'Taipei, Taiwan',
      summary:
        '主導 Go/EKS 事件驅動平台服務、10 萬會員級壓測調校、75 倍增量同步加速與合作夥伴資安整合。',
      tags: [
        'Go',
        'TypeScript / Node.js',
        'Kubernetes (EKS)',
        'AWS (SQS / Lambda / Transfer Family)',
        'AWS EC2',
        'Terraform',
        'Docker',
        'MongoDB',
        'DynamoDB (GSI)',
        'Redis / Valkey',
        'Idempotency / 冪等設計',
        'Recovery / 補償排程',
        'Per-tenant Ordering / 權杖桶限流',
        'Phased Rollout / 回滾機制',
        'JMeter',
        'Postman / Newman',
        'Go test / Jest',
        'Bitbucket Pipelines',
        'Grafana / Loki / Prometheus',
        'Slack Alerting',
        'AES-GCM / RSA-PSS',
        'Linux / Nginx'
      ],
      groups: [
        {
          category: '平台服務（Go on EKS）',
          items: [
            '推薦獎勵系統（正式上線）：建置 4 個 EKS SQS 消費者與 MongoDB 多文件交易，以 Valkey SETNX 閘門與資料庫唯一索引消除競態重複發獎，加上復原掃描排程；開發前發掘拆單歸因盲區並推動 PRD 簽核至 v1.4。',
            '多品牌會員自動化（專案負責人）：以 SQS FIFO 與 MongoDB 打造設定檔驅動規則引擎，透過分店家 MessageGroupId 與 Redis 權杖桶限流控管於 20 QPS 上限內，零重構擴展至 7 個國際品牌（轉換約 2,270 名會員、82% 測試覆蓋率）。'
          ]
        },
        {
          category: '測試自動化與基礎設施',
          items: [
            '十萬會員上線壓測：為 Node.js Lambda + SQS + MongoDB 會員綁定服務執行壓測（100 RPS 100% 成功、211 RPS 突發流量 99.6%），追查出 MongoDB 連線池上限瓶頸並調校連線池與 Lambda 併行度。',
            '發布驗證與標準化：導入 JMeter 壓力測試與 Postman/Newman 冒煙測試自動化流程，推動團隊建立 75%+ 測試覆蓋率基準（Go test、Jest）；以 Terraform 與 Bitbucket Pipelines 佈建資源並建立內部服務範本。'
          ]
        },
        {
          category: '可觀測性、系統遷移與夥伴資安整合',
          items: [
            '監控告警與效能優化：從 Rollbar 遷移至自建 Grafana / Loki / Prometheus + Slack 告警，轉為主動偵測並負責所屬服務線上異常處理；主導 Ruby-on-EC2 至 NestJS-on-Lambda 分階段遷移（含各階段回滾條件）；透過 DynamoDB updated_at 與 promotion_id GSI 將第三方同步從 ~5 分鐘加速至 ~4 秒（75 倍）。',
            '合作夥伴資料交換與加密升級：以 AWS Transfer Family + S3 Events + Lambda + MongoDB 建置具格式驗證與逐檔追蹤的 SFTP 交換管線；完成合作夥伴串接從 ECB 升級 GCM、RSA 簽章從 PKCS#1 v1.5 升級 PSS（採用雙模式解密與功能開關分階段回滾）。',
            '技術設計與內部工具：主導團隊專案後端架構設計與實作計畫撰寫；獨立開發 Slack 規格決策稽核機器人（整合 Claude 自動檢查 Slack 討論決策是否落實於技術規格書）。'
          ]
        }
      ]
    },
    {
      id: 'exp-unitik',
      company: 'Unitik Technology',
      role: 'Software Engineer',
      period: 'Aug 2021 – Nov 2022',
      yearLabel: '2021 – 2022',
      location: 'Taipei, Taiwan',
      summary:
        '為網路硬體新創打造 IoT 設備監控平台與單一登入（SSO）伺服器，並建置 Docker 與自動化 CI/CD 管線。',
      tags: [
        'Python (Flask)',
        'TypeScript / Node.js',
        'MongoDB',
        'Redis / Valkey',
        'Docker',
        'GitHub Actions / GitLab CI / Jenkins',
        'API AuthN / AuthZ & SSO',
        'Linux / Nginx'
      ],
      groups: [
        {
          category: '物聯網監控平台與驗證服務',
          items: [
            '為網路硬體新創團隊開發 IoT 設備監控平台（遙測資料接收、設備狀態追蹤、異常告警）與單一登入（SSO）伺服器，技術棧涵蓋 Python/Flask、Node.js/Express、MongoDB 與 Redis。',
            '建置自動化 CI/CD 管線（GitHub Actions、GitLab CI、Jenkins），並以 Docker / Docker Compose 容器化所有服務。'
          ]
        }
      ]
    },
    {
      id: 'exp-zyxel',
      company: 'Zyxel Networks',
      role: 'Software Engineer',
      period: 'Feb 2019 – May 2021',
      yearLabel: '2019 – 2021',
      location: 'Hsinchu, Taiwan',
      summary:
        '開發管理全球數百萬台網路設備的 Nebula 雲端 RESTful API 與資料庫架構，並導入 Swagger/OpenAPI 與 Ansible 自動化佈建。',
      tags: [
        'Python (Flask)',
        'AWS EC2',
        'Ansible',
        'Swagger / OpenAPI',
        'Linux / Nginx'
      ],
      groups: [
        {
          category: '雲端網路管理平台（Nebula）',
          items: [
            '參與 AWS 商用雲端網路管理平台 Nebula 之 RESTful API（Python/Flask）與資料庫架構開發，管理全球數百萬台企業網路設備。',
            '使用 Ansible 自動化佈建 EC2 服務節點，並於共用單一程式碼庫的跨國工程團隊中導入 Swagger/OpenAPI 統一 API 介面契約規範。'
          ]
        }
      ]
    }
  ],

  skills: [
    {
      category: '事件驅動與系統可靠度',
      companies: ['Shopline'],
      items: [
        'Idempotency / 冪等設計',
        'Recovery / 補償排程',
        'Per-tenant Ordering / 權杖桶限流',
        'Phased Rollout / 回滾機制'
      ],
      evidence:
        '於推薦獎勵與多品牌會員自動化專案中消除時間差競態重複發獎，並隔離個別合作店家的大量匯入流量衝擊。'
    },
    {
      category: '後端程式語言與資料庫',
      companies: ['Shopline', 'Unitik Technology', 'Zyxel Networks'],
      items: ['Go', 'TypeScript / Node.js', 'Python (Flask)', 'MongoDB', 'DynamoDB (GSI)', 'Redis / Valkey'],
      evidence:
        '應用於高流量後端服務、10 萬會員連線池瓶頸調校、第三方資料 75 倍增量同步加速及全球數百萬台網路設備管理 API。'
    },
    {
      category: 'AWS 雲端與平台基礎設施',
      companies: ['Shopline', 'Unitik Technology', 'Zyxel Networks'],
      items: [
        'Kubernetes (EKS)',
        'AWS (SQS / Lambda / Transfer Family)',
        'AWS EC2',
        'Terraform',
        'Docker',
        'Ansible',
        'Linux / Nginx'
      ],
      evidence:
        '以 Terraform 與 Ansible 進行基礎設施即程式碼（IaC）管理，建立內部新服務標準化範本並維運事件驅動雲端架構。'
    },
    {
      category: '測試自動化與持續整合',
      companies: ['Shopline', 'Unitik Technology', 'Zyxel Networks'],
      items: [
        'JMeter',
        'Postman / Newman',
        'Go test / Jest',
        'Bitbucket Pipelines',
        'GitHub Actions / GitLab CI / Jenkins',
        'Swagger / OpenAPI'
      ],
      evidence:
        '建置上線前壓測與發布驗證管線，並在跨國共用程式碼庫的工程團隊推動 OpenAPI 契約標準化。'
    },
    {
      category: '可觀測性與介面資安',
      companies: ['Shopline', 'Unitik Technology'],
      items: [
        'Grafana / Loki / Prometheus',
        'Slack Alerting',
        'AES-GCM / RSA-PSS',
        'API AuthN / AuthZ & SSO'
      ],
      evidence:
        '打造主動式監控預警體系取代被動人工回報，並以雙模式解密平滑完成合作夥伴加密演算法升級。'
    }
  ],

  educationAndCerts: {
    education: [
      {
        school: '國立臺灣大學（National Taiwan University）',
        degree: '生化科技學系 碩士（M.S., Biochemical Science and Technology）',
        period: 'Sep 2015 – Jan 2018',
        location: 'Taipei, Taiwan',
        note: '於臺大資訊工程學系修習資料結構與演算法課程（Coursework in Data Structures and Algorithms）。'
      },
      {
        school: '臺北醫學大學（Taipei Medical University）',
        degree: '醫學檢驗暨生物技術學系 學士（B.S., Medical Laboratory Science and Biotechnology）',
        period: 'Sep 2011 – Jun 2015',
        location: 'Taipei, Taiwan',
        note: ''
      }
    ],
    certifications: [
      { name: 'AWS Certified Solutions Architect – Associate', status: '已取得' },
      { name: 'Certified Kubernetes Administrator (CKA)', status: '準備中' },
      { name: 'TOEIC 865 / 990', status: '英語檢定' },
      { name: 'JLPT N2', status: '日語檢定' }
    ]
  },

  preInterviewQA: [
    {
      id: 'QA-01',
      topic: '架構與體驗取捨（Trade-off）',
      question:
        '在「推薦獎勵發放系統」裡，只用快取設過期時間（TTL）擋重複領獎不是最快嗎？為什麼多做一層 MongoDB 唯一索引加上復原掃描排程？',
      answer:
        '如果只靠快取 TTL，當獎勵發放到一半剛好遇到快取過期、服務重啟或訊息重送時，使用者不是重複拿到兩筆獎勵，就是紀錄卡在「處理中」永遠領不到。我選擇多花一點實作成本，把真實狀態寫在資料庫（以 DB 狀態為準、不靠 TTL 猜測），再用復原掃描排程自動撈回卡住的任務——這是在「多寫一個排程的開發工時」與「活動上線後人工補發對帳、客訴處理風險」之間做的明確取捨。'
    },
    {
      id: 'QA-02',
      topic: '跨部門溝通（PM 趕上線想跳過確認）',
      question:
        '如果 PM 因為活動檔期很趕，希望先照現有文件直接開工，略過邊界情境釐清或上線前壓測，您會怎麼溝通？',
      answer:
        '我不會用抽象的「技術債」或直接說不行來擋 PM，而是會把具體會發生的使用者異常情境量化出來。例如在推薦獎勵專案中，我先列出「如果消費者拆單卻沒定義歸因規則，客服會收到哪幾種爭議、財務會面臨哪種超發風險」，協助團隊快速拍板 PRD v1.4；在 10 萬會員上線前，我也直接用壓測數據指出 MongoDB 連線池上限會在幾 RPS 時卡死。只要把「先做 1 小時確認能省下上線後幾天的救火」，PM 通常反而會主動支持補齊關鍵把關。'
    },
    {
      id: 'QA-03',
      topic: '入職前 30 天融入策略',
      question:
        '加入一個全新產品與技術團隊的前 30 天，您會優先做哪三件事來快速對齊脈絡並建立信任？',
      answer:
        '第一週我會先讀懂團隊現有的核心流程、最近幾次線上異常的事後檢討紀錄，以及跨團隊的 API／規格文件，先摸清楚「現在系統最脆弱的邊界在哪裡」；第二週我會從一個範圍明確的維護任務或壓測／監控補強切入，透過實際交付一次穩定上線來熟悉部署管線與團隊審查節奏；第三到四週則會把觀察到的溝通或規格斷點整理成具體建議（就像過去建立 OpenAPI 契約規範或 Slack 規格決策稽核機器人一樣），用可複用的工具或流程替團隊省下溝通成本。'
    }
  ]
});

var RESUME_DATA_EN = Object.freeze({
  meta: {
    pageTitle: 'Chen-Lun Chen (Dominique) — Backend & Platform Engineer Resume',
    description:
      'Backend engineer with 7 years of production experience building reliable, event-driven systems in Go on AWS and Kubernetes (EKS).',
    lang: 'en'
  },

  ui: {
    skipLink: 'Skip to main content',
    languageToggle: {
      text: '中文',
      textLang: 'zh-Hant-TW',
      ariaLabel: '切換為繁體中文 (Switch to Traditional Chinese)'
    },
    studio: {
      openLabel: 'Look & Layout',
      panelAriaLabel: 'Look and layout settings',
      closeAriaLabel: 'Close look and layout settings'
    },
    brandCode: 'CV // 2026',
    navAriaLabel: 'Main sections',
    styleSwitcher: {
      barAriaLabel: 'Site visual style switcher',
      label: 'VISUAL STYLE',
      styles: [
        { id: 'swiss', label: '01 Swiss Grid' },
        { id: 'brutal', label: '02 Neo-Brutalism' },
        { id: 'terminal', label: '03 Terminal' },
        { id: 'editorial', label: '04 Editorial' },
        { id: 'paper', label: '05 Warm Paper' },
        { id: 'blueprint', label: '06 Blueprint' }
      ]
    },
    layoutSwitcher: {
      barAriaLabel: 'Site page layout switcher',
      label: 'PAGE LAYOUT',
      layouts: [
        { id: 'classic', label: '01 Classic Single Page' },
        { id: 'sidebar', label: '02 Fixed Profile + Portfolio' },
        { id: 'bento-page', label: '03 Bento Grid' },
        { id: 'editorial-wide', label: '04 Wide Editorial' },
        { id: 'split-stage', label: '05 Split Stage' },
        { id: 'orbit-grid', label: '06 Orbit Grid' },
        { id: 'masonry-flow', label: '07 Masonry Wall' },
        { id: 'timeline-wide', label: '08 Horizontal Timeline' },
        { id: 'focus-canvas', label: '09 Focus Canvas' },
        { id: 'particle-stage', label: '10 Particle Stage' }
      ]
    },
    particleStage: {
      label: 'Particle Stage',
      chapters: [
        { id: 'stage-hero', roman: 'I.', number: '01', title: 'Introduction', kind: 'flow' },
        { id: 'stage-highlights', roman: 'II.', number: '02', title: 'Key Metrics', kind: 'metrics' },
        { id: 'stage-cases', roman: 'III.', number: '03', title: 'Selected Work', kind: 'cases' },
        { id: 'stage-skills', roman: 'IV.', number: '04', title: 'Skill Areas', kind: 'skills' }
      ],
      skillForms: ['radar', 'grid', 'bridge']
    },
    particleSwitcher: {
      barAriaLabel: 'Background particle effect switcher',
      label: 'BG PARTICLES',
      stageHint: 'The Particle Stage layout controls the background particles. Switch to another layout to change them.',
      stageTitle: 'The Particle Stage layout controls the background particles',
      modes: [
        { id: 'magnetic', label: '01 Magnetic Drift' },
        { id: 'dot-matrix', label: '02 Swiss Dot Matrix' },
        { id: 'constellation', label: '03 Constellation' },
        { id: 'flow-field', label: '04 Flow Field' },
        { id: 'off', label: '00 Off' }
      ],
      extraModes: [
        { id: 'magnetic-vector', label: '05 Magnetic Compass' },
        { id: 'topographic', label: '06 Topographic Lines' },
        { id: 'silk-ribbons', label: '07 Silk Ribbons' },
        { id: 'ascii-grid', label: '08 Interactive ASCII' },
        { id: 'ripple-interference', label: '09 Ripple Interference' },
        { id: 'orbital-rings', label: '10 3D Orbital Rings' }
      ]
    },
    sectionLayoutSwitcher: {
      barAriaLabel: 'Experience and skills layout switcher',
      label: 'SECTION LAYOUT',
      earlyAccordionTitle: 'Earlier roles at a glance',
      earlyAccordionCountSuffix: ' earlier roles',
      earlyToggleExpand: 'Show earlier roles',
      earlyToggleCollapse: 'Hide earlier roles',
      scrollSpyHint: 'Scroll or hover over a role to highlight its skills; click a skill tag to filter roles',
      scrollSpyClearFilter: 'Show all roles',
      scrollSpyActiveFilterPrefix: 'Filtered by skill: ',
      scrollSpyEmptyMatch: 'No roles match this skill tag.',
      masterDetailListLabel: 'Companies (use ↑ ↓ arrow keys to switch)',
      layouts: [
        { id: 'sticky-follow', label: '01 Sticky Card' },
        { id: 'bento-balance', label: '02 Bento Pair' },
        { id: 'scroll-spy', label: '03 Scroll Spy' },
        { id: 'master-detail', label: '04 Master-Detail' },
        { id: 'timeline', label: '05 Vertical Timeline' }
      ]
    },
    themeToggle: {
      toDarkLabel: 'Switch to dark mode',
      toLightLabel: 'Switch to light mode',
      darkText: 'DARK',
      lightText: 'LIGHT'
    },
    navItems: [
      { id: 'highlights', label: 'Highlights' },
      { id: 'cases', label: 'Case Studies' },
      { id: 'experience', label: 'Experience' },
      { id: 'skills', label: 'Skills' },
      { id: 'education', label: 'Education' },
      { id: 'qa', label: 'Interview Q&A' }
    ],
    sections: {
      lookingForTag: 'FOCUS & TARGET',
      lookingForTitle: 'Current Focus / Roles I’m Looking For',
      coreSkillsLabel: 'CORE STACK',
      highlightsTag: '01 / HIGHLIGHTS',
      highlightsTitle: 'Key Results',
      roleFitTag: 'ROLE FIT MATCH',
      roleFitTitle: 'Why I Fit This Role',
      roleFitSubtitle: 'Senior / Lead Software Engineer · Large-scale B2B SaaS × High-traffic E-commerce',
      roleFitEvidenceLabel: '↓ What I’ve done',
      casesTag: '02 / CASE STUDIES',
      casesTitle: 'Case Studies',
      casesSubtitle: 'Problem ➔ Action ➔ Result',
      casePerspectiveSwitcher: {
        ariaLabel: 'Case study perspective switcher',
        label: 'PERSPECTIVE',
        options: [
          {
            id: 'ux',
            label: 'User & Spec View',
            hint: 'Viewing the user & spec perspective: where users would hit problems, spec edge cases, wait times, and safeguards.'
          },
          {
            id: 'business',
            label: 'Business View',
            hint: 'Viewing the business perspective: the engineering work explained as business value for PMs and managers — removed risk, faster multi-brand rollout, and contained operational losses.'
          }
        ]
      },
      caseLabels: {
        problem: 'Problem',
        action: 'Action · Key Decisions',
        result: 'Result · Verifiable Outcome',
        architecture: 'System Design Notes',
        expand: 'Show system design notes',
        collapse: 'Hide system design notes'
      },
      qaTag: '06 / PRE-INTERVIEW Q&A',
      qaTitle: 'Common Interview Deep Dives',
      qaSubtitle: 'My answers on trade-offs, cross-team communication, and my first 30 days',
      qaLabels: {
        interviewerPrefix: 'Interviewer asks',
        answerLabel: 'My answer',
        expand: 'Flip to answer',
        collapse: 'Flip to question',
        flipAll: 'Flip all',
        flipAllBack: 'Flip all back'
      },
      experienceTag: '03 / EXPERIENCE',
      experienceTitle: 'Work Experience',
      skillsTag: '04 / CAPABILITIES',
      skillsTitle: 'Skills in Practice',
      skillsFilterAriaLabel: 'Filter skills by company',
      skillsFilterAll: 'All companies',
      skillsAppliedPrefix: 'Used at: ',
      educationTag: '05 / CREDENTIALS',
      educationTitle: 'Education & Certifications',
      educationSubTitle: 'Education',
      certificationsSubTitle: 'Certifications & Languages'
    },
    actions: {
      copyEmail: 'Copy email',
      copiedEmail: 'Copied',
      copyFailed: 'Please copy manually'
    },
    footer: {
      note: 'Built with plain HTML5, CSS variables, and vanilla JS (zero build), with all content kept in one data file.',
      copyrightPrefix: '© 2026',
      shortcutsLabel: 'Keyboard shortcuts',
      shortcuts: [
        { key: 'D', label: 'Dark / light' },
        { key: 'V', label: 'User / business view' },
        { key: 'F', label: 'Flip all Q&A' },
        { key: 'P', label: 'Cycle background particles' }
      ]
    }
  },

  profile: {
    name: 'Chen-Lun Chen',
    preferredName: 'Dominique',
    headline: 'Backend & Platform Engineer · 7 years in production',
    location: 'Taipei, Taiwan',
    summary:
      'Backend engineer with 7 years of production experience building event-driven services in Go on AWS and Kubernetes (EKS). I build systems that keep working when parts fail: idempotent processing, automatic recovery, pre-launch load testing, and alerts that fire before users notice. I own services end to end, from spec to production incidents, and work closely with partner teams on cross-system integrations.',
    contacts: [
      {
        type: 'email',
        label: 'Email',
        value: 'dominiquechenlun@gmail.com',
        href: 'mailto:dominiquechenlun@gmail.com',
        external: false,
        copyable: true
      },
      {
        type: 'linkedin',
        label: 'LinkedIn',
        value: 'linkedin.com/in/chen-lun-chen',
        href: 'https://www.linkedin.com/in/chen-lun-chen',
        external: true,
        copyable: false
      }
    ]
  },

  lookingFor: {
    statusLabel: 'OPEN TO OPPORTUNITIES',
    targetRoles: [
      'Senior Backend Engineer',
      'Platform / Cloud Infrastructure Engineer',
      'Reliable event-driven systems development'
    ],
    focusAreas: [
      'Event-driven, multi-tenant architecture in Go / TypeScript',
      'Cloud infrastructure on AWS & Kubernetes (EKS)',
      'Pre-launch load testing and cross-system integration'
    ],
    locationPreference: 'Taipei, Taiwan · Happy to talk about backend architecture and cloud platform engineering roles'
  },

  highlights: [
    {
      id: 'HL-01',
      metric: '75×',
      baseline: '~5 min ➔ ~4 s',
      title: 'Faster third-party data sync',
      description:
        'Replaced slow full scans with incremental sync keyed on a DynamoDB updated_at field plus a promotion_id global secondary index (GSI), cutting data update delay dramatically.',
      company: 'Shopline'
    },
    {
      id: 'HL-02',
      metric: '211 RPS',
      baseline: '100 RPS at 100% · burst at 99.6%',
      title: 'Load-tested for a 100K-member launch',
      description:
        'Load-tested a Node.js Lambda + SQS + MongoDB member-binding service and traced the bottleneck to the MongoDB connection-pool limit rather than compute; after tuning, it passed high-traffic validation.',
      company: 'Shopline'
    },
    {
      id: 'HL-03',
      metric: '7 Brands',
      baseline: '~2,270 members · 82% coverage',
      title: 'Scaled to more brands without a rewrite',
      description:
        'Built a config-driven, multi-tenant membership automation system. Per-merchant queue ordering and token-bucket rate limiting let it support 7 international brands without re-architecting the core.',
      company: 'Shopline'
    }
  ],

  roleFit: [
    {
      id: 'FIT-01',
      painPoint: 'Finding the real bottleneck before a peak launch',
      evidence:
        'Load-tested a Node.js Lambda + SQS + MongoDB service for a 100K-member launch and confirmed the bottleneck was the MongoDB connection pool, not compute. After tuning it reached 100 RPS at 100% success and handled a 211 RPS burst at 99.6% success.'
    },
    {
      id: 'FIT-02',
      painPoint: 'Onboarding new tenants without rewriting core code',
      evidence:
        'As project owner of multi-brand membership automation, isolated tenants with config-driven rules, per-merchant MessageGroupId, and a 20 QPS token-bucket limit. Scaled to 7 international brands with no re-architecture, converting ~2,270 members with 82% automated test coverage.'
    },
    {
      id: 'FIT-03',
      painPoint: 'Staying consistent when messages repeat or fail halfway',
      evidence:
        'Led a Go-on-EKS referral reward system: 4 SQS consumers, MongoDB multi-document transactions, and a Valkey SETNX gate plus a unique index to stop duplicate payouts, with a recovery scanner for unfinished work. Before development, drove the order-splitting attribution spec to sign-off in PRD v1.4.'
    }
  ],

  caseStudies: [
    {
      id: 'CASE-01',
      company: 'Shopline',
      period: '2022 – Present',
      title: 'Referral reward system: closing an order-splitting spec gap and preventing duplicate payouts',
      tags: ['Go', 'Kubernetes (EKS)', 'AWS SQS', 'MongoDB Transactions', 'Valkey SETNX'],
      perspectives: {
        ux: {
          problem:
            'Before development started, there was no referral attribution rule for split orders. Shipped as specified, customers who split an order at checkout could see rewards go to the wrong referrer or never arrive. On top of that, with several distributed consumers, a failure halfway through could pay a reward twice or leave it stuck in progress.',
          action:
            'Before development, surfaced the undefined order-splitting attribution case, aligned the teams involved, and got the PRD signed off (final version v1.4). Built 4 SQS consumers on EKS with MongoDB multi-document transactions, guarded by two layers (a Valkey SETNX gate + a MongoDB unique index) that treat the database status, not the key TTL, as the source of truth. A recovery scanner automatically picks up work that was marked but never finished.',
          result:
            'Running stably in production. The split-order gap was closed at the spec stage, so end users get each referral reward exactly once — never twice, never missed.'
        },
        business: {
          problem:
            'If a referral campaign meets split orders, returns, or exchanges without attribution and duplicate-payout rules defined up front, launch turns it into a financial leak from over-issued rewards — or into complaints and manual reconciliation when rewards go missing.',
          action:
            'Put the hidden order-splitting gap on the table and settled it before development (PRD v1.4 sign-off), avoiding rework later. Two layers of safeguards plus automatic recovery lock out the operational risk of paying out twice during high-traffic campaigns, at the architecture level.',
          result:
            'Launched with zero rework. Automation replaced manual top-ups and reconciliation, protecting campaign budgets and lowering the risk of customer disputes.'
        }
      },
      architectureNotes: [
        '4 SQS consumers (Go on EKS) with MongoDB multi-document transactions to keep state consistent',
        'Two-layer duplicate guard: Valkey SETNX gate + MongoDB unique index, with database status as the single source of truth',
        'A scheduled recovery scanner reclaims and retries work that was marked but never completed'
      ]
    },
    {
      id: 'CASE-02',
      company: 'Shopline',
      period: '2022 – Present',
      title: 'Multi-brand membership automation: isolating tenant traffic and scaling without a rewrite',
      tags: ['AWS SQS FIFO', 'Redis Token Bucket', 'MongoDB', 'Idempotent Consumers'],
      perspectives: {
        ux: {
          problem:
            'When one merchant bulk-imported members, it instantly used up the downstream 20 QPS API quota and slowed member activation for every other merchant. Unhandled message redelivery and occasional failures could also leave a member’s displayed status out of sync with their real status.',
          action:
            'As project owner, designed a config-driven email-domain rule engine on SQS FIFO and MongoDB. Each merchant gets its own MessageGroupId to keep processing order, and a Redis token bucket holds calls under 20 QPS, so one merchant’s bulk import no longer makes everyone else wait.',
          result:
            'Rolled out to 7 international brands without hurting activation for existing merchants, converting ~2,270 members while keeping 82% automated test coverage.'
        },
        business: {
          problem:
            'Enterprise customers often expand across countries and brands. If every new brand needs custom code or its own pipeline, delivery slows down — and one big customer’s bulk import can drag down every merchant on the platform.',
          action:
            'Pulled business rules into a config-driven engine with proper tenant isolation: a new brand launches by changing configuration, not core logic. Rate limiting keeps other brands’ conversions running normally while any one customer runs a large import campaign.',
          result:
            'Grew from 1 brand to 7 international brands with no re-architecture, saving repeated development effort on each international rollout and converting ~2,270 members.'
        }
      },
      architectureNotes: [
        'Config-driven email-domain rule engine: new brands go live with no custom code changes',
        'Per-merchant MessageGroupId ordering plus Redis token-bucket rate limiting (kept under the 20 QPS cap)',
        'Idempotent consumers and a scheduled compensation job absorb duplicate deliveries and occasional failures'
      ]
    },
    {
      id: 'CASE-03',
      company: 'Shopline',
      period: '2022 – Present',
      title: '75× faster third-party data sync and a shift to proactive alerting',
      tags: ['DynamoDB GSI', 'Grafana', 'Loki', 'Prometheus', 'Slack Alerting'],
      perspectives: {
        ux: {
          problem:
            'Syncing third-party promotion data took about 5 minutes, leaving a visible lag between what the frontend and backend showed. The team also relied on Rollbar to passively log errors, so investigation usually started only after end users or partners noticed a problem and reported it.',
          action:
            'Replaced slow scans with incremental sync keyed on a DynamoDB updated_at field plus a promotion_id global secondary index (GSI). Moved monitoring from Rollbar to self-operated Grafana / Loki / Prometheus with real-time Slack alerts, so problems are caught before users are affected.',
          result:
            'Data sync time dropped from ~5 minutes to ~4 seconds (75× faster), and incident handling shifted from users hitting problems first to alerts catching them first.'
        },
        business: {
          problem:
            'A 5-minute sync delay meant promotion launches and updates could show out-of-date information. Worse, failures were discovered only when partners or customers wrote in — each one hurting the platform’s reputation and costing cross-team firefighting time.',
          action:
            'Incremental indexing cut sync delay 75×, keeping campaign status nearly real time. Self-operated monitoring with real-time Slack alerts lets engineers step in as soon as something looks wrong, instead of waiting for complaints.',
          result:
            'Sync time fell from ~5 min to ~4 s (75×), and operations moved from reactive firefighting to proactive alerting, making cross-system integrations more stable and strengthening partner trust.'
        }
      },
      architectureNotes: [
        'Incremental sync on DynamoDB updated_at with a promotion_id global secondary index (GSI)',
        'Self-operated Grafana / Loki / Prometheus with real-time Slack alerts replaced passive error tracking',
        'In the same period, led a phased migration from Ruby on EC2 to NestJS on Lambda, with clear rollback conditions for each phase'
      ]
    }
  ],

  experience: [
    {
      id: 'exp-shopline',
      company: 'Shopline',
      role: 'Software Engineer',
      period: 'Dec 2022 – Present',
      yearLabel: '2022 – Now',
      location: 'Taipei, Taiwan',
      summary:
        'Led event-driven platform services in Go on EKS, load testing and tuning for a 100K-member launch, a 75× faster incremental sync, and secure partner integrations.',
      tags: [
        'Go',
        'TypeScript / Node.js',
        'Kubernetes (EKS)',
        'AWS (SQS / Lambda / Transfer Family)',
        'AWS EC2',
        'Terraform',
        'Docker',
        'MongoDB',
        'DynamoDB (GSI)',
        'Redis / Valkey',
        'Idempotency',
        'Recovery / Compensation Jobs',
        'Per-tenant Ordering / Rate Limiting',
        'Phased Rollout / Rollback',
        'JMeter',
        'Postman / Newman',
        'Go test / Jest',
        'Bitbucket Pipelines',
        'Grafana / Loki / Prometheus',
        'Slack Alerting',
        'AES-GCM / RSA-PSS',
        'Linux / Nginx'
      ],
      groups: [
        {
          category: 'Platform Services (Go on EKS)',
          items: [
            'Referral reward system (in production): built 4 SQS consumers on EKS with MongoDB multi-document transactions; closed a race that could pay rewards twice with a Valkey SETNX gate plus a database unique index, and added a recovery scanner. Before development, found the order-splitting attribution gap and drove the PRD to sign-off (v1.4).',
            'Multi-brand membership automation (project owner): built a config-driven rule engine on SQS FIFO and MongoDB; per-merchant MessageGroupId and Redis token-bucket rate limiting kept calls under the 20 QPS cap. Scaled to 7 international brands with no re-architecture (~2,270 members converted, 82% test coverage).'
          ]
        },
        {
          category: 'Test Automation & Infrastructure',
          items: [
            '100K-member launch load test: load-tested a Node.js Lambda + SQS + MongoDB member-binding service (100 RPS at 100% success, 211 RPS burst at 99.6%), traced the limit to the MongoDB connection pool, and tuned pool size and Lambda concurrency.',
            'Release validation and standards: automated JMeter load tests and Postman/Newman smoke tests, and set a 75%+ team test coverage baseline (Go test, Jest); provisioned resources with Terraform and Bitbucket Pipelines, and built internal service templates.'
          ]
        },
        {
          category: 'Observability, Migration & Partner Security',
          items: [
            'Monitoring and performance: moved from Rollbar to self-operated Grafana / Loki / Prometheus + Slack alerts for proactive detection, and handle production incidents for owned services; led a phased Ruby-on-EC2 to NestJS-on-Lambda migration with rollback conditions per phase; cut a third-party sync from ~5 min to ~4 s (75×) using DynamoDB updated_at and a promotion_id GSI.',
            'Partner data exchange and encryption upgrade: built an SFTP exchange pipeline on AWS Transfer Family + S3 Events + Lambda + MongoDB with schema validation and per-file traceability; upgraded a partner integration from ECB to GCM and RSA signatures from PKCS#1 v1.5 to PSS, using dual-mode decryption and a phased rollout with feature-flag rollback.',
            'Technical design and internal tools: lead backend design and write implementation plans for team projects; built a Slack decision-audit bot on my own (uses Claude to check that decisions made in Slack actually reached the technical spec).'
          ]
        }
      ]
    },
    {
      id: 'exp-unitik',
      company: 'Unitik Technology',
      role: 'Software Engineer',
      period: 'Aug 2021 – Nov 2022',
      yearLabel: '2021 – 2022',
      location: 'Taipei, Taiwan',
      summary:
        'Built an IoT device monitoring platform and a single sign-on (SSO) server for a networking-hardware startup, with Docker and automated CI/CD pipelines.',
      tags: [
        'Python (Flask)',
        'TypeScript / Node.js',
        'MongoDB',
        'Redis / Valkey',
        'Docker',
        'GitHub Actions / GitLab CI / Jenkins',
        'API AuthN / AuthZ & SSO',
        'Linux / Nginx'
      ],
      groups: [
        {
          category: 'IoT Monitoring Platform & Auth Services',
          items: [
            'Built an IoT device monitoring platform (telemetry ingestion, device status tracking, anomaly alerts) and a single sign-on (SSO) server for a networking-hardware startup, using Python/Flask, Node.js/Express, MongoDB, and Redis.',
            'Built automated CI/CD pipelines (GitHub Actions, GitLab CI, Jenkins) and containerized all services with Docker / Docker Compose.'
          ]
        }
      ]
    },
    {
      id: 'exp-zyxel',
      company: 'Zyxel Networks',
      role: 'Software Engineer',
      period: 'Feb 2019 – May 2021',
      yearLabel: '2019 – 2021',
      location: 'Hsinchu, Taiwan',
      summary:
        'Built RESTful APIs and database schemas for Nebula, a cloud platform managing millions of network devices worldwide, and introduced Swagger/OpenAPI and Ansible-based provisioning.',
      tags: [
        'Python (Flask)',
        'AWS EC2',
        'Ansible',
        'Swagger / OpenAPI',
        'Linux / Nginx'
      ],
      groups: [
        {
          category: 'Cloud Network Management Platform (Nebula)',
          items: [
            'Built RESTful APIs (Python/Flask) and database schemas for Nebula, a commercial cloud network management platform on AWS managing millions of business network devices worldwide.',
            'Provisioned EC2 service nodes with Ansible, and introduced Swagger/OpenAPI to standardize API contracts for a cross-border engineering team sharing one codebase.'
          ]
        }
      ]
    }
  ],

  skills: [
    {
      category: 'Event-driven Systems & Reliability',
      companies: ['Shopline'],
      items: [
        'Idempotency',
        'Recovery / Compensation Jobs',
        'Per-tenant Ordering / Rate Limiting',
        'Phased Rollout / Rollback'
      ],
      evidence:
        'Eliminated a timing race that paid referral rewards twice, and isolated one merchant’s bulk-import traffic from everyone else in multi-brand membership automation.'
    },
    {
      category: 'Backend Languages & Databases',
      companies: ['Shopline', 'Unitik Technology', 'Zyxel Networks'],
      items: ['Go', 'TypeScript / Node.js', 'Python (Flask)', 'MongoDB', 'DynamoDB (GSI)', 'Redis / Valkey'],
      evidence:
        'Used for high-traffic backend services, connection-pool tuning for a 100K-member launch, a 75× faster incremental sync, and APIs managing millions of network devices worldwide.'
    },
    {
      category: 'AWS Cloud & Platform Infrastructure',
      companies: ['Shopline', 'Unitik Technology', 'Zyxel Networks'],
      items: [
        'Kubernetes (EKS)',
        'AWS (SQS / Lambda / Transfer Family)',
        'AWS EC2',
        'Terraform',
        'Docker',
        'Ansible',
        'Linux / Nginx'
      ],
      evidence:
        'Managed infrastructure as code with Terraform and Ansible, built standard templates for new internal services, and operate event-driven cloud architecture.'
    },
    {
      category: 'Test Automation & CI',
      companies: ['Shopline', 'Unitik Technology', 'Zyxel Networks'],
      items: [
        'JMeter',
        'Postman / Newman',
        'Go test / Jest',
        'Bitbucket Pipelines',
        'GitHub Actions / GitLab CI / Jenkins',
        'Swagger / OpenAPI'
      ],
      evidence:
        'Built pre-launch load testing and release validation pipelines, and standardized OpenAPI contracts for a cross-border team sharing one codebase.'
    },
    {
      category: 'Observability & Interface Security',
      companies: ['Shopline', 'Unitik Technology'],
      items: [
        'Grafana / Loki / Prometheus',
        'Slack Alerting',
        'AES-GCM / RSA-PSS',
        'API AuthN / AuthZ & SSO'
      ],
      evidence:
        'Replaced passive user reports with proactive monitoring and alerting, and used dual-mode decryption to roll out a partner encryption upgrade without disruption.'
    }
  ],

  educationAndCerts: {
    education: [
      {
        school: 'National Taiwan University',
        degree: 'M.S., Biochemical Science and Technology',
        period: 'Sep 2015 – Jan 2018',
        location: 'Taipei, Taiwan',
        note: 'Coursework in Data Structures and Algorithms at the NTU Department of Computer Science and Information Engineering.'
      },
      {
        school: 'Taipei Medical University',
        degree: 'B.S., Medical Laboratory Science and Biotechnology',
        period: 'Sep 2011 – Jun 2015',
        location: 'Taipei, Taiwan',
        note: ''
      }
    ],
    certifications: [
      { name: 'AWS Certified Solutions Architect – Associate', status: 'Certified' },
      { name: 'Certified Kubernetes Administrator (CKA)', status: 'In preparation' },
      { name: 'TOEIC 865 / 990', status: 'English' },
      { name: 'JLPT N2', status: 'Japanese' }
    ]
  },

  preInterviewQA: [
    {
      id: 'QA-01',
      topic: 'Architecture trade-offs',
      question:
        'In the referral reward system, wouldn’t a cache key with a TTL be the fastest way to block duplicate payouts? Why add a MongoDB unique index and a recovery scanner on top?',
      answer:
        'With only a cache TTL, if a payout is halfway done when the key expires, the service restarts, or the message is redelivered, the user either gets the reward twice or the record is stuck “in progress” and never paid. I chose to spend a bit more effort and keep the real state in the database (the DB status is the source of truth, not a TTL guess), then let a recovery scanner automatically pick up stuck work. It was a deliberate trade-off: one extra scheduled job to build, versus manual top-ups, reconciliation, and complaint handling after a campaign goes live.'
    },
    {
      id: 'QA-02',
      topic: 'Cross-team communication (a PM wants to skip checks to ship)',
      question:
        'If a PM is under deadline pressure for a campaign and wants to start building from the current docs, skipping edge-case clarification or pre-launch load testing, how would you handle it?',
      answer:
        'I wouldn’t block the PM with abstract “tech debt” arguments or a flat no. I make the concrete failure cases visible and put numbers on them. On the referral reward project, I listed which disputes support would get and what over-payout risk finance would face if split orders had no attribution rule — which helped the team settle PRD v1.4 quickly. Before the 100K-member launch, I used load-test data to show at what RPS the MongoDB connection pool would max out. Once it’s clear that an hour of checking now saves days of firefighting after launch, PMs usually end up backing the key checks themselves.'
    },
    {
      id: 'QA-03',
      topic: 'My first 30 days',
      question:
        'In your first 30 days on a new product and engineering team, what three things would you prioritize to get up to speed and build trust?',
      answer:
        'In week one, I’d read the team’s core flows, the post-mortems from recent production incidents, and the cross-team API and spec docs, to understand where the system’s weakest boundaries are today. In week two, I’d pick up a well-scoped maintenance task or a load-testing / monitoring improvement, and learn the deployment pipeline and review rhythm by shipping one stable release. In weeks three and four, I’d turn the communication or spec gaps I noticed into concrete proposals — like I did before with OpenAPI contract standards and the Slack decision-audit bot — and use reusable tools or processes to save the team communication overhead.'
    }
  ]
});

window.RESUME_LOCALES = Object.freeze({
  en: RESUME_DATA_EN,
  zh: RESUME_DATA_ZH
});
