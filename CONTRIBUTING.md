# 貢獻指南

謝謝你願意幫忙救災資訊平台。這份文件說明怎麼回報問題、怎麼送 PR、PR 怎麼審查。

參與這個專案的每一個人，都要遵守[行為準則](CODE_OF_CONDUCT.md)。

## 目錄

1. [用到別人的程式碼時](#用到別人的程式碼時)
2. [回報問題](#回報問題)
3. [開始之前要讀的](#開始之前要讀的)
4. [分支與 PR 流程](#分支與-pr-流程)
5. [審查與合併](#審查與合併)
6. [用 AI 工具寫的程式](#用-ai-工具寫的程式)

---

## 用到別人的程式碼時

從別的專案複製程式碼進來時，保留原本的著作權與授權標示，並在 PR 說明寫出來源和授權。

## 回報問題

- **一般的錯誤或功能建議**：在這個 repo 開 issue。寫清楚：做了什麼、預期看到什麼、實際看到什麼、用哪個環境和瀏覽器，能附截圖更好。
- **資安問題**：**不要**開公開的 issue，照 [`SECURITY.md`](SECURITY.md) 私下通報。
- 不要在 issue、PR 或截圖裡放真實的個人資料（姓名、電話、地址、帳號）。測試請用假資料。

## 開始之前要讀的

| 你要改的 | 先讀 |
|---|---|
| 任何程式 | [`README.md`](README.md) 的「5 分鐘跑起完整系統」 |
| 前端（`Frontend/`） | [`Frontend/README.md`](Frontend/README.md)、[`Frontend/docs/design-system.md`](Frontend/docs/design-system.md)（動 UI 前一定要讀） |
| 後端（`Backend/`） | [`Backend/README.md`](Backend/README.md) |
| 部署 | [`DEPLOY.md`](DEPLOY.md) |

## 分支與 PR 流程

1. **從最新的 `main` 開分支**。分支名稱用類型開頭：`feat/`、`fix/`、`docs/`、`chore/`、`test/`、`refactor/`，例如 `fix/dedup-queue-gone-sides`。
   - 要進正在準備的版本的修正（例如 `release/v0.1.0`），PR 的 base 選那條 release 分支，合併後再帶回 `main`。不確定的話先問維護者。
2. **一個 PR 做一件事**。不相關的修改分開送，審查比較快，出問題也好退回。
3. **Commit 訊息**用 [Conventional Commits](https://www.conventionalcommits.org/zh-hant/v1.0.0/) 的格式：`類型(範圍): 做了什麼`，例如 `fix(frontend): upgrade packages with known security advisories`。
4. **送出前，在自己的電腦上確認**：
   - 前端：`pnpm --dir Frontend typecheck`、`pnpm --dir Frontend lint`、`pnpm --dir Frontend test`，以及有改到的 app 能 build（`pnpm --dir Frontend build:demo`、`build:admin`）。
   - 後端：`uv --directory Backend run ruff check .` 和 `uv --directory Backend run ruff format --check .`（ruff 的版本鎖在 `Backend/uv.lock`，跟 CI 一樣）。`pytest` 要先開 Docker 的 `db` 和 `redis`，並設定 `PYTHONPATH=. ENV=testing`，跑法見 [`Backend/README.md`](Backend/README.md) 的測試一節。
   - 改了 SQLAlchemy model：一定要附 Alembic migration，而且 `alembic heads` 只能有一個。
   - 改了 REST API 或 GraphQL schema：跑 `pnpm --dir Frontend schemas:generate`，把產生的型別一起 commit，CI 會檢查。
5. **PR 說明寫三件事**：
   - **改了什麼、為什麼**：連到對應的 issue。
   - **怎麼驗證的**：跑了哪些測試、手動測了哪些畫面或 API。
   - **影響**：資料庫 migration、設定或環境變數、權限、對外 API 有沒有變。
6. 有畫面改動的，附前後對照的截圖（手機和桌機）。

## 審查與合併

- `main` 有分支保護：**至少要 1 位維護者 approve**，必過的 CI 檢查（`alembic-heads`）也要通過，才能合併。不能直接 push 到 `main`。
- PR 上看得到的 CI 檢查：
  - `checks`：重新產生前端型別合約，檢查跟 commit 的一致，再跑型別檢查、lint 和測試。
  - `pytest`：後端測試。
  - `ruff`：後端格式和 lint。
  - `alembic-heads`：migration 只能有一個 head。
- 審查的人看：行為對不對、有沒有測試、權限和個資有沒有處理好、文件有沒有跟著改。有不同意見就在 PR 討論，討論的結果寫進 PR，不要只留在聊天群組。
- 審查意見都處理好、CI 都過了以後，由作者或維護者把 PR 加進 merge queue。merge queue 會在最新的 `main` 上再跑一次 CI，通過後用 **merge commit** 合併。
- 合併以後刪掉分支。

## 用 AI 工具寫的程式

可以用 AI 工具（例如 Claude Code）協助寫程式和文件。不過：

- **送 PR 的人要為內容負責**：自己讀過、跑過測試，能回答審查的問題。
- 審查標準跟人寫的程式一樣，不會因為是 AI 寫的就放寬。
- 不要把不能公開的資料（密碼、金鑰、真實個資、未公開的資安報告）貼進 AI 工具。
