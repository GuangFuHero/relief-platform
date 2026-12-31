# 已知問題 / 技術債清單

> 範圍以 `apps/demo` 與 `libs/modules/src` 的 runtime code 為主。

## 使用方式

- 開發前先掃過一遍，避免重複引入相同問題。
- 修復後請直接從本文件移除對應項目。

## 1. 死碼 / 未使用的 exports

### 1.1 `LoginAudienceSwitch` 與 `audience` query 參數仍是孤兒程式碼

- 位置：`libs/modules/src/auth/login/components/login-audience-switch/index.tsx`
- 現況：元件存在，但在 `login-form/index.tsx` 仍被註解掉，且未成為實際登入流程一部分。

### 1.2 `AuthFooterLinks` 仍未接回登入頁

- 位置：`libs/modules/src/auth/login/components/auth-footer-links/index.tsx`
- 現況：元件有 export，但 `apps/demo/src/app/(auth)/login/page.tsx` 仍把 `FOOTER_LINKS` 與 `<AuthFooterLinks />` 整段註解。

### 1.3 `AuthBrandHeader` 的 `subtitle` 仍是死資料

- 位置：`libs/modules/src/auth/login/components/auth-brand-header/index.tsx`
- 現況：`brandHeaderText.subtitle` 還在，但對應 JSX 仍被註解。
