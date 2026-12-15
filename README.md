# RE-MOBILE – Smart Reverse Logistics Platform for Electronic Waste Management

> **"Return Your Phone. Restore Our Planet."**

RE-MOBILE is a full-stack reverse logistics and circular electronics platform connecting **Customers → Delivery Partners → Manufacturers → Authorized Recyclers**, with AI-assisted preliminary physical condition detection, QR-verified chain of custody, downloadable recycling certificates, and transparent environmental impact reporting.

## Core Modules & Dashboards

1. **Landing Page**: Environmental problem statement, 4-step reverse logistics flow, supported OEM registry (configurable platform records for Samsung, Apple, Xiaomi, Vivo, Oppo, OnePlus, Realme), impact stats, mission, FAQ, and contact form.
2. **Customer Dashboard**: Registration, sign-in, password reset, profile management, device registration with masked IMEI privacy & personal data-wipe verification, multi-image upload, doorstep pickup scheduling, 9-stage timestamped tracking, QR pickup pass, downloadable Recycling Certificate, reward coupons, and badges.
3. **Delivery Partner Dashboard**: Registration/sign-in, pickup queue, accept/decline assignments, Maps navigation link, QR code doorstep verification, pickup confirmation, transit updates, and collection centre handover.
4. **Manufacturer Dashboard**: Registration/sign-in, company profile, configurable supported brand management, incoming request review (accept/reject), collection centre assignment, physical inspection, refurbishment/recycling status, and monthly stats.
5. **Recycling Partner Dashboard**: Intake verification from collection centres, physical inspection logging, reusable component categorization, refurbishment/component recovery/responsible recycling logs, and digital processing reports.
6. **AI Condition Evaluation**: Multimodal vision inspection classifying preliminary condition (`Excellent`, `Good`, `Fair`, `Poor`) across 6 categories (`Cracked screen`, `Broken display`, `Visible scratches`, `Damaged body`, `Missing components`, `Physical deformation`). Image evaluation is strictly preliminary and confirmed via physical inspection.
7. **Admin & Environmental Impact Dashboards**: Platform-wide KPIs, interactive charts, complaints & notification management, user/partner/manufacturer/recycler administration, and measured vs. estimated sustainability metrics.

## System Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, QR Code generator (`qrcode`).
- **Backend API**: Express (`server.ts`) serving `/api/evaluate-device` via `@google/genai` Interactions API (`gemini-4-hydrogen`) and `/api/health`.
- **Reference SQL Schema**: See `docs/mysql_schema.sql` for the normalized 20-table MySQL database design.

## Entity Relationship Overview

```mermaid
erDiagram
  users ||--o| customer_profiles : has
  users ||--o| manufacturer_profiles : owns
  users ||--o| delivery_partners : operates
  users ||--o| recycling_partners : operates
  users ||--o{ mobile_devices : registers
  mobile_devices ||--o{ device_images : contains
  mobile_devices ||--|| pickup_requests : schedules
  pickup_requests ||--o{ pickup_assignments : assigns
  pickup_requests ||--o{ tracking_history : logs
  pickup_requests ||--o| recycling_certificates : issues
  mobile_devices ||--o{ device_inspections : receives
  mobile_devices ||--o{ refurbishment_records : tracks
  mobile_devices ||--o{ recycling_records : tracks
  users ||--|| reward_points : earns
  users ||--o{ reward_transactions : records
  users ||--o{ notifications : receives
  users ||--o{ complaints : submits
```

## API Endpoints

- `GET /api/health` — Service health check.
- `POST /api/evaluate-device` — Accepts `{ imageBase64, mimeType, deviceModel, customerNotes }` and returns structured preliminary physical damage categories, condition grade (`Excellent`–`Poor`), recommended action, and inspection steps.

## Local Setup

1. Install dependencies: `npm install`
2. Configure `.env` with `GEMINI_API_KEY` (see `.env.example`).
3. Start development server: `npm run dev`
4. Production build: `npm run build`
