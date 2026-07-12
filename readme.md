# 🌐 Mini Social Media

A full-stack social media web application built using **Node.js**, **Express.js**, **MySQL**, **HTML**, **CSS**, and **JavaScript**.

The application allows users to create an account, share posts, interact with other users through likes, comments, and follows, and manage their own profile.

---

## 📸 Screenshots

### Register

![Home](screenshots/register.png)

### Login

![Profile](screenshots/login.png)

### Home Page

![home](screenshots/home.png)
![edit](screenshots/home-edit-post.png)
![search](screenshots/home-search-user.png)

### Account Setting

![Settings](screenshots/profile-setting.png)
![delete](screenshots/setting-delete-account.png)

### Profile Setting

![profile](screenshots/profile.png)
![follower](screenshots/profile-follower.png)
---

## ✨ Features

### Authentication

* User registration
* User login/logout

### Posts

* Create posts
* Browse posts
* Edit own posts
* Delete own posts
* Like posts
* Comment on posts

### Profiles

* View your own profile
* View other users' profiles
* Edit profile information
* Delete account
* View user statistics
  * Number of posts
  * Followers
  * Following
* Follow and unfollow users

### User Discovery

* Search users
* Navigate to user profiles from:
  * Posts
  * Search results
  * Followers list
  * Following list

### Followers

* View followers list
* View following list
* Follow or unfollow users directly from the lists

---

## 🛠️ Tech Stack

### Frontend

* HTML5
* CSS3
* JavaScript

### Backend

* Node.js
* Express.js

### Database

* MySQL

### Other Tools

* Excalidraw (Project planning)
* main packages
  * Express Session
  * bcrypt
  * dotenv

---

## 🚀 Installation

Clone the repository.

```bash
git clone https://github.com/yonassera/Simple-Social-Media.git
```

Move into the project folder.

```bash
cd Simple-Social-Media
```

Install dependencies (Node.js must be installed first).

```bash
npm install
```

Create a `.env` file.

```env
PORT=4000
SESSION_SECRET=%%$@hbjbbjkbkv@bjKJBJK
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=123456
DB_NAME=social_media
```

## Database Setup

Run MySQL server, then

### Option 1: Using the MySQL Command Line

```sql
mysql -u root -p < database/social_media.
```
### Option 2: Using MySQL Workbench

1. Open MySQL Workbench.
2. Connect to your MySQL server.
3. Open `database/social_media.sql`.
4. Click the **Execute** button (⚡).

Start the server.

```bash
npm run start
```

Open your browser.

```
http://localhost:4000
```

---

## 📄 License

This project is for educational and portfolio purposes.