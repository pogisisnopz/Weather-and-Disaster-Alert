# Weather & Disaster Alert Dashboard (Modern Version)

This project has been migrated from PHP/CodeIgniter to a modern **Next.js + Tailwind CSS + TypeScript** stack, optimized for performance and real-time updates.

## Features
- **Real-Time Weather**: Automatic background updates every 5 minutes.
- **Disaster Detection**: Smart detection of Typhoons, Storms, and Flood risks based on live data.
- **Interactive Map**: High-resolution satellite map with live cloud/rain radar.
- **PAGASA Bulletins**: Dedicated alerts page for nationwide disaster monitoring.
- **Responsive Design**: Built with Tailwind CSS for a premium, mobile-friendly experience.

## Tech Stack
- **Framework**: Next.js 15+ (App Router)
- **Styling**: Tailwind CSS 4
- **Maps**: Leaflet.js / React-Leaflet
- **Icons**: Lucide React
- **Icons Source**: OpenWeatherMap & Open-Meteo

## Getting Started
1. Install dependencies: `npm install`
2. Set up your `.env.local` with your `OPENWEATHER_API_KEY`.
3. Run the development server: `npm run dev`
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment on Vercel
1. Push this project to a GitHub repository.
2. Connect the repository to [Vercel](https://vercel.com).
3. Add your environment variables (API keys) in the Vercel dashboard.
4. Deploy!
