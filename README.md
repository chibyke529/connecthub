# ConnectHub starter

This is the first frontend milestone for the ConnectHub social app.

## What works in this starter
- Responsive social-media dashboard layout
- Demo feed with sample posts
- Publish a post locally in the browser
- Like and unlike posts
- Follow and unfollow sample people
- Demo chat interface (messages stay in this browser session)
- Explore, notifications, profile and settings screens

## What is not connected yet
There is no real account registration, shared database, cloud image storage, or real-time messaging yet. Those are the next milestones. Do not treat the demo chat or local posts as secure or as messages sent to other people.

## Run it in VS Code
1. Install Node.js (the LTS version) from https://nodejs.org/
2. Extract this ZIP file.
3. In VS Code, choose **File > Open Folder** and open the extracted `connecthub-starter` folder.
4. Open **Terminal > New Terminal**.
5. Run:

   ```bash
   npm install
   npm run dev
   ```

6. Open the local address Vite prints in the terminal (usually http://localhost:5173).

To stop the development server, click the terminal and press `Ctrl + C`.

## Next milestone
We will connect Supabase for real user accounts, profiles, posts and secure one-to-one messaging.
