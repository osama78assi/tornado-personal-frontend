# Frontend Project Structure

This document explains how the frontend is organized and how the important pieces fit together. It is intended as a practical map for navigating the codebase before making changes.

## High-level overview

The application is a React single-page application for a personal portfolio. It renders public portfolio content and also provides protected administration screens for creating, updating, and deleting that content.

The main frontend responsibilities are:

- Rendering the portfolio home, projects, experiences, skills, about, and contact pages.
- Managing markdown content for projects and experiences.
- Supporting authenticated CRUD operations.
- Uploading images and certificate files directly to object storage through presigned URLs.
- Uploading large videos through a resumable multipart upload flow.
- Tracking anonymous page visits for public visitors.
- Providing private visit statistics pages for the authenticated user.

## Root layout

```text
frontend/
├── __context__/             Backend API documentation and project notes
│   ├── api-doc/             Endpoint documentation grouped by feature
│   ├── context.md           Original product/backend feature description
│   ├── notes.md             Development rules and project conventions
│   └── project-structure.md This document
├── public/                  Static assets served as-is by Vite
├── src/                     Application source code
├── util/                    Currently empty root utility folder
├── index.html               Vite HTML entry point
├── vite.config.ts           Vite configuration; dev server uses port 3400
├── package.json             Scripts and dependencies
└── tsconfig*.json           TypeScript project configuration
```

## `src` directory map

```text
src/
├── main.tsx                 React root rendering
├── App.tsx                  Router declaration and top-level providers
├── AppLayout.tsx            Shared route layout and tracker provider
├── index.css                Tailwind import, theme variables, global styles
├── api/                     Axios API layer grouped by backend feature
├── components/              Feature-based reusable UI components
├── context/                 Application-wide React contexts
├── hooks/                   Reusable hooks
├── pages/                   Route-level pages
└── util/                    Frontend utility helpers
```

## Application entry and routing

`src/main.tsx` mounts `App` into the root element.

`src/App.tsx` defines the browser router and wraps the application in this order:

1. Ant Design `App` (`AntApp`) for message and modal context.
2. `AuthProvider` for authentication state.
3. `RouterProvider` for routing.

The root `/` route uses `AppLayout`. `AppLayout` wraps all routes in `TrackerProvider`, so visit tracking state is available throughout the application.

The `/portfolio` route uses `pages/Portfolio.tsx` as the visual shell. It renders the header, sidebar, optional private navigation bar, and an `Outlet` for nested pages.

Important route groups:

- `/portfolio` — home overview.
- `/portfolio/experience` — public experience list.
- `/portfolio/experience/:id` — public experience details.
- `/portfolio/experience/create` — protected experience creation.
- `/portfolio/projects` — public project list.
- `/portfolio/projects/:id` — public project details.
- `/portfolio/projects/create` — protected project creation.
- `/portfolio/about` — public about page.
- `/portfolio/skills` — public skills page.
- `/portfolio/contact` — public contact page.
- `/portfolio/skill-categories` — protected skill category administration.
- `/portfolio/project-categories` — protected project category administration.
- `/portfolio/tracker/by-day` — protected visit statistics by day.
- `/portfolio/tracker/total` — protected total visit statistics.

`ProtectedRoute` blocks protected nested routes until the session restore finishes. Unauthenticated users are redirected to `/portfolio`.

## API layer

All backend communication lives in `src/api`. Components and pages should not call `fetch` or create ad-hoc Axios instances.

### Shared API utilities

`src/api/index.ts` contains:

- `createAxiosInstance` — creates an Axios instance using `VITE_API_BASE_URL`, JSON headers, cookie credentials, and `validateStatus: () => true`.
- `requestWithRefresh` — wraps protected requests. When the backend returns `ACCESS_TOKEN_EXPIRED`, it calls the refresh endpoint once and retries the original request.

`src/api/types.ts` contains:

- `ApiResponse<T>` — successful response envelope with `message` and `data`.
- `ApiError` — backend error envelope with `message` and `code`.
- `ApiRequest<T>` — request callback type used by `requestWithRefresh`.
- `isApiError` — type guard that checks for the backend error shape.

Because Axios accepts every status code, backend errors are returned as normal response data. Callers are expected to check responses with `isApiError` instead of relying on thrown HTTP errors.

### Feature API folders

Each feature folder normally contains an `index.ts` request file and a `types.ts` file.

- `api/auth` — login, logout, and current user session.
- `api/aboutMe` — profile summary/about-me content.
- `api/project` — projects, project categories, image uploads, video multipart uploads, and media attachment/deletion.
- `api/experience` — experiences, highlights, and experience certificate uploads.
- `api/education` — education entries and education certificate uploads.
- `api/skill` — skills and skill categories.
- `api/language` — languages.
- `api/tracker` — public visit tracking plus protected visit statistics.

Every feature API file creates its own instance with a feature-specific base path, for example `/api/v1/portfolio/projects`. Public read endpoints use the Axios instance directly. Protected endpoints wrap the request callback in `requestWithRefresh`.

The relevant backend documentation is in `__context__/api-doc` and should be checked before changing request behavior.

## Pages and components

### Pages

`src/pages` contains route-level files only. Pages coordinate data loading, route parameters, forms, and feature components. Examples:

- `Home.tsx` combines the profile summary, featured experiences, and featured projects.
- `Projects.tsx` renders the projects filter panel and paginated project items.
- `ProjectView.tsx` loads one project and delegates rendering to header/body components.
- `ProjectCreation.tsx` coordinates project metadata, categories, skills, cover image, video, thumbnail, and markdown content.
- `ExperienceCreation.tsx` does the same kind of coordination for experiences and certificates.
- `TrackerByDay.tsx` and `TrackerTotal.tsx` render protected visit statistics.

### Components

`src/components` is organized by feature:

```text
components/
├── about/                   About-page sections
│   ├── education/           Education cards, forms, actions, lists
│   └── language/            Language cards, forms, actions, lists
├── auth/                    Authenticated, ProtectedRoute, LoginForm
├── contact/                 Contact card UI
├── experience/              Experience cards, forms, lists, certificates
├── portfolio/               Header, sidebar, summary, navigation, theme UI
├── project/                 Project cards, forms, lists, media update forms
│   └── category/            Project category management components
├── skill/                   Skill cards, forms, search, dropdowns, lists
│   └── category/            Skill category management components
├── tracker/                 Reserved for tracker-specific components
└── util/                    Shared generic components
```

The larger list features use a compound-component style. For example, `components/project/Projects.tsx` provides `ProjectsContext` and exposes children through:

```tsx
<Projects>
    <Projects.FilterPanel />
    <Projects.ProjectItems />
</Projects>
```

The exact children used depend on the page. The home page renders only project items, while the full projects page also renders filtering controls. Skills and experiences follow similar structural ideas with their own contexts.

### Shared components

Important shared components in `components/util`:

- `InlineError` — renders operational errors in the DOM, optionally with a reload button.
- `MarkdownEditor` — markdown textarea with editor, preview, or side-by-side modes.
- `DynamicIcon` and `IconPicker` — render and select icons from the shared icon map.
- `BackBtn` — shared navigation back button.
- `SelectableDropdownItem` — shared dropdown item primitive.

## Contexts

### `AuthContext`

`src/context/AuthContext.tsx` stores the authenticated user and session loading state.

On application mount it calls `getMe()` to restore the session from cookies. It exposes:

- `user` — current user or `null`.
- `loading` — whether session restoration is still running.
- `setUser` — used after login or user state changes.
- `logout` — calls the logout API and clears local user state.

Use `useAuth()` to consume it. The provider is mounted once in `App.tsx`.

### `TrackerContext`

`src/context/TrackerContext.tsx` manages anonymous visitor tracking data in local storage.

It tracks three related pieces:

- `session` — a UUID valid for one hour.
- `history` — pages already tracked during the current session.
- `source` — the original visit source, usually read from the `vf` URL query parameter.

The provider initializes these values before rendering children. `saveVisitedPage(page)` records that a page was already tracked so revisits or remounts do not duplicate the same page visit in one session.

The exported hook is currently named `useTrucker()` even though it consumes tracker context.

## Hooks

### `useFileUploader`

`src/hooks/useFileUploader.ts` is the generic single-file uploader used for files that can be uploaded in one direct `PUT` request. It is currently used for:

- Project cover pictures.
- Project video thumbnails.
- Experience certificates.
- Education certificates.

The hook accepts feature-specific behavior through arguments:

- `getSignedUrl(contentType)` — backend request that returns the presigned URL, object name, and final content type.
- `uploadFile(url, file, contentType)` — feature-specific direct upload helper.
- `isSupportedFileType(type)` — validates the browser MIME type.
- `supportedTypes()` — returns user-facing type labels for error messages.
- `message` — Ant Design message instance.

The upload flow is:

1. Ant Design `Upload` calls `handleFileBeforeUpload`.
2. The hook stores the selected file locally and returns `false`, preventing Ant Design from uploading automatically.
3. When the form is submitted, the caller invokes `upload()`.
4. The hook validates that a file exists and that its MIME type is supported.
5. It requests a presigned URL from the backend.
6. It uploads the file directly to object storage with `uploadFile`.
7. It returns the object name to the caller.
8. The caller sends that object name in the create/update/attach request.

`fileObjectNameRef` caches a successful object upload. If the file reached object storage but the later create/update request fails, submitting again does not upload the same bytes twice.

The hook returns the file state, Ant Design file list, upload handlers, submitting state, `upload()`, and `fileError`. Errors are both shown through Ant Design messages and kept in state so callers can render them inline when needed.

### `useVideoUploader`

`src/hooks/useVideoUploader.ts` implements the multipart video upload flow documented in `__context__/api-doc/upload-update-project-video.md`.

It is used by:

- `pages/ProjectCreation.tsx` when creating a project with an optional video.
- `components/project/UpdateProjectVideoForm.tsx` when attaching or replacing a video.

The hook is specialized for project videos rather than generic files. It uses the project API functions directly:

- `initiateVideoUpload`
- `getVideoPartsSignedUrls`
- `completeVideoUpload`

Important constants:

- `CHUNK_SIZE` is 15 MiB per part, safely above the R2 minimum part size.
- `CONCURRENCY` is 5, so at most five parts upload at the same time.

The full upload flow is:

1. `handleVideoBeforeUpload` stores the selected video locally and prevents Ant Design from uploading automatically.
2. `upload()` validates that a video exists and that its type is MP4, WebM, or QuickTime.
3. The hook starts a backend multipart session and stores the returned `uploadId` and `objectName` in `sessionRef`.
4. It calculates the total part count from the video size.
5. It initializes `pendingPartNumbersRef` with every 1-based part number.
6. For pending parts, it requests presigned part URLs from the backend.
7. It slices the matching byte range out of the local `File` object.
8. It uploads chunks directly to R2 in concurrency-limited batches using a bare Axios `PUT`.
9. Every successful R2 response contributes an ETag and part number to `completedPartsRef`.
10. Failed parts receive one automatic second pass with freshly signed URLs.
11. If parts are still missing, the hook marks `needsRetry` and stops without losing the session.
12. When all parts are uploaded, the hook sorts the ETag list and calls `completeVideoUpload`.
13. The backend returns the final object name, which is cached in `completedObjectNameRef`.
14. The caller attaches that object name to the project or includes it in project creation.

The most important implementation detail is that the upload is resumable while the hook instance stays mounted:

- `sessionRef` preserves the multipart session.
- `completedPartsRef` remembers successful ETags.
- `pendingPartNumbersRef` is always rewritten to the parts still missing.
- `retry()` uploads only pending parts instead of starting over.
- `completedObjectNameRef` prevents re-uploading after the multipart upload has already completed but a later request fails.

This is not persistent resumability across a browser refresh. The video `File` object and ETags live in memory, so leaving or refreshing the page loses the client-side upload state.

`handleVideoRemove` clears the file and all upload progress refs. Selecting a different video also resets previous progress before storing the new file.

The hook returns `submittingVideo`, file state, Ant Design file list handlers, `upload()`, `retry()`, `needsRetry`, and `videoError`. Callers use `needsRetry` to show a retry action after an interrupted multipart upload.

### `useTrackPage`

`src/hooks/useTrackPage.ts` deduplicates page tracking. It waits for authentication restoration, skips tracking for authenticated users, checks whether the page already exists in tracker history, saves the page locally, then calls the provided fire-and-forget tracker function.

This prevents duplicate events caused by React remounts or repeated renders within the same anonymous session.

### `useTopViewport`

`src/hooks/useTopViewport.ts` observes an element with `IntersectionObserver` and invokes callbacks when the element enters or leaves the top viewport boundary. It is intended for viewport-dependent layout behavior where normal sticky positioning is not suitable.

## Styling and theme

`src/index.css` imports Tailwind CSS v4 and defines the palette as CSS variables.

Light mode variables are declared on `html`. Dark mode overrides are declared on `html.dark`. Tailwind exposes these variables through the `@theme` block, so classes such as `text-primary`, `bg-light-secondary`, and `border-highlight` use the active theme values.

The main variables are:

- `--color-primary`, `--color-primary-lighter`, `--color-primary-lighteset`
- `--color-secondary`, `--color-secondary-lighter`
- `--color-light`, `--color-light-highlight`, `--color-highlight`
- `--color-light-secondary`, `--color-light-thirdary`

Ant Design components are generally customized with local `ConfigProvider` component tokens plus Tailwind classes. Global application theme behavior is controlled by the CSS variables rather than relying only on Ant Design's theme system.

`components/portfolio/ThemeToggle.tsx` exists, but its usage in `pages/Portfolio.tsx` is currently commented out.

## Utilities

`src/util` contains small shared helpers:

- `formatDateRange.ts` — formats experience dates as month/year ranges and handles `Present`.
- `iconMap.ts` — maps stored icon names to `react-icons` components and provides a fallback icon.
- `markdownComponents.tsx` — shared `react-markdown` component overrides for consistent themed rendering.

`MarkdownEditor` uses `markdownComponents` for preview, and detail pages use the same overrides when rendering stored markdown.

## Data and error-handling pattern

Feature item components generally follow this pattern:

1. Keep loaded data in state and refs when pagination or request cancellation needs it.
2. Call feature API functions rather than raw HTTP clients.
3. Check every formatted backend response with `isApiError`.
4. Log details to the console for debugging.
5. Show backend `message` values through Ant Design messages when appropriate.
6. Render operational failures with `InlineError` so the user can still see the error in the page.
7. Use loading overlays for list/card sections so already-loaded content remains visible but interaction is blocked.
8. Use refs such as `loadingRef` around infinite scrolling to prevent duplicate overlapping requests.

Forms use Ant Design validation where possible. Non-form operational errors still follow the inline-error pattern.

## Media upload architecture summary

There are two distinct upload paths:

- Small single files use `useFileUploader`: one presigned URL, one direct `PUT`, then attach/include the object name.
- Large videos use `useVideoUploader`: multipart session, many presigned part URLs, direct concurrent part uploads, completion request, then attach/include the object name.

In both cases file bytes do not pass through the backend API. The backend only creates signed upload targets and stores the final object names after the client-side upload succeeds.
