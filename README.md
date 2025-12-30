# Pastebin Lite

A simple pastebin application built with Next.js (App Router) and Vercel KV (Redis).

## Project Description
This application allows users to create text pastes that can optionally expire based on:
- **Time (TTL):** The paste is deleted after a set number of seconds.
- **View Count:** The paste becomes unavailable after being viewed a set number of times.

## How to Run Locally

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install