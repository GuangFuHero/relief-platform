# RBAC 權限系統設計
**目的**: 描述 capability-based RBAC v1 —— 能力鍵目錄、預設角色、以及 scope 授權模型
**權威來源**:
- `app/core/permissions.py`（`Perm` 能力鍵，單一事實來源）
- `scripts/seed_rbac.py`（預設角色與 scope grant）



---

## 1. 設計理念

### 核心原則
1. **能力優先、與 DB 表解耦**：權限是 capability key（`ticket.view`、`work_zone.assign`），不是 `resource+action`，也不綁特定資料表。唯一事實來源 = `app/core/permissions.py:Perm`；seed 與每一次 RBAC 檢查都用這些常數，禁用裸字串。
2. **兩軸模型**：授權 = **功能角色**（做什麼）×**組織 team**（在哪個區域）。一個帳號可以有多個身分（平台角色，或某一隊的團隊角色），授權只看目前使用的那一個。組織身分（gov/ngo）由 `team.type` 表達，**不進角色名、不進 scope**。
3. **固定 scope、非通用 ABAC**：資料邊界用固定 enum `none/own/team/zone/all`，不做 free-JSON condition 引擎。地理管轄靠 `zone`（point-in-polygon），不靠在資源上存 owning-org。
4. **相加、無 deny**：多來源 grant 取**聯集**、同一 capability 取**最寬** scope（`all > zone > team > own > none`）。收權靠移除角色/grant，**沒有 deny override**。
5. **預設 deny + 公開白名單**：未明列一律 deny；`PUBLIC_PERMS` 內的鍵對**所有**呼叫端（含已登入者）一律 `Scope.ALL`，不看 role grant——否則登入後讀到的會比匿名還少；`ticket.view_pii` 永不公開。

### 系統架構
```
        role_permission_assign(scope)          user_permission_assign(scope)
角色 roles ───────────────────────┐            ┌────────────── 直接授權(per-user override)
(kind=platform|team)              ▼            ▼
              能力鍵 permissions ( capability keys )  ← 相加 / 最寬勝 (union, widest-wins)
                       ▲
        user_role_assign │
使用者 users ────────────┘   團隊角色綁在一個 team 上
                              │
組織 teams (type=gov|ngo) ── team_zone_assign ── work_zones ( 地理管轄, ST_Contains )
```

（資料表結構見 `docs/er-diagram.md` 的「RBAC v1」段。）

---

## 2. 能力鍵目錄（`app/core/permissions.py:Perm`）

命名規則：`<capability>.<action>`。★ = 屬 `PUBLIC_PERMS`，任何人唯讀可用、不需 grant。

| 模組 | 能力鍵 |
| :--- | :--- |
| **Ticket（求助單）** | `ticket.view` ★、`ticket.view_pii`、`ticket.add`、`ticket.edit`、`ticket.delete`、`ticket.assign`、`ticket.review`、`ticket.export` |
| **Station（資源站點）** | `station.view` ★、`station.view_pii`、`station.add`、`station.contribute`、`station.edit`、`station.delete`、`station.review`、`station.revoke` |
| **Map（地圖圖層，公開讀取）** | `map.view` ★（畫區域用 `work_zone.*`） |
| **Announcement（緊急公告）** | `announcement.view` ★、`announcement.view_admin`、`announcement.publish`、`announcement.edit`、`announcement.delete` |
| **Duplicate（重複審核）** | `ai_duplicate.view`、`ai_duplicate.review` |
| **User（使用者管理）** | `user.view`、`user.add`、`user.edit`、`user.delete` |
| **Team（團隊管理）** | `team.view`、`team.edit`、`team.member.manage` |
| **Work Zone（責任區）** | `work_zone.view`、`work_zone.add`、`work_zone.edit`、`work_zone.assign`、`work_zone.delete` |
| **Dynamic Field（動態欄位設定）** | `dynamic_field.view`、`dynamic_field.add`、`dynamic_field.edit`、`dynamic_field.delete` |
| **Pre-Departure（出勤前須知／行前通知）** | `pre_departure.view` ★、`pre_departure.publish`、`pre_departure.edit`、`pre_departure.delete` |
| **Audit（稽核日誌）** | `audit.view` |
| **RBAC 自管（僅 Super Admin）** | `rbac.assign`、`rbac.edit` |

> `PII` 與檢視分離：`ticket.view`（看得到單）≠ `ticket.view_pii`（看得到聯絡資訊）。
> Dashboard 是衍生視圖，可見性繼承自來源模組，**刻意沒有自己的 permission key**。
> 部分鍵（`ticket.export`、`ai_duplicate.*`）已註冊進 catalog，但**目前 seed 尚未授予任何角色**——先讓 key 存在，待對應功能落地再 wire（見 `seed_rbac.py` 開頭）。
> `pre_departure.*` 原本也在此列，功能落地後（briefing templates + briefings）已接上 enforcement 並授予 `super_admin`；
> 同時補上原本沒有的 `pre_departure.delete`，與 `announcement.*` 的四鍵形狀對齊。
> `pre_departure.view` 列入 `PUBLIC_PERMS`：志工要先讀得到行前通知才能決定是否出勤，與 `announcement.view` 同理。
> 但**只有 briefings 是公開的**：template 是編輯者挑選用的作業面，讀取要 `pre_departure.publish`。

---

## 3. Scope 授權模型

### 3.1 scope 語意
| scope | 判定式 |
| :--- | :--- |
| `none` | `false()`（防禦性；checkpoint 1 應已先擋掉） |
| `own` | `resource.created_by == actor.uuid` |
| `team` | `resource.<team 邊界欄位> == actor.team_uuid`（**只用於團隊成員管理**，不套在 geo 資源） |
| `zone` | `ST_Contains(actor 所屬 team 被指派的 WorkZone, resource.geometry)` |
| `all` | 全域 |

最寬勝：`all > zone > team > own > none`（`app/core/rbac_scopes.py:WIDTH`）。
> 組織身分（gov／ngo）由團隊的 `team.type` 表達，不進 scope。

### 3.2 兩檢查點
- **檢查點 1**：有沒有這個 capability（便宜、load 前就能判，可當 dependency）。缺 → **403**。
- **檢查點 2**：這一筆資源在不在我的 scope 內（**必先 load 才有 `created_by`/`geometry`**）。`own` 不符 → **403**；`team`/`zone` 不符 → **404**（不洩漏跨邊界資源存在）。
- 共用實作：`app/services/authz.py:require_scope`（GraphQL / REST / 未來 entrypoint 共用同一流程）。

### 3.3 PII 遮罩
`ticket.view_pii` 不在 scope 內時，聯絡欄位回傳遮罩值（看起來像「沒填」），guest 一律遮罩，登入者都是 all。任務單的聯絡資料還要再過一關：只有建單者、管得到這張單的協調人員，以及承接了其中一筆需求的志工，才看得到完整內容，其他登入者看到的仍是遮罩值。

`stations` 也有自己的 `contact_name`/`contact_email`/`contact_phone`（**獨立欄位，與 `tickets` 的同名欄位無關**），由 `station.view_pii` 以完全相同的機制與逐角色 scope 遮罩——`app/graphql/geo/types.py:StationType` 的三個 field resolver 與 `TicketType` 對齊，共用 `app/graphql/masking.py`。判定表同上。站點的內部備註 `comment` 也由 `station.view_pii` 把關，但 scope 外回 `null`、不遮罩。

> 稽核紀錄（`audit_logs`）保存的是完整值，讀取限有 `audit.view` 權限的角色。部署單位要依自己的個資規定訂保存期限。

---

## 4. 預設角色（`scripts/seed_rbac.py`）

> 一帳號 = 一 `platform` 角色 + 最多一 `team` 角色，effective = 兩者 grant 的聯集。
>
> **下表列的是各角色自己的 grant，不是有效權限。** 指派 team 角色只替換同 kind 的舊角色，所以 team 角色持有者仍保有預設 platform 角色 `user` 的所有 grant。實例：team `admin` 自己沒有 `station.contribute`，但聯集 `user` 的 `all` 之後有效 scope 就是 `all`——不要把下表的空白讀成 403。

### 4.1 Platform 角色（每帳號一個）

| 角色 | 定位 | scope grant 重點 |
| :--- | :--- | :--- |
| **`user`** | 一般民眾（每個註冊帳號的預設） | `map.view`/`station.view`/`ticket.view`=all；`station.add`/`ticket.add`=all；**`station.contribute`=all**（群眾貢獻刻意開放，設計規則 [5]）；`station.edit`/`station.delete`/`ticket.edit`/`ticket.delete`/`ticket.assign`=own；`ticket.view_pii`/**`station.view_pii`**=own |
| **`data_auditor`** | 監督查核（看全部含 PII；唯一的寫入是審核與撤銷站點修改建議） | `map.view`/`station.view`/`ticket.view`=all；`ticket.view_pii`/**`station.view_pii`**=all；`user.view`=all；`audit.view`=all；**`station.review`/`station.revoke`**=all |
| **`super_admin`** | 平台最高權限（1–2 人） | 上述所有模組 + user/team/work_zone/rbac/audit/announcement 全部 = all（**唯一持有 `rbac.assign`/`rbac.edit`、`team.edit`**） |

### 4.2 Team 角色（綁在 `user_role_assign`；組織 = 該 team 的 `type`）

| 角色 | 定位 | scope grant 重點 |
| :--- | :--- | :--- |
| **`admin`** | 團隊協調員 | 操作類（station/ticket 的 edit/delete/review/assign）=**zone**；`ticket.view_pii`/**`station.view_pii`**=zone；`team.view`/`team.member.manage`=team；`work_zone.view/add/edit/assign/delete`=all；view/add=all |
| **`member`** | 團隊現場人員 | station/ticket 的 edit=**zone**；delete/assign 維持 own；`ticket.view_pii`/**`station.view_pii`**=zone；`team.view`=team；**無**團隊管理、**無**畫 zone |

> 「政府協調員」= `admin` 角色 + `gov` 型 team；「NGO 協調員」= `admin` 角色 + `ngo` 型 team。組織差異只在 team.type，不在角色。

---

## 5. 執行與管理

- **enforcement**：寫入動作走 thin use-case（`app/services/<domain>.py`），一接縫掛「檢查點1 → load → 檢查點2 → repo」；讀取 query 在 resolver 補 checkpoint1 + list `scope_filter` / detail `in_scope`。
- **audit**：所有 mutation 走 DB trigger 寫 `audit_logs`，新 RBAC 表已納入 `AUDITED_TABLES`。
- **seed vs runtime**：本文件描述 **seed 決定的預設角色/grant**（`scripts/seed_rbac.py`）。**runtime 動態管理**（讀矩陣、寫矩陣、角色 CRUD、per-user 直接授權）由 `/admin/rbac` 提供的 admin API 承接；`rbac.*` 能力維持 **super_admin 專屬**。
