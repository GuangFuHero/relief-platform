# 第三方內容與名稱

這份文件說明這個 repo 用到哪些第三方的套件、字型、圖示、圖片與服務，以及部署時要換掉的名稱與 Logo。

## 名稱與 Logo

「救災資訊平台」是通用的預設名稱，地圖釘是預設圖示。部署自己的版本時，請換成你自己的：

- 圖示：`Frontend/apps/admin/public/logo.svg`、`Frontend/apps/demo/public/logo.svg`、`Frontend/libs/modules/src/brand/brand-icon.tsx`、`Backend/app/messaging/assets/logo.png`（Email 通知用）
- 名稱：`Frontend/libs/modules/src/shell/site/event-name.ts`、`Frontend/libs/modules/src/point-share/`、`Backend/app/messaging/email.py`、`Backend/app/messaging/sms.py`（簡訊簽名要和簡訊業者核准的名稱相同），以及各頁的 `title`
- 分享圖卡的字型只含用到的字，改名稱後要重切，做法見 `Frontend/apps/demo/assets/share-card/README.md`

## 第三方內容

### 套件

前端與後端用到的每一個套件與版本，鎖在 `Frontend/pnpm-lock.yaml` 與 `Backend/uv.lock`。套件的授權聲明，多數在安裝後放在各套件自己的資料夾裡。

授權不是寬鬆型（MIT、BSD、Apache 這類）、要特別留意的：

| 元件 | 授權 | 說明 |
|---|---|---|
| `redis:7-alpine`（7.4 起） | RSALv2／SSPLv1，不是 OSI 認可的授權 | 以獨立服務執行，不跟本專案的程式一起散布 |
| `postgis/postgis` | PostGIS 是 GPL-2.0-or-later；PostgreSQL 是 PostgreSQL License | 以獨立服務執行 |
| `@img/sharp-libvips-*`（`next` 處理圖片時用到） | LGPL-3.0-or-later | 沒有修改；是獨立的函式庫檔案，執行時才載入，可以自行替換 |
| `certifi`（後端，驗證 HTTPS 憑證用的憑證清單） | MPL-2.0 | 沒有修改，照原樣使用 |
| `lightningcss`、`axe-core`（前端，只在開發和建置時用） | MPL-2.0 | 沒有修改，照原樣使用 |
| `caniuse-lite`（前端，判斷瀏覽器支援度的資料） | CC-BY-4.0 | 沒有修改，照原樣使用 |
| `shapely`（後端，處理地理圖形）的 Linux 安裝檔 | BSD-3-Clause；內含 GEOS 函式庫，LGPL-2.1 | 沒有修改；GEOS 是獨立的函式庫檔案，執行時才載入，可以自行替換 |
| `numpy`（後端）的 Linux 安裝檔 | BSD-3-Clause 等；內含 OpenBLAS，其中靜態連結 libgfortran（GPL-3.0-or-later WITH GCC-exception-3.1） | 沒有修改；libgfortran 是編譯器的執行階段函式庫，適用 GCC 例外條款 |

### 字型

| 字型 | 授權 | 在哪裡 |
|---|---|---|
| Noto Sans TC | SIL Open Font License 1.1 | 前台與管理平台用 `next/font` 在建置時從 Google Fonts 下載，跟網站一起提供（`Frontend/libs/modules/src/document-layout.tsx`）。分享圖卡另有兩個子集字型檔在 `Frontend/apps/demo/assets/share-card/`，授權全文 `OFL.txt` 放在同一個資料夾 |
| Nunito | SIL Open Font License 1.1 | 同上，`next/font` |
| Inter | SIL Open Font License 1.1 | 同上，`next/font` |

### 圖示

| 圖示 | 授權 | 說明 |
|---|---|---|
| Lucide（`lucide-react`） | ISC | 前台與管理平台的介面圖示 |
| Google、LINE、Facebook、X 的標誌（`Frontend/libs/ui/src/components/Icon/`） | 各公司的商標，不在本 repo 的授權範圍內 | 只用在登入按鈕和分享按鈕，要照各品牌的使用規範 |
| 搜尋、頭像標記（同一個資料夾的 `search.svg`、`user-avatar-mark.svg`） | — | 本專案自己畫的 |

### 圖片

| 圖片 | 授權 | 說明 |
|---|---|---|
| 登入頁的地球圖 `Frontend/libs/modules/src/auth/login/assets/login-hero.png` | AI 產生 | 用 Google 的生成式 AI 產生，不是照片；可以換成自己的圖 |

### 地圖與地址服務

底圖與門牌查詢都即時向外部服務取得，各有使用條款，見 [`MAP_TERMS.md`](MAP_TERMS.md)。

## 把建置好的映像檔交給別人時

容器映像檔裡裝了上面的第三方套件。把映像檔提供給其他單位時，要一起附上這些套件的授權聲明。

## 有問題

有問題，請在 GitHub 開 issue。資安問題請不要開公開的 issue。
