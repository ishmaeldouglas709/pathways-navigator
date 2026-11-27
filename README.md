# Pathways: Skilled Refugee Talent Navigator

AI navigator that turns a skilled refugee's background into a step-by-step pathway across three tracks: Credential Recognition (SDG 4, 8), Legal and Financial Access (SDG 8, 10, 16), and Local Experience and Networks (SDG 8, 10, 17). Three specialist agents run in parallel; an Orchestrator merges their output. Powered by Google Gemini.

## Run
1. npm install
2. cp .env.example .env and set GEMINI_API_KEY (free key: https://aistudio.google.com/apikey)
3. npm run dev

Deploy: push to GitHub and import into Vercel. Add GEMINI_API_KEY in project settings.

Privacy: do not enter names, ID numbers or contact details. Output is general guidance, not legal advice.
