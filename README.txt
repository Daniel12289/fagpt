FABLOCK AI — Vercel frontend
==============================

Files:
- index.html
- api/chat.js
- vercel.json

Deploy:
1. Extract this ZIP.
2. Upload the THREE files/folder structure to the ROOT of the existing Vercel project for fagpt.vercel.app.
3. Keep the api folder containing chat.js.
4. In Vercel → Project → Settings → Environment Variables, make sure FABLOCK_PROXY_SECRET is set to the SAME secret already configured in the Floot backend. Do not put the secret in index.html or share it publicly.
5. Redeploy the Vercel project.

Backend:
https://fabaibackend.floot.app
Model: openai/gpt-oss-20b through Groq only.
Hugging Face is not used by this frontend.

The API function proxies requests server-side so the secret is never exposed in browser JavaScript.
