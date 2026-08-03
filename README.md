# RealKudu Launch Log

A 45-day daily task tracker for shipping the RealKudu backend + app, styled as a
site diary / blueprint log. Pure static HTML/CSS/JS — no build step, no backend.

## Deploy to Render (2 minutes)

1. Push this folder to its own GitHub repo (or a `launch-log/` folder in an
   existing one).
2. In the Render dashboard: **New → Static Site**.
3. Connect the repo. Leave **Build Command** empty and set
   **Publish Directory** to `.` (or `launch-log` if nested).
4. Click **Create Static Site**. Render gives you a `*.onrender.com` URL —
   that's it, no environment variables or server needed.

`render.yaml` is included if you'd rather use Render's Blueprint deploy
(New → Blueprint → point at this repo).

## Notes

- Task checkmarks save to `localStorage` in whichever browser you view it
  from — they don't sync across devices. Reload on the same phone/laptop
  and your progress is still there.
- The countdown and "Today" highlight are computed live against the dates
  in `script.js` (`START_DATE` / `LAUNCH_DATE`), so the page stays accurate
  as days pass — no need to regenerate it.
- To change the launch date or edit any day's tasks, edit the `DAYS` array
  at the top of `script.js`.
# launch_tracker
