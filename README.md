# Charlton Path's Boot

Create a modern, mobile-first web application for my 6-a-side football team named "CHARLTON PATHETIC". The core purpose of the website is to display our team's fixture/results data fetched from our official league website, alongside a simple, custom system to track and display our internal goal-scorer statistics.

1. Web Scraping / Data Integration: - The website needs to dynamically fetch, parse, and display the current results and upcoming fixtures for 'CHARLTON PATHETIC' from this league URL: https://footballmundial.com/info/leagues/11903 - Design a clean "Fixtures & Results" UI component showing the game dates, opponent names, and match outcomes/scores as listed on that page.

2. Custom Goal Tracker (The Golden Boot): - Create a standalone "Top Scorers" leaderboard table. - Each row should show the Player's Name and their total number of Goals Scored. - The table should automatically sort in descending order (highest goal scorer at the top). - Have a call-out box that shows the current top goalscorer

3. UX/design: Ensure it is mobile friendly. Include a Badge that is a rendition of the actal Charlton Athletic badge.

4. Admin Panel (For Logging Goals): I need to connect google sheets To show you the goalscorers. Can you connect to google sheets?

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://charlton-path-stats.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/087c126a-5625-4017-a63e-0f17209d9fbb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
