# AGENTS.md — 個人互動式履歷與作品集網站治理規範

本文件為本專案之最高指導準則，採用 **「輕量三層式雙軌 SSOT（單一事實來源）× 便當盒組裝架構」**，規範所有後續內容生成、視覺設計、程式組裝與驗收檢查。

---

## 架構總覽：三層式雙軌 SSOT × 便當盒組裝

```text
[ 第 1 層：頂層憲法 ＆ 動工前檢核 (Constitution & Pre-flight Check) ]
   ├── Zero-Build 免安裝邊界（純原生 Web 技術，零依賴、零編譯）
   └── 寫入前必過雙檢核（敏感個資遮蔽 ＋ 道地臺灣職場白話文）
          │
          ├───────────────────────────┬───────────────────────────┐
          ▼                           ▼                           │
[ 第 2 層 A軌：CONTENT SSOT ]   [ 第 2 層 B軌：DESIGN & UI SSOT ]  │
  resume-data.js                  style.css                       │
  • 所有履歷/案例/QA 結構化資料      • CSS Variables Design Tokens   │
  • 臺灣職場白話文 / 無百分比條      • Swiss Grid / 微倒角 / 緩動曲線 │
  • Problem ➔ Action ➔ Result     • 深淺色主題 / 負面視覺禁令       │
          │                           │                           │
          └─────────────┬─────────────┘                           │
                        ▼                                         │
[ 第 3 層：底層組裝「便當盒」＆ 輕量守門防線 ] ◄─────────────────────┘
  index.html（語意化骨架） ＋ app.js（純粹組裝渲染器）
  • 職責嚴格分離：換資料不動版面、換皮膚不動邏輯（改 A 不壞 B）
  • 資安與無障礙守門：防 XSS、noopener noreferrer、prefers-reduced-motion
```

---

## 1. 頂層憲法 ＆ 動工前檢核（Constitution & Pre-flight Check）

### 1.1 Zero-Build 免安裝邊界
- **唯一允許技術棧**：僅限使用原生 HTML5 (`index.html`)、CSS Variables (`style.css`) 與 Vanilla JavaScript (`resume-data.js`、`app.js`)。
- **嚴格禁止**：
  - 禁止引入任何需要 `npm install`、`node_modules` 或建置編譯步驟的框架與工具（例如 React、Vue、Next.js、Vite、Webpack、Tailwind CLI、Sass 等）。
  - 禁止建立 `package.json` 或要求使用者啟動開發伺服器才能瀏覽；網站必須支援直接以瀏覽器開啟 `index.html` 或任意靜態檔案伺服器即開即用。

### 1.2 動工前檢核（Pre-flight Check）
任何履歷文字、經歷或作品集內容寫入專案檔案前，Agent 必須先執行並通過以下兩項檢查：
1. **敏感個資與機密遮蔽檢核**：確認已移除或去識別化所有私人手機號碼、詳細住家地址、身分證字號、生日及未公開的客戶商業機密／NDA 數據。
2. **道地臺灣職場白話文檢核**：確認全數用語符合臺灣產品、設計與工程實務慣例，無生硬翻譯腔、中國網路黑話或空洞套話。

---

## 2. CONTENT SSOT（`resume-data.js` 內容資料單一來源）

### 2.1 單一事實來源原則
- 所有個人簡介、聯絡方式、學經歷、量化亮點、代表作案例、技能實戰證明與互動問答（FAQ），**必須**統一以結構化物件形式存放於 `resume-data.js`。
- **嚴禁**將履歷文案、職稱、數據或作品集描述硬寫死（Hardcode）散落在 `index.html` 或 `app.js` 中。`index.html` 僅保留語意化容器骨架與必要的 `<title>` / `<meta>` 基礎資訊（且動態標題與內容應由 `resume-data.js` 驅動或同步）。
- `index.html` 內的靜態 `<title>`、`description`、`og:title`、`og:description` 為英文預設值，供不執行 JS 的連結預覽讀取；修改 `RESUME_DATA_EN.meta` 時**必須同步更新**這幾個標籤。

### 2.2 道地臺灣職場白話文規範
一律使用臺灣產品經理、UX 設計師與軟體工程師的日常實務詞彙，嚴禁使用空洞黑話與非臺灣慣用語：

| 禁用的黑話／非在地詞彙 | 應替換的道地臺灣職場白話文 |
| :--- | :--- |
| 代碼 | 程式碼 |
| 高併發 | 高流量、大量同時請求 |
| 落庫 | 寫入資料庫、儲存資料 |
| 發版 | 部署上線、發布新版 |
| 排查 | 問題追查、除錯、查修 |
| 復盤 | 事後檢討、回顧檢討 |
| 全鏈路 | 整個流程、整個網站、端到端流程 |
| 賦能 | 協助、支援、提升團隊能力 |
| 抓手 | 切入點、關鍵做法、核心指標 |
| 閉環 | 完整流程、前後呼應、形成循環 |

### 2.2.1 雙語內容規範（英文預設 ＋ 繁體中文）
- `resume-data.js` 同時存放 `RESUME_DATA_EN` 與 `RESUME_DATA_ZH`，統一掛載於 `window.RESUME_LOCALES = { en, zh }`；`app.js` 依「網址參數 `?lang=en|zh` → localStorage（`resume-language-preference`）→ 預設」的順序擇一渲染，**未指定時預設英文**。切換鈕以帶 `?lang=` 的網址重新載入（部分瀏覽器直接開啟本機檔案時會停用 localStorage，不可只依賴它）。
- 兩個語系的欄位結構必須完全一致；新增或修改任何履歷內容時，**中英文必須同步更新**，不可只改單一語系。
- 同一語系內 `experience[].tags` 與 `skills[].items` 以字串比對連動篩選，兩邊字串必須一字不差。
- 中文內容遵守 2.2 臺灣職場白話文規範；英文內容使用自然、精簡的工程職場英文（主動語態、動詞開頭、保留量化數字），避免逐字直譯的中式英文與空洞形容詞，用詞與英文版正式履歷保持一致。

### 2.3 拒絕無效指標
- **嚴禁**使用沒有客觀評估標準的技能百分比進度條或雷達圖（例如 `Figma 90%`、`HTML/CSS 85%`、`使用者研究 95%`）。
- **替代呈現方式**：改以「實際解決過的真實問題」、「使用的工具與方法論」或「實際應用該能力的專案／合作企業」來證明專業深度。

### 2.4 代表作結構化因果拆解
每一個代表作案例（Case Study）物件必須明確拆解為三個欄位，禁止只貼美圖或流水帳：
1. **`problem`（真實痛點）**：使用者或商業上實際遇到的阻礙、背景限制與待解問題。
2. **`action`（關鍵決策與做法）**：採取的技術與架構做法、取捨邏輯，或跨團隊協作決策。
3. **`result`（可驗證的量化成果）**：上線後的具體指標變化、效率提升或可驗證的商業／體驗成效。

---

## 3. DESIGN & UI SSOT（`style.css` 視覺樣式單一來源）

### 3.1 負面表列禁令
- **嚴禁**紫藍霓虹發光漸層（Neon Purple-Blue Glow Gradients）與賽博龐克光暈特效。
- **嚴禁**厚重毛玻璃大陰影（Heavy Glassmorphism + 多層擴散大陰影）。
- **嚴禁**濫用無意義裝飾性 Emoji（特別是火箭 🚀、火苗 🔥、閃亮 ✨、擊掌 🙌 等）。介面圖示應使用簡潔線條 SVG 或純文字／等寬符號。

### 3.2 正面寫死 Design Tokens
所有顏色、邊框、圓角、字體與動態參數必須定義於 `style.css` 的 `:root`（及深色主題對應選擇器）CSS Variables 中，確保視覺一致且可一鍵切換：

- **網格與邊框（Swiss Grid）**：
  - 使用 `1px solid var(--border)` 作為區塊分隔與卡片框線，保持結構清晰、留白克制。
- **微倒角規範**：
  - 卡片容器圓角固定為 `6px`（例如 `--radius-card: 6px;`）。
  - 按鈕與標籤元件圓角固定為 `4px`（例如 `--radius-control: 4px;`）。
- **字體層級與等寬數據標籤**：
  - 數據指標、時間軸年份、案例編號與技術標籤一律使用等寬字體（Monospace Font Stack，例如 `--font-mono`），強化可掃讀性與專業秩序感。
- **深淺色主題切換**：
  - 透過 CSS Variables 完整支援淺色（Light）與深色（Dark）兩套配色（如 `data-theme="dark"` / `data-theme="light"` 搭配系統偏好 `prefers-color-scheme` 初始化），所有元件嚴禁寫死色碼。
- **動態緩動曲線**：
  - 所有轉場與展開收合動畫統一採用 `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1);`，保持俐落、不拖泥帶水的動態質感。

---

## 4. 底層組裝成「便當盒」＆ 輕量守門防線（Architectural Quality & Gatekeepers）

### 4.1 架構品質：便當盒模組邊界（確保改 A 不壞 B）
嚴格遵守單向依賴與職責分離，防止義大利麵程式碼：

| 檔案 | 單一職責（便當盒分格） | 嚴格邊界 |
| :--- | :--- | :--- |
| `resume-data.js` | **純資料層** | 只定義並匯出／掛載結構化資料，禁止包含任何 DOM 操作、HTML 標籤字串或樣式邏輯。 |
| `style.css` | **視覺基因層** | 掌握所有 Design Tokens、排版網格、深淺色主題與無障礙樣式；更換整套視覺皮膚時無須修改 `app.js` 或 `resume-data.js`。 |
| `index.html` | **語意骨架層** | 僅定義 `<header>`、`<main>`、`<section>`、`<footer>` 等語意化掛載點（Mount Points），不塞入業務文案與行內樣式（Inline Styles）。 |
| `app.js` | **組裝渲染層** | 讀取 `resume-data.js` 的資料並安全渲染至 `index.html` 骨架，處理互動狀態（如深淺色切換、案例展開、篩選或問答）；不寫死任何履歷文案。 |

### 4.2 輕量資安守門員
1. **隱私與機密過濾**：
   - 聯絡方式僅保留公開管道（公開 Email、LinkedIn、GitHub 或公開作品集連結）。
   - 自動移除或遮蔽私人手機號碼、完整住家地址、身分證字號、以及未經授權公開的客戶名稱或機密營收數字。
2. **外部連結安全**：
   - 所有連往外部網站（如 LinkedIn、GitHub、外部作品連結）的 `<a>` 標籤，一律強制加上 `target="_blank"` 與 `rel="noopener noreferrer"`，防範 Tabnabbing 風險。
3. **動態渲染防範 XSS**：
   - `app.js` 在組裝 DOM 時，優先使用 `document.createElement` 搭配 `textContent` 寫入文字內容。
   - 若有組裝富結構節點需求，禁止直接將未經消毒或來源不明的字串塞入 `innerHTML`；所有 URL 屬性（`href`、`src`）渲染前須驗證為合法的 `http:`、`https:` 或 `mailto:` 協定（阻擋 `javascript:` 注入）。

### 4.3 無障礙（Accessibility）守門員
- **減少動態效果支援**：`style.css` 必須包含 `@media (prefers-reduced-motion: reduce)` 規則，當使用者系統開啟「減少動態效果」時，自動將轉場時間（`transition-duration`）與動畫（`animation-duration`）降至最低或關閉平滑捲動。
- **語意與鍵盤可及性**：互動元件優先使用原生 `<button>` 與 `<a>`、提供清楚的 `:focus-visible` 焦點外框、確保深淺色模式下的文字對比度符合可讀性標準，並為功能圖示按鈕加上 `aria-label`。

---

## 5. 每次產出與修改後的驗收清單（Agent Self-Check）

在宣告任何網站生成或修改任務完成前，必須逐項確認：
- [ ] **Zero-Build**：資料夾內無 `package.json` 或需編譯套件，僅由 `index.html`、`style.css`、`resume-data.js`、`app.js` 組成且可直接開啟運作。
- [ ] **SSOT 分離**：所有履歷文字與數據皆位於 `resume-data.js`，HTML 與 JS 無寫死文案。
- [ ] **雙語同步**：`RESUME_DATA_EN` 與 `RESUME_DATA_ZH` 欄位結構一致、內容同步；預設顯示英文，語言切換鈕可正常切換並保留其他偏好。
- [ ] **用語檢核**：全文無禁用黑話（代碼、高併發、落庫、發版、排查、復盤、全鏈路、賦能、抓手、閉環），無技能百分比進度條。
- [ ] **因果結構**：每個代表作皆具備 `Problem` ➔ `Action` ➔ `Result`。
- [ ] **視覺規範**：無紫藍霓虹、無厚重毛玻璃、無無意義 Emoji；具備 `1px solid var(--border)`、`6px / 4px` 圓角、Monospace 標籤、深淺色切換與 `cubic-bezier(0.22, 1, 0.36, 1)`。
- [ ] **資安與無障礙**：無敏感個資、外連有 `rel="noopener noreferrer"`、無不安全 `innerHTML` XSS 風險、支援 `prefers-reduced-motion`。
