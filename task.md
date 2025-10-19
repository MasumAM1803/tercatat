# 💼 To-Do: Financial Records, Daily Tasks & Growth Tracker App

A fullstack web app using **React (frontend)**, **Express (backend)**, and **Redis (Upstash/Vercel)** for fast storage — designed to track **personal finances**, **daily productivity**, and **growth progress**.

---

## 🏗️ Project Setup
- [ ] Create main folder `growth-tracker-app`
- [ ] Inside it, add:
  - [ ] `/api` → backend (Express + Redis)
  - [ ] `/web` → frontend (React + Vite)
- [ ] Initialize Git repository and add `.gitignore`
- [ ] Setup `vercel.json` for deployment routing

---

## ⚙️ Backend (Express + Redis)
- [ ] Create `api/package.json` and install:
  - express
  - body-parser
  - @upstash/redis
- [ ] In `api/index.js`, implement REST API routes:
  - [ ] `/api/finance/add` → add income or expense record  
    **Data:** `{ type, amount, category, note, date }`
  - [ ] `/api/finance/list` → get all financial records
  - [ ] `/api/tasks/add` → create daily task  
    **Data:** `{ title, description, completed }`
  - [ ] `/api/tasks/list` → list all daily tasks
  - [ ] `/api/growth/add` → add personal growth entry  
    **Data:** `{ goal, progress, date }`
  - [ ] `/api/growth/list` → get growth history
- [ ] Store and retrieve JSON data from Redis using keys like:
  - `finance:<userId>`
  - `tasks:<userId>`
  - `growth:<userId>`
- [ ] Test each route locally with Postman or curl
- [ ] Confirm Redis stores and retrieves the expected data

---

## 💻 Frontend (React + Vite)
- [ ] In `/web`, create Vite React project:
  ```bash
  npm create vite@latest web -- --template react
  cd web
  npm install