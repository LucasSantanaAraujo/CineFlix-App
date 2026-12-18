<div align="center">

<img src="./assets/icon.png" width="110" alt="CineFlix"/>

# CineFlix

**A cross-platform mobile app for discovering, searching and organising films.**

Built with React Native and Expo, with a live catalogue from the TMDB API and
user profiles, watchlists and reviews stored in Supabase.

<p>
<img src="https://img.shields.io/badge/React_Native-0.81-61DAFB?style=flat-square&logo=react&logoColor=white" alt="React Native"/>
<img src="https://img.shields.io/badge/Expo-54-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo"/>
<img src="https://img.shields.io/badge/Supabase-Postgres-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase"/>
<img src="https://img.shields.io/badge/TMDB-API-01B4E4?style=flat-square&logo=themoviedatabase&logoColor=white" alt="TMDB"/>
<img src="https://img.shields.io/badge/Jest-tests-C21325?style=flat-square&logo=jest&logoColor=white" alt="Jest"/>
</p>

</div>

---

## Table of contents

- [About the project](#about-the-project)
- [Screens](#screens)
- [Features](#features)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Database](#database)
- [Getting started](#getting-started)
- [Tests](#tests)
- [Project structure](#project-structure)
- [Known limitations](#known-limitations)
- [Licence](#licence)

---

## About the project

CineFlix started as a coursework project for the Mobile Systems and Application
Development unit of the BSc in Telecommunications and Informatics Engineering at
ISEP (Instituto Superior de Engenharia do Porto).

The app works as a pocket cinema catalogue: it pulls lists from The Movie
Database to show what is trending, what is coming out and what is best rated,
lets you search for any title or actor, and lets a user save films to a personal
watchlist and publish star-rated reviews.

It runs on Android, iOS and the web from a single codebase, thanks to Expo.

---

## Screens

<div align="center">

### Authentication

| Login | Sign up |
|:---:|:---:|
| <img src="./docs/screenshots/01-login.png" width="250"/> | <img src="./docs/screenshots/02-signup.png" width="250"/> |
| Sign in with a unique username | Register a new profile in the database |

### Catalogue

| Home | Categories |
|:---:|:---:|
| <img src="./docs/screenshots/03-home.png" width="250"/> | <img src="./docs/screenshots/04-home-categories.png" width="250"/> |
| Trending carousel, upcoming releases and top rated | Horizontal lists for action, comedy and horror |

### Search

| Empty state | As you type | Full title |
|:---:|:---:|:---:|
| <img src="./docs/screenshots/13-search.png" width="220"/> | <img src="./docs/screenshots/14-search-typing.png" width="220"/> | <img src="./docs/screenshots/15-search-results.png" width="220"/> |
| Prompt to search, or shake the device for a suggestion | Results start arriving from the third character typed | Matches narrow down once the full title is entered |

### Shake to suggest

| Picking | Suggestion |
|:---:|:---:|
| <img src="./docs/screenshots/16-shake-loading.png" width="250"/> | <img src="./docs/screenshots/17-shake-suggestion.png" width="250"/> |
| A shake on the search screen starts a random pick | The card opens the film, and another shake draws again |

### Film detail

| Details | Saved to watchlist | Cast and similar |
|:---:|:---:|:---:|
| <img src="./docs/screenshots/05-movie.png" width="220"/> | <img src="./docs/screenshots/06-movie-watchlist.png" width="220"/> | <img src="./docs/screenshots/07-movie-cast.png" width="220"/> |
| Poster, rating, runtime, genres and synopsis | The heart marks saved films | Main cast and related suggestions |

### Reviews

| Posting a review | Film reviews |
|:---:|:---:|
| <img src="./docs/screenshots/08-review-form.png" width="250"/> | <img src="./docs/screenshots/09-reviews.png" width="250"/> |
| One to five stars plus a comment | Comments from every user, with deletion of your own |

### People and profile

| Actor profile | Filmography | User profile |
|:---:|:---:|:---:|
| <img src="./docs/screenshots/10-person.png" width="220"/> | <img src="./docs/screenshots/11-person-filmography.png" width="220"/> | <img src="./docs/screenshots/12-profile.png" width="220"/> |
| Photo, personal details and biography | Films they appeared in | Personal watchlist and sign out |

| Signing out |
|:---:|
| <img src="./docs/screenshots/18-logout.png" width="250"/> |
| Leaving the session clears the watchlist from memory and resets the stack |

</div>

---

## Features

**Film catalogue**
- Trending carousel on the home screen
- Horizontal lists by category: upcoming releases, top rated, action, comedy and horror
- Detail page with poster, synopsis, release date, runtime, genres and production status
- Full cast, with navigation to each actor's profile
- Similar film suggestions

**Search**
- Live title search, debounced to cut down on API calls
- Grid of results with poster and title
- Shake the device for a random film suggestion, drawn from the trending and top rated lists

**Profiles and watchlist**
- Profile creation with a unique username enforced at the database level
- Personal watchlist persisted in Supabase and loaded at sign in
- Add and remove films straight from the detail page

**Reviews**
- Post a rating from one to five stars along with a comment
- See reviews from every user, per film
- Delete only your own reviews

**Device features**
- Camera access for the profile photo
- Accelerometer for the shake-to-suggest gesture
- Profile image stored locally per user with AsyncStorage

---

## Architecture

Global state is handled with React's Context API combined with the `useReducer`
hook, a pattern close to Redux but without the external dependency. Every action
lives in `store/actions.js` and a single reducer in `store/index.js` holds all
state transitions.

```
┌─────────────────────────────────────────────┐
│                  Screens                    │
│   Home · Search · Movie · Person · Profile  │
└──────────────────┬──────────────────────────┘
                   │  useContext / dispatch
┌──────────────────▼──────────────────────────┐
│          AppContext + useReducer            │
│   trending · watchlist · user · reviews …   │
└────────┬───────────────────────┬────────────┘
         │                       │
┌────────▼─────────┐   ┌─────────▼───────────┐
│   api/MovieDB    │   │    lib/supabase     │
│  axios  ·  TMDB  │   │  supabase-js · PG   │
└──────────────────┘   └─────────────────────┘
```

Navigation combines a stack navigator for the authentication flow and the detail
pages with a bottom tab navigator for the three main sections after sign in.

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | React Native 0.81 with Expo 54 |
| Language | JavaScript (ES2022) |
| Navigation | React Navigation 7 — native stack and bottom tabs |
| State | Context API with useReducer |
| HTTP client | Axios |
| Backend | Supabase (PostgreSQL) |
| External API | The Movie Database (TMDB) |
| Local storage | AsyncStorage |
| Animations | React Native Reanimated |
| Icons | React Native Heroicons |
| Testing | Jest with jest-expo and Testing Library |

---

## Database

Three tables in Supabase:

```sql
create table users (
  id          bigint generated by default as identity primary key,
  username    text unique not null,
  created_at  timestamptz default now()
);

create table watchlist (
  id          bigint generated by default as identity primary key,
  user_id     bigint references users(id) on delete cascade,
  movie_id    bigint not null,
  title       text,
  poster_path text,
  created_at  timestamptz default now()
);

create table reviews (
  id          bigint generated by default as identity primary key,
  user_id     bigint references users(id) on delete cascade,
  username    text,
  movie_id    bigint not null,
  rating      smallint check (rating between 1 and 5),
  comment     text,
  created_at  timestamptz default now()
);
```

Row Level Security is enabled on all three tables. Since the app has no
authentication, the policies are intentionally permissive:

```sql
create policy "demo_users_all"
  on users     for all to anon using (true) with check (true);

create policy "demo_watchlist_all"
  on watchlist for all to anon using (true) with check (true);

create policy "demo_reviews_all"
  on reviews   for all to anon using (true) with check (true);
```

---

## Getting started

### Prerequisites

- Node.js 20 or later
- An Android emulator, an iOS simulator, or Expo Go on your phone
  (see the note on Expo Go below)
- A TMDB API key — free at [themoviedb.org](https://www.themoviedb.org/settings/api)
- A Supabase project with the three tables above

### Installation

```bash
git clone https://github.com/LucasSantanaAraujo/CineFlix-App.git
cd CineFlix-App
npm install
```

### Environment variables

Copy the example file and fill in your own credentials:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_TMDB_API_KEY=your_tmdb_key
EXPO_PUBLIC_SUPABASE_URL=https://your_project.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

> **A note on security.** In Expo, variables prefixed with `EXPO_PUBLIC_` are
> bundled into the app and are therefore visible to anyone who decompiles it.
> The Supabase publishable key is designed to be public — what actually protects
> the data are the Row Level Security policies configured server-side, not
> hiding the key. The secret key (`sb_secret_...`) must never be used in a client
> application.

### Running

```bash
npm start        # Expo with QR code
npm run android  # Android emulator
npm run ios      # iOS simulator
npm run web      # browser
```

### A note on Expo Go

This project targets Expo SDK 54. Each build of Expo Go bundles a single SDK
version, and the builds published on the App Store and Google Play always track
the latest one, so a recent Expo Go will refuse to open the project with an
"incompatible version" error.

On an Android device, an Android emulator or an iOS simulator, install the
matching build from [expo.dev/go](https://expo.dev/go) by selecting SDK 54 and
your platform; running `npm start` and pressing `a` normally handles this for
you. A physical iPhone cannot install an older Expo Go, so an emulator or a
development build is the way to run the project there.

### Notes on running in the browser

The app targets mobile, and two features depend on hardware the browser may not
expose. Both degrade gracefully rather than breaking the screen:

- **Shake to suggest** needs an accelerometer. On a desktop browser the sensor is
  unavailable, so the gesture is skipped and the search screen works as normal.
- **Confirmation dialogs** fall back to the browser's own dialog, because React
  Native's `Alert` has no implementation in `react-native-web`.

For the full experience, run the app on a device.

---

## Tests

The suite covers the API calls, how the endpoints are built and the reducer
transitions.

```bash
npm test
```

```
__tests__/apiCalls.test.js   TMDB calls, including the network failure path
__tests__/endpoints.test.js  image URL helpers and the API base URL
store/reducer.test.js        reducer state transitions
```

---

## Project structure

```
CineFlix/
├── api/            TMDB access layer (axios)
├── assets/         Icons, splash screen and static images
├── components/     Reusable components (MovieList, Cast, Loading…)
├── constants/      API key read from the environment
├── docs/           Screenshots used in this README
├── lib/            Supabase client
├── navigation/     Stack and bottom tabs
├── screens/        One file per screen
├── store/          Context API, reducer and actions
├── theme/          Colour palette and shared styles
└── __tests__/      Jest tests
```

---

## Known limitations

This is an academic project, and some parts are deliberately unfinished:

- **No real authentication.** Sign in only checks whether the username exists in
  the table. There is no password, no session and no identity verification.
- **No server-side authorisation.** Row Level Security is enabled, but the
  policies are fully permissive because there is no authenticated user to scope
  them to.
- The profile photo stays on the device and is not synchronised.
- Neither the film lists nor the search results are paginated.

---

## Licence

Academic project, published for demonstration and learning purposes.

Film data is provided by [The Movie Database](https://www.themoviedb.org/) API.
This product uses the TMDB API but is not endorsed or certified by TMDB.
