# Architecture Plan: Live Camera AR, Interactive 3D Map, and Mobile HTTPS Deployment

This document defines the technical architecture and implementation plan to upgrade the ARAHIN prototype in `prototype/` with **live rear phone camera AR**, **interactive 360-degree rotatable and zoomable 3D floorplans**, and **self-contained HTTPS mobile deployment**, while keeping 100 percent mock data with zero backend and strictly following **ARAHIN GSM v0.1**.

---

## 1. Competition Alignment and Honest Technical Boundaries

- **Deterministic Routing Over AI Hallucination:** Live camera video and mobile orientation sensors serve strictly as a real-time directional corridor overlay and ergonomic tilt detector. Shortest-path calculation and emergency lift blocking remain 100 percent deterministic local `A*` graph routing.
- **Universal Browser Compatibility:** Rather than relying exclusively on WebXR ARCore hit-testing, which is unsupported on iOS Safari and unavailable on many entry-level Android devices in Indonesia, the primary AR view combines `navigator.mediaDevices.getUserMedia` rear video with `DeviceOrientationEvent` compass and pitch projection, plus manual touch scrubbers as a universal fallback.
- **Preliminary vs Final Stage Rule:** Demonstrating this interactive web prototype on a live phone during the Preliminary Stage video is fully aligned with showing technical feasibility, alongside the required low-fidelity wireframe walkthrough. For Final Stage Hacking Day on 29 to 31 January 2027, a fresh repository will still be created from scratch during the 24-hour session.

---

## 2. End-to-End System Architecture

```mermaid
flowchart TD
    subgraph Delivery["1. HTTPS Static Delivery"]
        Host["Vercel or Cloudflare Pages or GitHub Pages"]
        Tunnel["Cloudflared Instant HTTPS Tunnel"]
        PWA["PWA Service Worker and Web App Manifest"]
    end

    subgraph Browser["2. Phone Browser or Desktop Studio"]
        Mode["Viewport and Sensor Capability Detector"]
        Cam["MediaDevices getUserMedia Rear Camera"]
        Gyro["DeviceOrientation Compass and Pitch Sensor"]
        Touch["Pointer and Multi-Touch Gesture Input"]
    end

    subgraph Runtime["3. Client-Side Interactive Engines"]
        Map3D["3D Spatial Floorplan Engine: Orbit, Pitch, Zoom, Pan"]
        ARCanvas["3D Perspective AR Floor Ribbon and Turn Sign Canvas"]
        TiltCtrl["Angkat-Tunduk Pitch Hysteresis Controller"]
        Graph["Offline GeoJSON Graph and Local A-Star Router"]
    end

    Host --> PWA
    Tunnel --> PWA
    PWA --> Mode
    Mode --> Touch
    Cam --> ARCanvas
    Gyro --> ARCanvas
    Gyro --> TiltCtrl
    Touch --> Map3D
    Graph --> Map3D
    Graph --> ARCanvas
    TiltCtrl -->|Pitch below 32 deg for 600ms stops camera| Map3D
```

---

## 3. Pillar 1: Interactive 360-Degree 3D Spatial Map Engine

Used on **Screen 3** for route preview, synchronized in the bottom half of **Screen 4**, and expanded full-screen on **Screen 5**.

### Engine Selection Matrix

| Evaluation Aspect | Option A: Custom 3D Canvas Projection Engine *Recommended* | Option B: Bundled Local MapLibre GL JS Fill-Extrusion |
| :--- | :--- | :--- |
| **GSM v0.1 Flat Color Rule** | Preserves 100 percent flat GSM fills `#22468C`, `#1A3770`, `#D2532B`, and `#F4EDE0` with zero lighting gradients | Applies built-in directional light shading gradients across extruded wall faces |
| **One-Handed Phone Demo** | Single-finger drag orbits 360 degrees and adjusts tilt in 3D mode; pinch or scroll zooms; two-finger drag pans | Requires two-finger twist gesture to rotate bearing on mobile touchscreens |
| **Live Camera Coexistence** | Uses 2D Canvas projection with zero WebGL context contention alongside live video on Screen 4 | Allocates WebGL context that can compete with live camera streams on budget phones |
| **Offline Bundle Footprint** | Around 10 KB standalone script in `prototype/spatial-map-3d.js` | Around 800 KB minified JS and CSS vendor bundle |

### Core 3D Map Specifications in `prototype/spatial-map-3d.js`

1. **Interactive Camera State:**
   - **Bearing Orbit:** Continuous `0` to `360` degree horizontal rotation via pointer drag or touch drag.
   - **Pitch Tilt:** Smooth transition from `0` degree flat 2D top-down mode up to `62` degree 3D perspective when switching between `2D` and `3D` or dragging vertically.
   - **Zoom Scale:** Continuous `0.65x` to `2.8x` zoom via two-finger pinch, mouse wheel, and accessible `+` and `-` buttons meeting the 44x44px touch target minimum.
   - **Pan and Compass Reset:** Drag translation clamped to the building boundary plus a one-tap **Reset Utara** compass button that animates bearing and zoom back to default.
2. **True 3D Extruded Floorplan Geometry:**
   - Floor base slab in **Kertas** `#F4EDE0` with subtle **Kertas 200** `#E6DEC8` spatial grid lines.
   - 3D extruded wall prisms per room with physical height, painter-algorithm depth sorting so closer walls cleanly occlude farther walls at any rotation angle, and open doorway gaps accented in **Kunyit** `#F0B232`.
   - Elevated 3D `A*` route path in **Bata** `#D2532B` with animated directional chevrons from `Pintu Utama` to `Lift Utama` on `L1` and from `Lift Utama` to `R-402` on `L4`.
   - **Upright Billboarded GSM Markers:** All 14 irregular-plate GSM wayfinding symbols and `Atkinson Hyperlegible Mono` room codes project onto screen coordinates above their 3D anchors so text and icons always remain upright and readable regardless of 360-degree map rotation.

---

## 4. Pillar 2: Live Rear Camera and 3D AR Floor Directional Path

Upgrades **Screen 4** *Panduan Arah Kamera AR* and links sensor pitch directly into **Screen 5** *Mode Peta Penuh Hemat Daya*.

### Sensor and Camera Lifecycle Flow

```mermaid
sequenceDiagram
    participant Phone as Visitor Phone
    participant Screen4 as Screen 4 AR Module
    participant Media as getUserMedia Video
    participant Sensor as DeviceOrientation API
    participant Screen5 as Screen 5 Power Saving

    Phone->>Screen4: Tap Mulai Panduan Kamera
    Screen4->>Sensor: Request iOS orientation permission inside user gesture
    Screen4->>Media: Open rear camera facingMode environment
    loop 60 FPS AR Render Loop
        Sensor-->>Screen4: Live compass alpha and pitch beta
        Screen4->>Screen4: Render 3D Bata floor ribbon, moving chevrons, and 18m turn sign
        Screen4->>Screen4: Sync bottom mini-map view cone with live phone heading
    end
    Phone->>Sensor: User tilts phone flat below 32 degrees for 600ms
    Sensor->>Screen4: Hysteresis threshold reached
    Screen4->>Media: Stop all video tracks immediately to save battery
    Screen4->>Screen5: Transition to Full Map and One-Tap Floor Handoff
```

### Core Live AR Specifications in `prototype/ar-camera.js`

1. **Live Camera Video Stream:**
   - Requests rear camera stream with `facingMode: environment` at `1280x720`, `audio: false`, rendered inside `<video autoplay playsinline muted>` for full Android Chrome and iOS Safari compatibility.
   - Provides an instant toggle pill **Kamera Live / Simulasi Koridor** so laptops without webcams or browsers without camera permission fall back seamlessly to the flat architectural hallway illustration.
   - Calls `track.stop()` on every `MediaStreamTrack` immediately whenever leaving Screen 4 or tilting down into Screen 5 so zero camera frames are processed in the background and zero video leaves the device.
2. **3D Perspective Floor Line and Turn Sign Renderer:**
   - Uses a transparent `<canvas>` layered directly over the `<video>` element.
   - Projects 3D corridor path coordinates from `0m` ahead up to `18m` straight ahead followed by a `90` degree left turn toward `Lift Utama` through a perspective camera matrix driven by live `pitch` and relative `yaw`.
   - Draws a flat **Bata** `#D2532B` 3D ground ribbon framed by crisp **Kertas** `#F4EDE0` side borders so the path stays high-contrast over bright ceramic tiles, dark stone, or carpet.
   - Animates 3D perspective **Kunyit** `#F0B232` and **Kertas** `#F4EDE0` chevrons flowing toward the turn and renders a 3D floating turn marker reading `18m · BELOK KIRI KE LIFT` at the junction.
3. **Sensor Permissions and Manual Demo Controls:**
   - **Android Chrome:** Subscribes to `deviceorientationabsolute` with fallback to `deviceorientation`.
   - **iOS Safari 13+:** Invokes `DeviceOrientationEvent.requestPermission()` directly inside the button tap handler.
   - **Automatic Tilt-Down Handoff:** Applies a 600ms debounce filter so tilting the phone below `32` degrees pitch smoothly triggers Screen 5 *Kamera Dijeda Mode Hemat Daya*, while lifting above `62` degrees on Screen 5 offers instant return to AR.
   - **Manual Scrubber Bar:** Includes a compact steering and distance walk slider so a presenter recording on a stationary tripod or desktop can smoothly steer the 3D line and walk from `18m` down to `0m`.

---

## 5. Pillar 3: Self-Contained Mobile PWA and HTTPS Deployment

Mobile browsers strictly require **HTTPS** or `localhost` before granting access to `getUserMedia` camera feeds and `DeviceOrientationEvent` sensors. Plain local Wi-Fi URLs such as `http://192.168.x.x:4173` block camera access on phones.

### Dual Viewport Adaptation: Desktop Studio vs Real Phone

- **Desktop Presentation Mode above 500px width:** Displays the centered `390x844px` mobile device frame, simulated browser URL bar, presenter shortcut bar, QR phone launcher, and toggleable `1120px` Desktop Manager Portal for Screen 7.
- **Real Mobile Phone Mode at or below 500px width:** Automatically strips away the outer mock phone bezel, fake status clock, and fake URL bar so ARAHIN runs full-screen at `100dvh` inside Chrome or Safari like a real production PWA, keeping a small hideable corner button for jumping across Screens 1 to 8 during video takes.

### Target Self-Contained Directory Layout

```text
prototype/
├── ARCHITECTURE_PLAN.md       # This architecture and implementation specification
├── index.html                 # Dual-mode responsive shell for Desktop Frame and Real Phone
├── styles.css                 # GSM v0.1 flat palette tokens, 100dvh mobile rules, 3D & AR HUD styles
├── icons.js                   # Official Tumpuk lockups and 14 irregular-plate GSM symbols
├── spatial-map-3d.js          # Interactive 360-degree orbit, pitch, zoom, and pan 3D floorplan engine
├── ar-camera.js               # Live rear camera stream, orientation sensors, and 3D AR floor ribbon
├── app.js                     # 8-screen state machine, mock A-star directory, and presenter controls
├── manifest.webmanifest       # PWA manifest for home-screen and full-bleed mobile feel
├── sw.js                      # Offline Service Worker caching ~240 KB app shell and mock GeoJSON
├── vercel.json                # Zero-config static hosting headers and camera/sensor Permissions-Policy
├── server.js                  # Zero-dependency Node local server
└── assets/                    # Local copy of SIL OFL fonts and app icon so prototype deploys standalone
    ├── arahin-app-icon.svg
    └── fonts/
        ├── AtkinsonHyperlegibleMono-VF.woff2
        ├── HubotSans-Black.otf
        ├── HubotSans-Bold.otf
        ├── HubotSansCondensed-Black.otf
        ├── HubotSansCondensed-ExtraBold.otf
        └── PlusJakartaSans-VF.woff2
```

### HTTPS Deployment Options for Live Phone Demo

| Option | Setup Time | Workflow | Best Use Case |
| :--- | :---: | :--- | :--- |
| **Option 1: Cloudflared Instant HTTPS Tunnel** | 10 seconds | Run `npx cloudflared tunnel --url http://localhost:4173` while `node prototype/server.js` is active | Fastest zero-account live phone recording directly from laptop |
| **Option 2: Vercel or Netlify Static Deploy** | 30 seconds | Run `npx vercel deploy prototype --prod` or drag `prototype/` into Netlify Drop or Cloudflare Pages | Permanent `https://...` link shareable with all teammates |
| **Option 3: GitHub Pages** | 1 minute | Enable GitHub Pages on `main` branch and open `https://ithackits.github.io/ARAHIN/prototype/` | Hosted directly from the existing team repository |

---

## 6. Implementation Sequence and Verification Checklist

1. **Step 1: Self-Contained Assets and PWA Config:** Copy the SIL OFL fonts and app icon into `prototype/assets/`, update `@font-face` paths in `styles.css`, and add `manifest.webmanifest`, `sw.js`, and `vercel.json`.
2. **Step 2: 3D Spatial Map Engine:** Build `prototype/spatial-map-3d.js` with 360-degree orbit, `0` to `62` degree pitch interpolation, pinch/wheel/`+`/`-` zoom, pan, extruded room walls with doorway cutouts, animated `Bata` `A*` route, and upright GSM symbol markers; integrate into Screens 3, 4, and 5.
3. **Step 3: Live Camera and 3D AR Engine:** Build `prototype/ar-camera.js` with `getUserMedia` rear video, 3D perspective floor ribbon plus moving chevrons and turn signpost, iOS/Android orientation sensor binding, automatic tilt-down handoff to Screen 5, strict camera track cleanup, and manual walk/steer scrubbers.
4. **Step 4: Real-Phone Responsive Polish and QR Launcher:** Add automatic full-bleed `100dvh` mobile mode in `styles.css` plus a **Buka di HP** QR modal on desktop so scanning the screen opens the prototype immediately on a phone.
5. **Step 5: Compliance and End-to-End Verification:** Verify zero gradients, zero emoji icons, WCAG AA contrast pairs, `>= 44x44px` touch targets, HTTP 200 standalone asset serving, and clean camera teardown.
