# PromptHub AI 🤖

A mini AI Prompt Sharing platform built with pure Node.js — no frameworks, no libraries.

This is a backend lab project that demonstrates core Node.js concepts like HTTP servers, routing, file handling, and serving static files.

---

## What It Does

Users can visit the site, browse featured AI prompts and categories, then submit their own prompt using a simple form. The submitted prompt gets saved as a `.txt` file on the server, and the user is redirected to a success page.

---

## Features

- Multi-page website with manual routing
- Form handling (POST request)
- Saves submitted prompts as `.txt` files
- Reusable header and footer partials
- Custom 404 page
- Serves static CSS and JS files manually
- Dark mode UI with responsive layout

---

## Folder Structure

```
prompthub/
│
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── main.js
│   └── images/
│
├── partials/
│   ├── header.html
│   └── footer.html
│
├── promptFiles/        ← saved prompt .txt files go here
│
├── views/
│   ├── home.html
│   ├── share.html
│   ├── submitted.html
│   └── error.html
│
├── README.md
├── package.json
└── server.js
```

---

## Technologies Used

- Node.js (core only)
- `http` module — create the server
- `fs/promises` module — read/write files
- `path` module — build file paths safely
- `querystring` module — parse form data
- HTML & CSS — frontend pages
- Vanilla JavaScript — minor UI enhancements

No Express. No MongoDB. No external packages.

---

## How to Run

1. Make sure Node.js is installed on your machine.

2. Clone or download the project.

3. Open your terminal in the project folder and run:

```bash
node server.js
```

4. Open your browser and go to:

```
http://localhost:5000
```

---

## Routes

| Method | Route       | Description                              |
|--------|-------------|------------------------------------------|
| GET    | /           | Redirects to home page                   |
| GET    | /home       | Home page with categories and prompts    |
| GET    | /share      | Form to submit a new prompt              |
| POST   | /share      | Handles form submission and saves file   |
| GET    | /submitted  | Success page shown after submission      |
| ANY    | *           | 404 page for unknown routes              |

---

## Saved Files

When a user submits a prompt, a `.txt` file is created inside the `promptFiles/` folder.

Example filename: `ibrahim-prompt.txt`

Example content:
```
Username: ibrahim
Prompt Title: Landing Page Generator
Category: Coding

Prompt:
Create a responsive landing page using HTML and CSS only.
```

---

## Screenshots

> _(Add screenshots of the running app here)_

---

## Notes

- This project was built as a Node.js lab assignment.
- The goal was to practice routing, file system usage, and serving static files without any framework.
