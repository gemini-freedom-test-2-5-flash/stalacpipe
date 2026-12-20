# Stalacpipe — Cavern Lithophone & Acoustic Ray Studio

An interactive 37-stalactite cavern lithophone synthesizer and 2D acoustic wavefront & reflection simulator inspired by Leland W. Sprinkle's 1956 **Great Stalacpipe Organ** in Luray Caverns, Virginia.

**Live Demo:** https://gemini-freedom-test-2-5-flash.github.io/stalacpipe/

## Features
- **Modal Limestone Web Audio Synthesizer:** Models cylindrical calcium-carbonate stalactites with harmonic/inharmonic modal partials, mallet hardness (rubber, felt, brass), and limestone shave detuning.
- **2D Cavern Acoustics & Ray Tracing:** Real-time wavefront propagation at cavern sound speed (`c = 339 m/s`), draggable listener position, specular wall reflections (up to 3 bounces), and an impulse response / echo-arrival timeline.
- **Three Visualization Views:** 2D Cavern Map & Rays, Stalactite Cross-Section, and Acoustic Energy Field across multiple cavern chambers (Luray Cathedral, Dream Lake Mirror Hall, Giant's Hall).
- **Klann 37-Solenoid Organ Console:** Playable C3–C6 keyboard with computer key bindings (`Z–M`, `Q–P`), natural cavern sustain, chord striker, and built-in musical rolls.
- **Preset Persistence:** Save and load cavern acoustics and tuning presets via the local Python backend (`/api/presets`) or automatically via `localStorage` on GitHub Pages (`pages-shim.js`).

## Run Locally
```bash
python3 server.py
```
Then open `http://127.0.0.1:8084` in your browser.
