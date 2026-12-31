
# 🌐 SkillHub 

**SkillHub** is a web-based skill exchange platform that connects people who want to share their knowledge and learn new skills through **peer-to-peer learning and skill exchange**.

Users can discover compatible learning partners, exchange skills, verify teaching abilities, schedule learning sessions, and track their learning progress.

---

## 🌐 Live Demo

🚀 [**Visit SkillHub – Live Website**](https://skillhub-fawn.vercel.app/)

---

## ✨ Features

### 👤 User Management

- User registration and authentication
- Secure authentication using JWT and bcrypt
- User profile management
- Teaching and learning skill management

### 🔍 Skill Discovery and Matching

- Browse available skills and discover users
- Suggested skill exchange partners
- Weighted matching algorithm based on:
  - Teaching and learning skill compatibility
  - Skill levels
  - Years of experience
  - User ratings
  - Availability
  - Learning preferences

### 🎯 Skill Verification

- Skill-based quiz assessments
- Automatic quiz scoring
- 70% passing threshold for quiz-based verification
- Certificate submission as skill evidence
- GitHub repository submission as practical skill evidence
- Verified teaching skills displayed on user profiles

### 🛡️ Admin Dashboard

- Overview of platform statistics and activities
- Manage users by banning accounts and restoring access
- View and handle skill exchange requests
- Review, approve, or reject skill verification submissions

### 🤝 Skill Exchange Management

- Send and receive skill exchange requests
- Accept or reject exchange requests
- Manage accepted learning exchanges
- Track exchange status and completion

### 📅 Learning Session Management

- Schedule and book learning sessions
- View upcoming sessions
- Prevent conflicting session schedules
- Track session completion

### ⭐ Ratings and Reviews

- Review completed skill exchanges
- Rate partners based on:
  - Clarity
  - Expertise
  - Punctuality
- Calculate and display user ratings

### 📊 Learning Progress

- Set learning goals
- Create session goals
- Track completed learning sessions
- Monitor learning progress
- Access completed exchange history

### 💬 Communication and Notifications

- Real-time chat between exchange partners
- Real-time activity notifications

### 🌙 User Interface

- Interactive user dashboard
- Dark and light mode
- Responsive user interface

---

## 🛠️ Technologies Used

| Category | Technologies |
| :--- | :--- |
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-Time Communication | Socket.IO |
| Authentication | JWT, bcrypt |
| Deployment | Vercel (Frontend), Render (Backend) |

---

## 🚀 Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/HamidaTanjina/Skillhub.git
```

### 2. Navigate to the project directory

```bash
cd Skillhub
```

### 3. Install backend dependencies

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` directory and add the required environment variables, including your MongoDB connection string and JWT secret.

### 5. Start the backend server

```bash
npm start
```

### 6. Start the frontend

Open the `client` folder using a local development server, such as the VS Code Live Server extension.


---

## 🤝 Share Skills. Exchange Knowledge. Learn Together.
