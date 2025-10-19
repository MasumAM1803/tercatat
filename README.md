# 💼 Tercatat - Financial Records, Daily Tasks & Growth Tracker

A modern, responsive fullstack web application built with **React**, **Express**, and **Redis** for comprehensive personal finance tracking, daily task management, and note-taking.

![Tercatat App](https://img.shields.io/badge/React-18-blue) ![Express](https://img.shields.io/badge/Express-4.x-green) ![Redis](https://img.shields.io/badge/Redis-Upstash-red) ![Vite](https://img.shields.io/badge/Vite-5.x-purple)

## ✨ Features

### 🔐 Authentication
- Simple login system (demo credentials provided)
- Session management with localStorage
- Protected routes and API endpoints

### 💰 Financial Tracking
- **Full CRUD operations** for income and expense records
- Real-time financial summaries and analytics
- Category-based transaction organization
- Date-based filtering and sorting
- Visual progress indicators

### 📝 Daily Notes
- **Complete CRUD functionality** for personal notes
- Rich text content support
- Search and filter capabilities
- Date-based organization
- Responsive note cards

### ✅ Task Management
- **Full CRUD operations** for daily tasks
- Task completion tracking with visual indicators
- Filter by status (All, Pending, Completed)
- Progress analytics and completion rates
- Toggle completion with one click

### 📊 Dashboard
- Comprehensive daily summary cards
- Financial overview (Income, Expenses, Net Amount)
- Task progress visualization
- Recent notes preview
- Quick action buttons

### 📱 Responsive Design
- **Mobile-first approach**
- Fully responsive across all devices
- Modern, intuitive UI/UX
- Touch-friendly interactions
- Optimized for tablets and phones

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Upstash Redis** account (free tier available)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd tercatat
   ```

2. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

3. **Setup environment variables:**
   Create a `.env` file in the `api` directory:
   ```env
   PORT=3000
   UPSTASH_REDIS_REST_URL=your_redis_url_here
   UPSTASH_REDIS_REST_TOKEN=your_redis_token_here
   ```

4. **Get Upstash Redis credentials:**
   - Visit [Upstash Console](https://console.upstash.com/)
   - Create a new Redis database
   - Copy the REST URL and REST Token to your `.env` file

### Running the Application

**Option 1: Run both servers simultaneously (recommended):**
```bash
npm run dev
```

**Option 2: Run servers separately:**
```bash
# Terminal 1 - Backend API
npm run dev:api

# Terminal 2 - Frontend
npm run dev:web
```

### Access Points
- **Frontend Application**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **API Health Check**: http://localhost:3000/api/health

### Demo Login
- **Username**: `demo`
- **Password**: `demo123`

## 🏗️ Project Structure

```
tercatat/
├── api/                    # Backend (Express + Redis)
│   ├── index.js           # Main server file
│   ├── package.json       # Backend dependencies
│   └── .env              # Environment variables
├── web/                   # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── FinanceTracker.jsx
│   │   │   ├── NotesManager.jsx
│   │   │   ├── TasksManager.jsx
│   │   │   └── Navbar.jsx
│   │   ├── App.jsx        # Main app component
│   │   └── App.css        # Global styles
│   └── package.json       # Frontend dependencies
├── vercel.json            # Deployment configuration
├── package.json           # Root package.json
└── README.md             # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Finance Management
- `POST /api/finance/add` - Add financial record
- `GET /api/finance/list` - Get all financial records
- `PUT /api/finance/update/:id` - Update financial record
- `DELETE /api/finance/delete/:id` - Delete financial record

### Notes Management
- `POST /api/notes/add` - Add note
- `GET /api/notes/list` - Get all notes
- `PUT /api/notes/update/:id` - Update note
- `DELETE /api/notes/delete/:id` - Delete note

### Tasks Management
- `POST /api/tasks/add` - Add task
- `GET /api/tasks/list` - Get all tasks
- `PUT /api/tasks/update/:id` - Update task
- `DELETE /api/tasks/delete/:id` - Delete task

### Dashboard
- `GET /api/dashboard/summary` - Get dashboard summary data

## 🎨 UI Components

### Modern Design System
- **Color Palette**: Professional blue gradient theme
- **Typography**: Clean, readable font stack
- **Icons**: Lucide React icon library
- **Animations**: Smooth transitions and hover effects
- **Cards**: Elevated design with subtle shadows

### Responsive Breakpoints
- **Mobile**: < 480px
- **Tablet**: 481px - 768px
- **Desktop**: > 768px

### Key Features
- **Modal dialogs** for forms
- **Loading states** with spinners
- **Empty states** with call-to-action buttons
- **Error handling** with user-friendly messages
- **Search and filtering** capabilities

## 🛠️ Development

### Available Scripts

```bash
# Root level
npm run dev              # Run both frontend and backend
npm run dev:api          # Run only backend
npm run dev:web          # Run only frontend
npm run install:all      # Install all dependencies
npm run build            # Build frontend for production
npm start                # Start production backend

# Backend (api/)
npm start                # Start production server
npm run dev              # Start development server with nodemon

# Frontend (web/)
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build
```

### Technology Stack

**Frontend:**
- React 18 with Hooks
- React Router for navigation
- Axios for API calls
- Lucide React for icons
- CSS3 with modern features
- Vite for build tooling

**Backend:**
- Express.js framework
- Redis (Upstash) for data storage
- CORS for cross-origin requests
- Body-parser for request parsing
- Environment variable support

**Deployment:**
- Vercel for hosting
- Upstash Redis for database
- Git for version control

## 🚀 Deployment

### Vercel Deployment

1. **Connect your repository to Vercel**
2. **Set environment variables** in Vercel dashboard:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
3. **Deploy** - Vercel will automatically build and deploy

The `vercel.json` configuration handles:
- API routes routing to `/api/*`
- Static frontend files serving from root
- Proper build and deployment settings

## 📱 Mobile Experience

The application is fully responsive and optimized for mobile devices:
- **Touch-friendly** buttons and interactions
- **Swipe gestures** for navigation
- **Optimized layouts** for small screens
- **Fast loading** with minimal bundle size
- **Offline-ready** architecture

## 🔒 Security Features

- **Input validation** on both client and server
- **XSS protection** with proper data sanitization
- **CSRF protection** with secure headers
- **Environment variable** protection
- **User session** management

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **React** team for the amazing framework
- **Express.js** for the robust backend
- **Upstash** for the Redis service
- **Lucide** for the beautiful icons
- **Vite** for the fast build tooling

---

**Built with ❤️ for personal productivity and financial management**
