# Personal Portfolio Frontend

A React single-page application for a personal portfolio website. Public visitors can browse projects, experience, skills, education, languages, and contact information, while the authenticated owner can create, update, delete, and organize portfolio content.

The application also supports markdown-based project and experience content, direct media uploads to object storage, resumable multipart video uploads, and private page-visit statistics.

## Features

- Public portfolio pages for projects, experiences, skills, about, and contact.
- Protected administration UI for managing portfolio content.
- Markdown editing and preview for projects and experiences.
- Project categories, skill categories, skills, languages, education, certificates, and highlights management.
- Direct image and certificate uploads through presigned URLs.
- Resumable multipart video uploads using Cloudflare R2-compatible backend endpoints.
- Anonymous page-visit tracking for public visitors.
- Protected visit statistics by day and by total count.
- Light/dark theme variables integrated with Tailwind CSS.

## Tech Stack

- React 19
- TypeScript
- Vite 7
- React Router 7
- Tailwind CSS 4
- Ant Design 6
- Axios
- react-markdown
- react-icons

## Requirements

- Node.js compatible with Vite 7: Node.js `20.19+` or `22.12+`
- npm
- The backend API server for this portfolio

## Environment Variables

Copy `.env.example` to `.env` before running the application.

| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | Yes | The backend server origin. Do not include `/api/v1`; feature API modules append their own `/api/v1/...` paths. | `http://localhost:3000` |

Example `.env`:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_DATA_ENV=server|local
```

The value should include the protocol and host, and normally should not end with a trailing slash. Authentication uses cookies, so the backend must allow credentialed requests from the frontend origin.

## Installation

Install dependencies:

```bash
npm install
```

Create the environment file:

```bash
cp .env.example .env
```

On Windows Command Prompt, use:

```cmd
copy .env.example .env
```

Then update `VITE_API_BASE_URL` in `.env` so it points to the running backend.
And make sure to have `VITE_DATA_ENV=server` in case of the local to send the request to the server
and make sure to have it `VITE_DATA_ENV=local` in case you want to get your data from the `/src/data` folder
the json files maximum will be

```txt
    aboutMe.json
    educations.json
    experiences.json
    languages.json
    projectCategories.json
    projects.json
    skillCategories.json
    skills.json
```
and the names are important because the `API` files will do lazy import from them

**NOTE:**In case you have a VPS you can ignore this part of the `data` folder and set `VITE_DATA_ENV=server`

## Development

Start the development server:

```bash
npm run dev
```

The frontend runs on port `3400` by default:

```text
http://localhost:3400
```

## Production
### In case you have a VPS
Make sure you have docker. Build a container image from the `Dockerfile` in the root

```bash
docker build -t tornado_personal_frontend:1.0.0 [PATH_TO_DIR_WHERR_Dockerfile]
```

the tag is optional in case you will push that to a registry. Make sure to have no conflict.

According to current `Dockerfile` and `nginx.conf` it will run on port `8080` in the container and it will expose that port to the host. Meaning to run the container

```bash
docker run -p 8080:8080 tornado_personal_frontend:1.0.0
```
you can pick any port in your host like `5050`

```bash
docker run -p 5050:8080 tornado_personal_frontend:1.0.0
```

### In case you don't (and that is the case)
1. Mirror the database
2. Copy the `json` file that generated from the backend
3. Add the data files in the `/src` while the rest in `/public`
4. Make sure to have `VITE_DATA_ENV=local` in the `.env` file
5. Continue like any other production you wanna chose `Vercel` in my case 


## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Run TypeScript project builds and create a production bundle. |
| `npm run lint` | Run ESLint across the project. |
| `npm run preview` | Preview the production build locally. |

## Project Structure

```text
src/
├── api/          Feature-based Axios API modules
├── components/   Feature-based reusable UI components
├── context/      Authentication and visitor-tracking providers
├── hooks/        Shared hooks, including file and video uploaders
├── pages/        Route-level pages
├── util/         Formatting, icons, and markdown rendering helpers
├── App.tsx       Router and top-level providers
├── AppLayout.tsx Shared route layout
├── main.tsx      React entry point
└── index.css     Tailwind and theme variables
```

A more detailed explanation of the architecture, routing, API layer, contexts, hooks, and media upload flow is available in [`__context__/project-structure.md`](./__context__/project-structure.md).

Backend endpoint documentation lives in [`__context__/api-doc`](./__context__/api-doc). Check the relevant document before changing API request behavior.

## Media Uploads

Small files such as certificates, cover pictures, and thumbnails are uploaded directly to object storage with one presigned `PUT` URL. Large project videos use a multipart flow: initiate the upload, request signed part URLs, upload parts directly to object storage, complete the multipart upload, then attach the returned object name to the project.

File bytes are not sent through the backend API.
