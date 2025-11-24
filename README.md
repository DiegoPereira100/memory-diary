# Memory Diary

[![React Native](https://img.shields.io/badge/React%20Native-0.76-61DAFB?logo=react&logoColor=white)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-54.0-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Status](https://img.shields.io/badge/Status-Prototype-FFA500)]()
[![License](https://img.shields.io/badge/License-MIT-green)](./LICENSE)

> A React Native application designed to capture moments: take a photo, automatically register the location, and schedule a reminder to revisit the memory.

## Overview

**Memory Diary** is a cross-platform mobile application built with Expo (SDK 54) that transforms how you capture and revisit your life's moments. The app seamlessly integrates the device's camera, geolocation, and calendar into a single flow.

The goal is to allow users to capture a memory (photo), instantly associate the location where it happened, and create a calendar event to remind them to look back on that specific moment in the future.

## The Challenge

In our daily lives, we often struggle with how we store and recall memories:

- **Digital Clutter**: Photos get lost in the camera roll without context or dates.
- **Forgotten Context**: We often forget exactly where or why a specific photo was taken.
- **Lack of Reflection**: We capture thousands of images but rarely schedule time to look back and appreciate them.
- **Fragmented Data**: Location data, images, and personal notes are often scattered across different apps.

## The Solution

Our application addresses these issues by providing:

- **Flexible Authentication**: Choose between Local Mode (total privacy on the device) or Remote Mode (integration with simulated APIs).
- **Integrated Flow**: Camera, GPS, and Calendar work together in a single "Capture" screen.
- **Smart Scheduling**: Automatic creation of events in the device's native calendar ("Memory Diary").
- **Visual History**: A dashboard summarizing recent entries, including mood tracking and location data.
- **Contextual Details**: Every memory includes the photo, the map location, and how you felt at that moment.

## Tech Stack

| Technology | Purpose | Version |
|------------|---------|---------|
| [React Native](https://reactnative.dev/) | Mobile Framework | 0.76 |
| [Expo](https://expo.dev/) | Development Platform | 54.0.25 |
| [React Navigation](https://reactnavigation.org/) | Navigation | 6.x |
| [Expo Camera](https://docs.expo.dev/versions/latest/sdk/camera/) | Image Capture | Latest |
| [Expo Location](https://docs.expo.dev/versions/latest/sdk/location/) | Geolocation | Latest |
| [Expo Calendar](https://docs.expo.dev/versions/latest/sdk/calendar/) | Calendar Integration | Latest |
| [TypeScript](https://www.typescriptlang.org/) | Static Typing | 5.0+ |
| [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) | Local Persistence | Latest |

## Project Structure

The project follows a scalable structure focused on TypeScript and reusable services:

```

├── .expo/
├── .vscode/
├── src/                  # Main source code
│   ├── components/       # Reusable UI components
│   │   ├── MissionCard.ts
│   │   ├── ObservationCard.tsx
│   │   ├── PrimaryButton.tsx
│   │   ├── ResourceBadge.tsx
│   │   └── StorageModeToggle.tsx
│   ├── context/          # Global state management
│   │   └── AppContext.tsx
│   ├── navigation/       # Navigation configuration
│   │   ├── RootNavigator.tsx
│   │   └── types.ts
│   ├── screens/          # Application screens
│   │   ├── CaptureScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── DiaryScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── MissionsScreen.ts
│   │   └── RegisterScreen.tsx
│   ├── services/         # Business logic & integrations
│   │   ├── authService.ts
│   │   ├── calendarService.ts
│   │   ├── locationService.ts
│   │   ├── missionService.ts
│   │   └── observationService.ts
│   ├── theme/            # Centralized styling
│   │   ├── colors.ts
│   │   └── index.ts
│   ├── types/            # TypeScript definitions
│   │   └── index.ts
│   └── utils/            # Helper functions
│       └── formatters.ts
├── .gitignore
├── app.json              # Expo configuration
├── App.tsx               # Entry point
└── babel.config.js

```

## Quick Start

### Prerequisites

- Node.js 18+
- Expo CLI installed
- Physical Device (recommended for testing Camera/GPS) or Simulator

### Installation

1. **Clone the repository**
   ```bash
   git clone [https://github.com/DiegoPereira100/diario-recordacoes.git](https://github.com/DiegoPereira100/diario-recordacoes.git)
   cd diario-recordacoes

2. **Install dependencies**
   npm install 

3. **Start the Project**
   npm run start
   # Or for specific platforms:
   npm run android
   npm run ios