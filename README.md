# VidTube – YouTube Clone (MERN Stack)

A full-stack YouTube clone built with **MongoDB, Express, React (Vite) and Node.js**.
Users can browse and search videos, filter by category, sign up / sign in with JWT,
watch videos, like or dislike them, comment (add / edit / delete), create their own
channel and upload, edit and delete videos from it.

> GitHub repository: `<add your repository link here>`
> Video demo: `<add your demo video link here>`

---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Project structure](#project-structure)
4. [Getting started](#getting-started)
5. [Seed data and demo accounts](#seed-data-and-demo-accounts)
6. [Using the app](#using-the-app)
7. [API reference](#api-reference)
8. [Data models](#data-models)
9. [Validation and error handling](#validation-and-error-handling)
10. [Responsive design](#responsive-design)

---

## Features

### Home page
- YouTube-style **header** with hamburger menu, logo, search bar and sign-in button.
- **Sidebar** toggled from the hamburger: full sidebar ↔ icon rail on desktop, slide-in
  drawer on the watch page, tablets and phones.
- **Filter buttons** (category chips) at the top: `All` plus 10 built-in categories
  (Programming, Music, Education, Movies, Nature, Gaming, Technology, Sports, Comedy,
  Cooking). Any **new category used by an uploaded video is added automatically**, and
  uploaded videos appear on the home page right away under their category.
- **Grid of video cards** showing thumbnail, title, channel name, views and upload time.

### Authentication (JWT)
- Register with **username, email and password**, with validation on both client and
  server and clear error messages under each field.
- After successful registration the user is **redirected to the login page**.
- The **Sign in** button in the header opens a separate URL (`/login`) with a
  Google-style sign-in form.
- After sign-in the **username and avatar appear in the header** and the home page is shown.
- Passwords are hashed with bcrypt; the JWT is sent as `Authorization: Bearer <token>`.

### Search and filter
- Search bar in the header filters videos by **title** (case-insensitive).
- Category filter buttons filter by **category**; search and category can be combined.

### Video player page (`/watch/:id`)
- Video player (YouTube links play in an embedded player; `.mp4`/`.webm` links play in
  the native HTML5 player).
- Title, description (expandable), views, upload date and category tag.
- Channel name, subscriber count and a working **Subscribe** button.
- **Like / Dislike** fully functional: one vote per user, toggling, switching sides,
  stored in MongoDB.
- **Comments – full CRUD**: add, list, edit (marked “edited”) and delete your own
  comments. Comments are saved in MongoDB with a reference to the video.
- “Up next” list of other videos (same category first).

### Channel page (`/channel/:id`)
- **Create a channel** only when signed in (`/create-channel`).
- Banner, avatar, @handle, subscriber count, video count, description.
- Lists all videos that belong to the channel, with Latest / Popular / Oldest sorting.
- **Video CRUD for the owner**: upload (create), view (read), edit (update) and delete.
- Owner can customise the channel (name, description, banner, avatar).

---

## Tech stack

| Layer      | Technology                                                        |
| ---------- | ----------------------------------------------------------------- |
| Frontend   | React 18, Vite, React Router v6, Axios, React Icons, plain CSS    |
| Backend    | Node.js, Express 4, Mongoose 8                                    |
| Auth       | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` for password hashing |
| Database   | MongoDB (local instance or MongoDB Atlas)                         |
| Tooling    | ES Modules everywhere (`import`/`export`), nodemon, Git           |

No Create React App is used – the frontend is built with **Vite**.

---

## Project structure

```
youtube-clone/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/              # auth, channel, video, comment logic
│   ├── middleware/               # JWT protect / optionalAuth, error handler
│   ├── models/                   # User, Channel, Video, Comment (Mongoose)
│   ├── routes/                   # Express routers
│   ├── seed/                     # seed script + demo data
│   ├── public/                   # thumbnails and banners used by the seed data
│   ├── utils/                    # validators, token + formatting helpers
│   ├── .env.example
│   ├── package.json              # "type": "module"
│   └── server.js
└── frontend/
    ├── public/favicon.svg
    ├── src/
    │   ├── api/axios.js          # axios instance + JWT interceptor
    │   ├── components/           # Header, Sidebar, FilterBar, VideoCard, CommentSection, ...
    │   ├── context/              # AuthContext, ToastContext
    │   ├── pages/                # Home, Login, Register, Watch, Channel, CreateChannel, NotFound
    │   ├── utils/                # formatting + validation helpers
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── .env.example
    ├── package.json
    └── vite.config.js
```

---

## Getting started

### Prerequisites
- Node.js **18 or newer** and npm
- MongoDB running locally (MongoDB Community Server / Compass) **or** a MongoDB Atlas
  connection string

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd youtube-clone
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/youtube_clone   # or your Atlas URI
JWT_SECRET=any_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:5000
```

Seed the database (recommended) and start the API:

```bash
npm run seed     # creates demo users, channels, videos, comments, likes
npm run dev      # or: npm start
```

The API runs on `http://localhost:5000` (health check: `GET /api/health`).

### 3. Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.
If your API is on another address, create `frontend/.env` with
`VITE_API_URL=http://<host>:<port>/api`.

---

## Seed data and demo accounts

`npm run seed` (inside `backend/`) **wipes** the four collections and inserts:

- 4 users, 4 channels, 15 videos across 6 categories, 8 comments and some likes/dislikes.

| Username    | Email               | Password      | Channel        |
| ----------- | ------------------- | ------------- | -------------- |
| JohnDoe     | john@example.com    | Password123   | Code with John |
| JaneSmith   | jane@example.com    | Password123   | Melody Hub     |
| AlexKumar   | alex@example.com    | Password123   | Learn Daily    |
| PriyaSharma | priya@example.com   | Password123   | Open Frames    |

Videos use public YouTube links (played through the embedded player) plus a few public
`.mp4` sample clips (played with the HTML5 player) so both player types can be tested.
Seed thumbnails and banners for the `.mp4` clips are served by the backend from
`backend/public` at `/static/...`.

To test the “create channel” flow, register a **new** account (seeded users already own
a channel).

---

## Using the app

1. **Browse** – the home page lists all videos. Click a category chip to filter; type in
   the header search bar and press Enter to search by title.
2. **Register** – click **Sign in → Create account**, fill in username, email and
   password. Invalid input shows an error under the field. On success you land on the
   sign-in page.
3. **Sign in** – your name and avatar now appear at the top right.
4. **Watch** – open any video. Like/dislike it, subscribe to the channel, and add,
   edit (⋮ → Edit) or delete (⋮ → Delete) your own comments.
5. **Create a channel** – avatar menu → *Create a channel* (or the **Create** button).
6. **Manage videos** – on your channel page use **Upload video** to publish a video by
   URL (YouTube link or direct `.mp4`). For YouTube links the thumbnail is filled in
   automatically. Pick a category or choose *Other* to create a new one. Each of your
   videos has **Edit** and **Delete** buttons.
7. **Customise channel** – change name, description, banner or avatar.

---

## API reference

Base URL: `http://localhost:5000/api`
🔒 = requires `Authorization: Bearer <token>`

### Auth

| Method | Endpoint          | Description                                        |
| ------ | ----------------- | -------------------------------------------------- |
| POST   | `/auth/register`  | Register `{ username, email, password }`           |
| POST   | `/auth/login`     | Login `{ email, password }` → `{ token, user }`    |
| GET    | `/auth/me` 🔒      | Current user with their channels                   |

### Channels

| Method | Endpoint                     | Description                                   |
| ------ | ---------------------------- | --------------------------------------------- |
| POST   | `/channels` 🔒                | Create a channel (one per user)               |
| GET    | `/channels/:id`              | Channel info + its videos (+ `isOwner`)       |
| PUT    | `/channels/:id` 🔒            | Update own channel                            |
| PUT    | `/channels/:id/subscribe` 🔒  | Toggle subscription                           |

### Videos

| Method | Endpoint                 | Description                                          |
| ------ | ------------------------ | ---------------------------------------------------- |
| GET    | `/videos`                | List videos. Query: `search`, `category`, `channel`  |
| GET    | `/videos/categories`     | Default + used categories (for filter buttons)       |
| GET    | `/videos/:id`            | Single video                                         |
| POST   | `/videos` 🔒              | Upload video metadata to own channel                 |
| PUT    | `/videos/:id` 🔒          | Update own video                                     |
| DELETE | `/videos/:id` 🔒          | Delete own video (and its comments)                  |
| POST   | `/videos/:id/view`       | Increment view count                                 |
| PUT    | `/videos/:id/like` 🔒     | Toggle like (removes dislike)                        |
| PUT    | `/videos/:id/dislike` 🔒  | Toggle dislike (removes like)                        |

### Comments

| Method | Endpoint                    | Description              |
| ------ | --------------------------- | ------------------------ |
| GET    | `/videos/:id/comments`      | Comments of a video      |
| POST   | `/videos/:id/comments` 🔒    | Add comment `{ text }`   |
| PUT    | `/comments/:commentId` 🔒    | Edit own comment         |
| DELETE | `/comments/:commentId` 🔒    | Delete own comment       |

Example:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"Password123"}'
```

---

## Data models

All four entities are stored in their own MongoDB collections.

**User** – `username` (unique), `email` (unique), `password` (bcrypt hash, never
returned), `avatar`, `channels[]`, `subscriptions[]`, timestamps.

**Channel** – `channelName`, `handle` (unique, e.g. `codewithjohn`), `owner` → User,
`description`, `channelBanner`, `channelAvatar`, `subscribers`, `videos[]` → Video.

**Video** – `title`, `description`, `videoUrl`, `thumbnailUrl`, `category`,
`channel` → Channel, `uploader` → User, `duration`, `views`, `likes[]` / `dislikes[]`
(user ids, so each user votes once), `uploadDate`.
File metadata (video URL, thumbnail URL) is stored in the database.

**Comment** – `video` → Video, `user` → User, `text`, `edited`, timestamps.

---

## Validation and error handling

- Client-side validation on every form (register, login, channel, video, comment) with
  messages under each field.
- The same rules run on the server (`backend/utils/validators.js`); the API returns
  `400 { message, errors: { field: message } }`, which the forms display.
- Duplicate email / username → `409` with a field error.
- Ownership checks: only the owner can edit/delete a channel, video or comment (`403`).
- Invalid ids, unknown routes and unexpected errors are handled by a central error
  handler with JSON responses.

---

## Responsive design

- **Desktop (> 1000px):** docked sidebar that collapses to an icon rail.
- **Tablet (657–1000px):** icon rail + slide-in drawer, watch page stacks the up-next list
  below the video.
- **Phone (≤ 656px):** single-column video list, compact header with an expandable search
  bar, drawer sidebar, full-width player and full-screen dialogs.

---

## Scripts

| Location   | Command          | Purpose                          |
| ---------- | ---------------- | -------------------------------- |
| backend    | `npm run dev`    | Start API with nodemon           |
| backend    | `npm start`      | Start API with node              |
| backend    | `npm run seed`   | Reset and seed the database      |
| frontend   | `npm run dev`    | Start Vite dev server            |
| frontend   | `npm run build`  | Production build into `dist/`    |
| frontend   | `npm run preview`| Preview the production build     |

---

## Notes

- `node_modules` and `.env` files are not committed (see `.gitignore`).
- VidTube is a learning project and is not affiliated with YouTube or Google.
# youtube-clone
