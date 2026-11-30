# EXO PLANET 巡演账本

演唱会开销统计与管理工具。本地优先：数据先存浏览器，登录后可经 Supabase 跨设备同步；云端不可用时本地功能照常。

## 功能

- 行程录入：门票、航班、住宿、其他开销；历史值自动带出、回车连贯录入、草稿自动保存
- 统计面板：分类占比、城市对比、之最记录、已落实进度、年份筛选
- 数据管理：JSON 备份与导入、多工作表 Excel、单站报告、全域汇总报告
- 云同步：Supabase 邮箱登录，时间戳合并冲突
- 扁平实心图标，深青黑配冷银配色

## 本地运行

```bash
npm install
npm run dev
```

构建：`npm run build`

## 部署到自己的 Supabase

1. 在 `src/lib/config.ts` 填入你的 Supabase Project URL 和 publishable key
2. 在 Supabase SQL Editor 执行 `supabase/schema.sql`
3. Authentication → URL Configuration，把站点地址加入 Site URL 和 Redirect URLs

数据隔离由 `schema.sql` 中的行级安全策略（RLS）保证。publishable key 可公开于前端，请勿使用 service_role key。

## 技术栈

React + TypeScript + Vite，Supabase JS。无后端框架。
