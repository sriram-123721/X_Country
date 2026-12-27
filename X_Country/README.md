# XCountry — Country Flags Display

XCountry is a small React application that fetches country data and displays each country's flag with its name. The page is built around a responsive card grid: seven columns on wide screens, four on medium screens, and two on narrow screens.

## Run the project

Run these commands from the `X_Country` project folder:

```bash
npm install
npm run dev
```

Vite prints a local URL in the terminal. Open that URL in a browser to use the app.

Useful project scripts:

```bash
npm run build   # create a production build in dist/
npm run lint    # check the source with Oxlint
npm run preview # serve the production build locally
```

## Implementation approach

The app gets its data from Crio's country API instead of storing a separate hard-coded country list:

```text
https://xcountries-backend.labs.crio.do/all
```

The API returns an array of objects with fields including `name`, `flag`, and `abbr`. Each object becomes one card. The `name` is displayed as text; the `flag` URL is used as the image source. The abbreviation is not required by this interface.

The app follows a simple fetch-and-render flow:

1. React mounts `App`.
2. An effect starts a request to the countries API.
3. The component shows a loading message while waiting.
4. On success, the returned country array is saved in state and rendered as cards.
5. On failure, the error is logged and a visible error message replaces the grid.

There is no search box or other user-entered field in this version: the task's requested interface is the country/flag grid.

## Code walkthrough

### `src/main.jsx` — application entry point

This file imports the global stylesheet and `App`, looks up the page's `#root` element, then mounts the React component tree with `createRoot`. `<StrictMode>` is enabled for development checks. It does not contain the country-fetching or card-rendering logic; that belongs to `App`.

### `src/App.jsx` — data, state, and rendering

**Imports and endpoint**

- `useState` holds the fetched countries and the request status.
- `useEffect` starts the request after the component mounts.
- `COUNTRIES_API` keeps the endpoint in one named constant rather than repeating the URL.
- `App.css` is imported here so the component's layout styles are bundled with it.

**State**

- `countries` starts as an empty array and receives the API response.
- `loading` starts as `true`; it becomes `false` after the request finishes.
- `error` starts as an empty string and holds a readable message if the request fails.

**Request lifecycle**

The effect creates an `AbortController` and passes its `signal` to `fetch`. If the component is unmounted while the request is in flight, the effect's cleanup function aborts it. This avoids updating a component that is no longer mounted. It also keeps development-only effect re-runs from leaving stale requests behind.

Inside `fetchCountries`:

1. `fetch` requests the endpoint.
2. `response.ok` is checked because `fetch` does not reject automatically for HTTP error statuses. A non-success status is converted into an `Error`.
3. `response.json()` parses the response body, and `setCountries(data)` stores the array for rendering.
4. The `catch` block ignores an error if the request was intentionally aborted. Other errors are reported with `console.error('Error fetching data: ', fetchError)` and copied into the visible error state. This preserves the task's required console error prefix.
5. The `finally` block clears the loading state whether the request succeeded or failed, except after an abort.

**Render states**

The component checks states in order:

- While `loading` is true, it returns a `role="status"` message.
- If a request error exists, it returns the message with `role="alert"`.
- Otherwise, it maps the country array into an unordered list of cards.

Each card shows an `<img>` using the API's `flag` URL and a text label using `name`. The image `alt` text is formed as `"<country name> flag"` so the flag has an accessible description. The key includes both the name and its index because the API may contain repeated country names; this keeps React list keys unique.

### `src/App.css` — grid and card presentation

- `.country-app` provides consistent page padding.
- `.country-grid` uses CSS Grid with seven equal-width columns on desktop and a 12px gap.
- `.country-card` uses a vertical flex layout to center the flag and name inside a bordered, rounded card.
- `.country-flag` constrains images to a 64px square while `object-fit: contain` keeps flags with different aspect ratios from being stretched or cropped.
- `.country-name` uses bold serif text, centered under the flag, and can wrap for long country names.
- The media query at `900px` changes the grid to four columns; the one at `560px` changes it to two columns and reduces outer padding and gaps.
- Loading and error messages have their own styles; errors are colored red for visibility.

### `src/index.css` — global page defaults

The global stylesheet establishes a white background, base font and text-rendering rules, applies `box-sizing: border-box` consistently, removes the browser's default body margin, and lets `#root` fill the viewport. These defaults allow the app grid to use the full available width without the Vite starter page's centered, fixed-width layout.

## Validation

The project can be checked with:

```bash
npm run build
npm run lint
```

The build checks that Vite can bundle the app for production; the lint command runs Oxlint against the project source.
