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

## Architecture & Project Structure

This repository contains both the **Angular + Django + MySQL** full-stack implementation requested for production deployment and the **Interactive Live Preview** running inside AI Studio:

- **`/angular-frontend/`** — **Angular 19** standalone TypeScript frontend with Angular Router, functional JWT HTTP interceptor, role-based route guards (`roleGuard`), Reactive Forms, Chart.js analytics, and dashboards for Customer, Delivery Partner, Manufacturer, Recycler, Admin, and AI Evaluation.
- **`/django-backend/`** — **Python Django 5 + Django REST Framework** backend with SimpleJWT authentication, role permissions, OpenCV (`cv2`) preliminary phone condition analysis, `qrcode` PNG generation, ReportLab PDF recycling certificates, and `django.db.backends.mysql`.
- **`/docs/mysql_schema.sql`** — Normalized 20-table **MySQL 8** database schema (with hashed IMEI privacy, 9-stage tracking history, inspection/refurbishment/recycling records, rewards, and certificates).
- **`/src/` & `/server.ts`** — Interactive Node/React+Express live preview (serves the live browser preview on port 3000 with Gemini Vision `/api/evaluate-device`).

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

## Running the Angular + Django + MySQL Stack Locally

### 1. MySQL Database Setup
```sql
CREATE DATABASE remobile_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Optionally apply the standalone DDL in `docs/mysql_schema.sql` in MySQL Workbench, or let Django manage migrations directly on `remobile_db`.

### 2. Django REST Framework + OpenCV Backend (`/django-backend`)
```bash
cd django-backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # Set MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD, DJANGO_SECRET_KEY
python manage.py makemigrations logistics
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 8000
```

### 3. Angular Frontend (`/angular-frontend`)
```bash
cd angular-frontend
npm install
npx ng serve --port 4200
```
Open `http://localhost:4200` (configured in `src/environments/environment.ts` to call `http://127.0.0.1:8000/api`).

## Django REST API Endpoints (`/api/*`)

- `POST /api/auth/register/` — Register Customer, Delivery Partner, Manufacturer, Recycling Partner, or Admin.
- `POST /api/auth/login/` & `POST /api/auth/refresh/` — Obtain & refresh JWT Bearer tokens.
- `GET /api/auth/me/` — Current authenticated user profile, role, and reward balance.
- `GET /api/pickups/` & `POST /api/pickups/register/` — List role-scoped pickups or register device (masked/hashed IMEI + mandatory data erasure) & schedule pickup.
- `GET /api/pickups/<request_code>/qr/` — Generate PNG QR pass for doorstep verification.
- `POST /api/pickups/<request_code>/partner-status/` — Delivery partner QR-verified collection & transit updates.
- `POST /api/pickups/<request_code>/inspect/` — Manufacturer physical bench inspection submission.
- `POST /api/pickups/<request_code>/recycle/` — Recycler material recovery completion & certificate issuance.
- `GET /api/pickups/<request_code>/certificate/` — Download ReportLab PDF Recycling Certificate.
- `POST /api/ai/evaluate/` — OpenCV preliminary surface damage & condition assessment.
- `GET /api/impact/` — Environmental impact totals & pipeline status breakdown.
- `GET/PATCH /api/manufacturers/` & `GET/POST /api/complaints/` — Manufacturer registry and complaint management.

## AI Studio Live Preview Setup (Root `/`)

1. Install dependencies: `npm install`
2. Configure `.env` with `GEMINI_API_KEY` (see `.env.example`).
3. Start development server: `npm run dev`
4. Production build: `npm run build`
