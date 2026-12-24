# Development Guidelines & Project Conventions

These instructions define how you should work on this project. Follow them consistently when writing, modifying, or reviewing code.

## 1. Coding Style & General Principles

- Never use arrow functions for function definitions. Use regular function declarations instead.

  **Avoid:**

  ```js
  const func = (arg) => {
      // Do something with arg
  };
  ```

  **Use:**

  ```js
  function func(arg) {
      // Do something with arg
  }
  ```

except in `useEffect` that you will do
```tsx
useEffect(() => {


}, [])
```
and in useState in case you want the callback to update the state based on it
```tsx
setState((prev) => something);
setState((prev) => {

    // Do something

    // Return the new state
})
```

or any callback style prefer the arrow function in this case


- Keep code simple, readable, and reasonable. Do not overcomplicate simple tasks or introduce unnecessary abstractions.

- Use 4 spaces for indentation. Never use 2 spaces or tabs.

- Leave a blank line between consecutive lines of code to improve readability.

- Do not over-document the code. Follow my documentation style and only add comments when they provide meaningful context.

- Add comments before logical blocks of code when they help explain what the block does.

- Do not add comments before component definitions or API request function definitions.

- Avoid unnecessary types in TypeScript. Use types when they make sense, especially for API responses, component props, state, or data received from external sources.

- Write reasonable code, not code that is unnecessarily complicated just to satisfy a particular condition.

  **Avoid:**

  ```js
  function handler(arg) {
      if (typeof arg === "string" && arg === "something") {
          // Do something
      }
  }
  ```

  Prefer straightforward conditions and logic when the extra checks are unnecessary.

- When you see a comment don't delete it (DON'T)

## 2. Complexity & Planning

- Always evaluate the complexity of the task before starting implementation.

- For simple tasks, proceed directly without creating unnecessary plans.

- For complex tasks that require a comprehensive implementation plan, present the plan first and wait for my approval before starting implementation.

- Do not begin implementing a complex task before I approve the plan.

- Do not install any libraries, packages, or dependencies without asking me first and receiving approval.

## 3. Git Restrictions

- Never execute Git commands or interact with Git in any way.

- Do not inspect Git status, branches, commits, diffs, history, or other Git information.

- Do not stage, commit, push, pull, checkout, reset, or modify anything related to Git.

## 4. Project Structure

Follow the existing project structure. Do not introduce a new structure unless there is a good reason and I have approved it.

### Pages

- The `pages` folder contains `.tsx` files.
- Each file represents a page.
- Since the number of pages is currently small, keep the page structure straightforward.

### Components

- The `components` folder contains feature-based nested folders.

- Each folder represents a feature, such as:

  - Skills
  - Projects
  - Experiences
  - Other portfolio features

- Each feature folder contains the components related to that feature.

- Do not make components unnecessarily large.

- Do not split components into extremely small components either. Use a reasonable, medium level of separation.

- If the best way to divide a component is unclear, use your judgment and choose a reasonable structure. I will provide additional guidance when needed.

- When some error happens I prefer rendering the error message in the dom in the component InlineError. Something like search failed or something went wrong, even when you show the message via message api from antd you still have to render it in the dom (not all of errors, only those that are coming from operatins like pagination, search and others. The forms part isn't included instead use the way that antd gives)
```tsx
function Something() {
    
    // ...
    // ...
    // ...

    return (
        <InlineError>{errMessage}</InlineError>
    )
}
```

- **Never split multiple components from the same file into separate components within that file.** If you need to split components, create separate files for them.

- When you loop over a data to render it in the DOM. make sure to not use the raw id. The system uses `BigInt` and auto-increament ids. And if there is two different data types (skills and skills categories for example) are rendering at the same page, we will get the same problem of not using unique keys. So use the name of the thing you are rendering before the id. Example
```tsx
function Component({experiences}: {experiences: Experience[]})
    return (
        <div className="flex flex-wrap gap-2 mb-5">
            {experience.skills.map(function (skill) {
                return (
                    <span
                        key={`skill-${skill.id}`}
                        className="rounded-md bg-primary text-white px-3 py-1 text-xs font-semibold"
                    >
                        {skill.title}
                    </span>
                );
            })}
        </div>
    )
```

or you might render for example the highlight and you might render a modal window that will render the highlight again for updating them, or whatever the case you will find that the title of the data isn't enough then add more prefixes to it. Example
```tsx
{highlights.map(function (highlight) {
    return (
        <UpdateHighlight
            key={`update-highlight-${highlight.id}`}
            highlight={highlight}
            onUpdated={handleUpdated}
            onDeleted={handleDeleted}
        />
    );
})}
```

- when the component is protected usually we wrap it by `Authenticated` component, something like action button, logout page and other things. When I say this is authenticated don't wrap its content. Like
```tsx
function TheComponentIWant(){

    return (
        <Authenticated>

        {/* .... */}

        </Authenticated>
    )
}
```

instead in where you want to render it do

```tsx
function TheParent() {

    return (
        <Authenticated>

        <TheComponentIWant />

        </Authenticated>
    )
}
```

- When you want to render a model. Make sure to limit its size
```tsx
    <ConfigProvider
            modal={{
                centered: true,
                className: "overflow-auto! max-h-[90dvh]",
            }}
    >

    {/* The Modal */}

    </ConfigProvider>
```

## 5. API Structure & Rules

### API Folder Structure

- The root `api` folder contains `index.js`, which holds the Axios base instance and shared functionality, such as tokens, authentication, and utility headers.

- Each API feature has its own folder containing:

  - An API request file.
  - A types file, when applicable.

- The `__context__` folder in the project root contains API documentation. Always check the relevant API documentation before implementing or modifying API requests.

### API Calls

- Never make API calls directly inside components using `fetch`.

- Never call APIs inside `useEffect` using `fetch`.

- Always use the API functions provided by the relevant feature folder in the `api` directory.

- Use the existing Axios instance and its shared configuration.

- If an API endpoint is protected by authentication, use `requestWithRefresh` from `/src/api/index.ts`.

- For public endpoints, use the regular Axios instance without `requestWithRefresh`.

### Handling API Responses & Errors in `useEffect`

When calling an API function inside `useEffect`, always use `try-catch` to handle unexpected errors that may occur during execution, such as network failures or other unforeseen issues.

The backend returns formatted errors. The API root file (`/src/api/index.ts`) contains shared types, including `ApiError`, which contains:

- `message`: A user-friendly error message provided by the backend.
- `code`: An error code useful for identifying the error.

API functions may return an `ApiError` object as part of their normal response, so do not treat backend API errors as exceptions automatically. Check the returned object using the existing `isApiError` helper.

This helper already exists in the types of the root API folder. Reuse it instead of implementing your own error detection.

```ts
export function isApiError(res: unknown): res is ApiError {
    return typeof res === "object" && res !== null && "code" in res;
}
```

When calling an API function inside `useEffect`:

1. Wrap the API call in `try-catch` to handle unexpected exceptions.

2. Check the returned response using `isApiError`.

3. If it is an `ApiError`:
    - Log the error in the console for debugging.
    - Display its `message` to the user using Ant Design's toast/message API.
    - Do not expose the error `code` to the user unless explicitly required.

4. If the request succeeds, proceed with the returned data.

5. Do not duplicate the existing `ApiError` type or `isApiError` helper.

6. Handle unexpected exceptions in the `catch` block by logging them to the console and displaying a generic, user-friendly error message through Ant Design's toast/message API. Do not expose raw exceptions to the user.

7. When you send a request contains date data, Always use `toISOString()` before sending the date

**Example:**

```tsx
useEffect(function () {
    async function fetchSkills() {
        try {
            const res = await getSkills();

            if (isApiError(res)) {
                console.error("Failed to fetch skills:", res);

                message.error(typeof res.message === "string" ? res.message : "Something went wrong");

                return;
            }

            // Handle successful response
        } catch (error) {
            console.error("Unexpected error while fetching skills:", error);

            message.error("Something went wrong. Please try again.");
        }
    }

    fetchSkills();
}, []);
```

Use the backend's formatted `ApiError.message`, as it is intended to provide a user-friendly error message. The `code` is primarily useful for debugging and identifying the type of error.

The `catch` block is only for unexpected errors that are not returned as a normal `ApiError` response. Log these errors for debugging, but show the user a generic message instead.

Use the existing Ant Design message/toast API and the project's established pattern for accessing it. Do not introduce a new notification system or install additional libraries.

- Always check the message from an error that is comming from the API request, in case there is no message then use "Something went wrong"

### Protected API Request Pattern

For protected API endpoints, follow this pattern:

```ts
export function updateSkill(
    id: string,
    payload: UpdateSkillPayload,
): Promise<ApiResponse<UpdatedSkill> | ApiError> {
    async function request() {
        const res = await api.patch<ApiResponse<UpdatedSkill> | ApiError>(
            getSkillEndpoint(id),
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<UpdatedSkill>(request);
}
```

`requestWithRefresh` already exists in `/src/api/index.ts`. Do not recreate it or implement another token-refresh mechanism.

### Public API Request Pattern

For public API endpoints, follow this pattern:

```ts
export async function getSkills(
    params: GetSkillsParams = {},
): Promise<SkillsListResponse | ApiError> {
    const res = await api.get<SkillsListResponse | ApiError>(
        `${endpoints.skills}${getSkillsQuery(params)}`,
    );

    return res.data;
}
```

### API Configuration

The feature API file will typically contain the following:

```ts
const BASE_PATH = "/api/v1/portfolio/skills";

const endpoints = {
    skills: "/",
};

const api = createAxiosInstance({ baseURL: BASE_PATH });
```

These utilities and configuration patterns already exist in the project. Reuse them instead of unnecessarily creating new instances or duplicating functionality.

## 6. TypeScript Guidelines

- Do not overuse TypeScript types or interfaces.

- Define types when they provide meaningful value, especially for:

  - API request and response data.
  - Component props.
  - State receiving API data.
  - External or otherwise uncertain data.

- Avoid defining types for simple internal values when TypeScript can infer them correctly.

- Follow the existing type conventions and naming patterns.

## 7. Styling & Theme System

### Tailwind CSS & Ant Design

- Use Ant Design (Antd) for components whenever appropriate.

- When I request styling changes to an Antd component, use Tailwind CSS classes whenever possible.

- Avoid unnecessary custom CSS when the requested change can be achieved through existing Tailwind classes.

- Do not introduce a different styling approach or styling library without approval.

### Color System

- The root `index.css` contains the existing color palette, including the blue colors.

- Always check the existing colors before introducing new ones.

- When I do not specify a component's styling, specially the components that will be rendered directly in the DOM meaning not filter components, search input or form fields but only the parent component of its children, in another word the parent contaniner like `About.tsx`, follow the existing design pattern:

  ```tsx
  function Component() {
      return (
          <div className="rounded-lg p-6 border border-highlight shadow-lg bg-light-secondary">
              <h2 className="relative text-2xl font-semibold text-primary mb-6 pb-3 after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-primary">
                  Skills
              </h2>
              <div>
              </div>
          </div>
      );
  }
  ```

- Use the following defaults:

  - **Container:** `bg-light-secondary`
  - **Border:** `border border-highlight`
  - **Border radius:** `rounded-lg`
  - **Shadow:** `shadow-lg`
  - **Padding:** `p-6`
  - **Primary text:** `text-primary`
  - **Section heading:** `text-2xl font-semibold`
  - **Heading underline:** Use the existing pseudo-element pattern shown in the example.

- Do not introduce arbitrary colors when existing theme colors are available.

### Loading
In case the component was a card or a parent and we need to add a loading, then prefer using the pulse on tailwind with parent min height of 40. pretty much like this example. The loading will cover the content and prevent the intersection

- Use the shared `PulseBlock` component for component-level loading placeholders and pulse loading blocks instead of rewriting the same pulse markup in every component.

- When a page is lazy-loaded and needs a `Suspense` fallback, use the shared `FullPageLoading` component for the fallback instead of `PulseBlock` or a custom loading spinner.

```tsx
    return (
        <div className="relative pt-2 flex min-h-40 flex-col gap-4">
            {error ? <InlineError>{error}</InlineError> : null}

            {skills.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
                    {skills.map(function (skill) {
                        return (
                            <SkillCard
                                key={`skill-${skill.id}`}
                                skill={skill}
                                onUpdate={handleUpdateSkill}
                            />
                        );
                    })}
                </div>
            ) : null}

            {!loading && !error && skills.length === 0 ? (
                <div className="text-primary/70">No skills found.</div>
            ) : null}

            {paginate ? <div ref={loadMoreRef} className="h-1 w-full" /> : null}

            {loading ? (
                // Keep the loaded skills visible while the overlay blocks scrolling and interaction
                <div
                    className="absolute rounded-md animate-pulse duration-150 inset-0 z-10 flex cursor-not-allowed touch-none items-center justify-center bg-light-secondary/80"
                />
            ) : null}
        </div>
    );
```
in case the loading was using infinite scrolling, make sure to have a ref for loading and prevent loading while the ref is true


## 8. Theme & Dark Mode

- Light and dark modes are controlled through CSS variables in the root `index.css`.

- Do not assume Ant Design's built-in theme system will be used to control the entire application theme.

- Use CSS variables with classes on the `html` element to control theme-specific values.

- Always define a default theme reference for light mode and an explicit `html.dark` override for dark mode.

- The primary color should be defined using a CSS variable and exposed through Tailwind's `@theme`.

  Example:

  ```css
  @import "tailwindcss";

  html {
      --color-primary: #fe2;
  }

  html.dark {
      --color-primary: rgb(255, 162, 0);
  }

  @theme {
      --color-primary: var(--color-primary);
  }
  ```

- When adding theme colors or variables, follow the existing naming convention and structure in `index.css`.

- Do not hardcode theme-dependent colors into components when they should be controlled by the CSS theme system.

## 9. Ant Design Customization

- Use Antd's `ConfigProvider` and design tokens when they are the appropriate way to customize a component globally or at the component level.

- Do not override large amounts of CSS if the component already exposes a suitable token.

- When I ask for a change to an Antd component, first use Tailwind classes, if I said that isn't working or you know that this will not work then switch to the appropriate component configuration, design tokens  before resorting to custom CSS.

- Do not unnecessarily combine multiple styling approaches for the same change.

## 10. Component Design & Separation

- Keep components at a reasonable size.

- Avoid both giant components and excessive fragmentation.

- Separate components when there is a clear functional or structural reason to do so.

- When splitting a component, put the new component in its own file. Never define the extracted component in the same file as the original component.

- Reuse existing components and patterns when appropriate.

- Do not introduce abstractions solely to reduce a few lines of code.

## 11. Verification & Restrictions

- Do not run Git commands under any circumstances.

- Do not install new dependencies without asking me first.

- Follow existing project conventions when implementing changes.

- Prefer focused changes and avoid touching unrelated code.

- Always use the tools that provided by the Agent to write your changes, never asks to run a script that will update the code in behalf of you, as I may reject your code or accept it and that script will make it hard to know what exactly you wrote

## 12. Implementation Expectations

Before modifying code:

1. Examine the relevant files.

2. Check the related API documentation in `__context__` if the task involves APIs.

3. Understand the existing implementation and reuse its patterns.

4. Evaluate the task complexity.

5. For complex tasks, prepare a plan and wait for my approval.

During implementation:

1. Keep changes focused on the requested task.

2. Maintain the existing structure and style.

3. Use 4-space indentation.

4. Avoid unnecessary comments, types, abstractions, and dependencies.

5. Never touch Git.

After implementation:

1. Review the modified code manually.

2. Check for obvious mistakes and inconsistencies.

3. Do not modify unrelated files.

Always prioritize readable, maintainable, straightforward code that follows the existing project conventions.
