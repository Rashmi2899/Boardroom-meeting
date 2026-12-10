# BoardRoom 3D

Meeting & board decision management template. Frontend only, no login.
Stack: React 18, Vite, React Three Fiber, Drei, Framer Motion, React Router.

## Run
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # production build in dist/
    npm run preview

## Structure
    src/theme.js            3D colours (one place)
    src/modules.js          7 modules: path, title, blurb, floorY, lazy 3D model
    src/components/         Layout, ModelStage (Canvas wrapper), Reveal
    src/store/              BoardStore (state + localStorage), seed.js sample data
    src/utils/              time + meeting helpers (clash check)
    src/hooks/              reduced-motion, touch, in-view helpers
    src/models/             one 3D scene per module
    src/pages/              Landing, ModulePage
    src/pages/modules/      real module screens (Scheduling, Agenda so far)

## Add a new module
1. Create `src/models/MyModel.jsx`
2. Add one line in `src/modules.js`
3. Done: route, sidebar link and landing card appear automatically

## Deploy
`public/_redirects` is included for Netlify. For Vercel add a rewrite of `/(.*)` to `/index.html`.

## Build status
- [x] 2 Meeting scheduling  - [x] 3 Agenda management
- [ ] 1 Dashboard  - [ ] 4 Minutes  - [ ] 5 Decisions  - [ ] 6 Actions  - [ ] 7 Reports

Data is saved in the browser (localStorage) for now.

## Real 3D models (landing page scroll scene)
The landing hero works out of the box with built-in placeholder models.
To use the real models, download them from https://vinish.dev/free-3d-models/ (CC BY 4.0) as `.glb` and save as:

    public/models/round-meeting-table.glb
    public/models/conference-chair.glb
    public/models/video-conference-display.glb

They are detected automatically (no code change), auto-scaled and placed on the floor.
The CC BY credit line in the footer appears only for models that are installed.
If a model faces the wrong way, change its value in `YAW` in `src/components/scene/parts.jsx` (use `Math.PI` to turn it around).
Explosion timing: `EXPLODE` and `DOLLY` at the top of `src/components/scene/ScrollScene.jsx`.
