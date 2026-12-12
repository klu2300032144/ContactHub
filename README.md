# ContactHub – MERN Contact Management System

## 1. Project Description

ContactHub is a full-stack contact management application developed using the MERN stack. It helps users securely store, organize, search, update and manage their personal contacts.

The application supports individual user accounts, ensuring that each user can access and manage only their own contacts.

## 2. Features

- User registration and login.
- JWT-based authentication.
- Secure, user-specific contact management.
- Add, view, edit and delete contacts.
- Search and filter contacts.
- Mark and manage favorite contacts.
- Duplicate phone number detection.
- Input validation and error handling.
- Profile management.
- MongoDB database integration.

## 3. Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- CSS
- Axios

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcrypt

**Development Tools**
- Visual Studio Code
- Git and GitHub
- MongoDB Atlas
- Code0 VS Code Extension

## 4. Application Architecture

ContactHub follows a client-server architecture.

- **Frontend:** React provides the user interface and communicates with backend APIs using Axios.
- **Backend:** Node.js and Express.js handle authentication, contact operations and API requests.
- **Database:** MongoDB stores user accounts and contact information.
- **Authentication:** JWT middleware protects private API routes.

### Project Structure

```text
ContactHub/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── controllers/
│   │   ├── authController.js
│   │   └── contactController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Contact.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── contactRoutes.js
│   ├── server.js
│   └── package.json
│
└── .gitignore
```

## 5. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB instance
- Git

### Clone the repository

```bash
git clone https://github.com/klu2300032144/ContactHub.git
cd ContactHub
```

### Backend setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Start the backend:

```bash
node server.js
```

The backend runs on:

`http://localhost:5000`

### Frontend setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the Vite URL displayed in the terminal, usually:

`http://localhost:5173`

## 6. API Functionality

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/profile | Retrieve user profile |
| PUT | /api/auth/profile | Update user profile |
| GET | /api/contacts | Retrieve user contacts |
| POST | /api/contacts | Create a contact |
| PUT | /api/contacts/:id | Update a contact |
| DELETE | /api/contacts/:id | Delete a contact |

Protected endpoints require a valid JWT Bearer token.

## 7. Testing and Validation

The following application workflows were manually checked:

- User login and registration.
- Adding new contacts.
- Updating existing contacts.
- Deleting contacts.
- Managing favorite contacts.
- User-specific contact access.
- MongoDB database connectivity.

The backend security update was also checked using:

- `node --check`
- `git diff --check`

Code0 suggested additional API security test cases, including rejecting attempts to modify `userId`, invalid request bodies and unauthorized contact updates. These API integration test cases still require dedicated execution.

## 8. Code0 AI Development Experience

The Code0 VS Code extension was used with GitHub Copilot to understand and improve the ContactHub application.

### Activity 1: Project Architecture Analysis

**Task:** Analyze the existing MERN application.

**How Code0 helped:** Inspected the frontend, backend, database models, JWT authentication and contact CRUD operations. Explained how the application components communicate.

**Independent verification:** Reviewed the existing React components, Express routes, controllers and MongoDB models.

**Outcome:** Improved understanding of the application architecture and identified potential improvements.

![Code0 Architecture Analysis](code0-architecture.webp)

### Activity 2: Backend API Security Review

**Task:** Review the contact update API for security issues.

**How Code0 helped:** Identified that passing `req.body` directly to MongoDB could allow a user to modify the protected `userId` field.

**Independent verification:** Reviewed the update controller and ownership verification logic.

**Outcome:** Identified a potential contact ownership modification vulnerability and received a secure allowed-fields recommendation.

![Code0 Security Review](code0-security-review.webp)

### Activity 3: Implementing the Security Fix

**Task:** Improve validation and security in the contact update API.

**How Code0 helped:** Updated `server/controllers/contactController.js` to allow only approved contact fields, reject protected or unexpected fields, validate request bodies and preserve contact ownership checks.

**Independent verification:** Reviewed the generated changes and ran `node --check` and `git diff --check`. Both passed. Manually checked the application workflows after restoring the MongoDB connection.

**Outcome:** Improved backend update validation and error handling without modifying the frontend or database schema.

![Code0 Implementation Result](code0-implementation-result.webp)

![Code0 Change Approval](code0-change-approval.webp)

## 9. Known Limitations and Future Improvements

- Add automated backend API integration tests.
- Configure environment-specific API URLs for deployment.
- Restrict CORS to trusted frontend origins in production.
- Improve profile image storage using object storage.
- Add more comprehensive automated validation and error handling.
- Deploy the frontend and backend for public access.

## 10. Author

## 11. Application Screenshots

### Welcome Page
![Welcome Page](01-welcome.png)

### User Registration
![Registration](02-register.png)

### Dashboard - Sample Account
![Dashboard](03-dashboard-vidya.png)

### Dashboard - Bhagya Sri Account
![Dashboard](04-dashboard-bhagya.png)

### Add Contact
![Add Contact](05-add-contact.png)

### Contact List
![Contact List](06-contact-list.png)

### Contact Search
![Contact Search](07-contact-search.png)

### Profile Settings
![Profile Settings](08-profile-settings.png)

### Profile Updated
![Profile Updated](09-profile-updated.png)

## 12. MongoDB Database Evidence

ContactHub uses MongoDB Atlas to store user accounts
and contact information.

### Contacts Collection

![MongoDB Contacts](10-mongodb-contacts.png)

### Users Collection

![MongoDB Users](11-mongodb-users.png)

**Developed as a MERN Stack Technical Assessment Project.**

GitHub Repository: https://github.com/klu2300032144/ContactHub

---

Thank you for exploring ContactHub!
