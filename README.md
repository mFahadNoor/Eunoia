# Eunoia

Eunoia is a feature-rich productivity app built with React Native and Expo, designed to help users stay organized, focused, and intentional. It includes modules for notes, journaling, budgeting, and focus sessions—all integrated into a unified experience backed by Firebase.

## Preview
![Home](./img/home.jpg)
![Notes](./img/notes.jpg)
![Focus](./img/focus.jpg)

## Features

- **Notes Module** 
  Organize your thoughts with a smooth and fast note-taking interface. Includes support for favorites and full CRUD functionality.

- **Journal Module** 
  Log moods, track habits, and maintain a daily journal with an interactive calendar and statistics dashboard.

- **Focus Mode** 
  Start distraction-free sessions with timers, local notifications, session history, and optional target reminders.

- **Budget Tracker** 
  Manage bank accounts, transactions, recurring payments, and category-based spending with monthly and yearly summaries.

## Tech Stack

- React Native (Expo)
- Firebase Firestore (for real-time data sync)
- React Navigation & Expo Router
- Moti, Reanimated, and third-party libraries like ReactBits for animations

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Add all the required entries in `utils/firebase.ts`

3. Start the app

   ```bash
   npx expo start
   ```
