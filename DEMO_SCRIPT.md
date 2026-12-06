# Demo video checklist (aim for 4–6 minutes)

Record your screen (OBS, Loom or the built-in recorder) with the backend and frontend
running after `npm run seed`.

1. **Intro (15s)** – project name, MERN stack, Vite frontend, ES modules.
2. **Home page (40s)** – header, toggle the sidebar with the hamburger (full ↔ mini),
   scroll the grid, point out title / thumbnail / channel / views on a card.
3. **Filters and search (40s)** – click 3–4 category chips (Music, Programming, Nature…),
   then search "react" in the header; combine with a category.
4. **Register (40s)** – Sign in → Create account. Submit empty form to show the errors,
   then a bad email and a short password, then valid data → redirected to sign in.
5. **Sign in (15s)** – sign in with the new account; name appears in the header.
6. **Create channel (30s)** – avatar menu → Create a channel → fill in form.
7. **Video CRUD (60s)** – Upload video (paste a YouTube link, thumbnail auto-fills,
   choose *Other* → a new category), show it on the home page under the new filter chip,
   edit its title, delete another video.
8. **Watch page (60s)** – play a video, like → dislike → remove vote, subscribe,
   add a comment, edit it, delete it. Refresh the page to show it is saved in MongoDB.
9. **Responsive (30s)** – open DevTools device toolbar: phone and tablet layouts,
   drawer sidebar, mobile search.
10. **Code tour (30s, optional)** – folder structure, a route, a model, MongoDB Compass
    showing the users / channels / videos / comments collections.
