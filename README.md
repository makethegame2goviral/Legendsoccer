# Swipe Soccer — Free Kick Prototype

A mobile-friendly 3D free-kick prototype built with Three.js.

## Run

Enable GitHub Pages for the `main` branch (root), then open the published site. The game loads Three.js from jsDelivr and the player GLB files from this repository, so an internet connection is required.

## Current prototype

- 3D football pitch, goal, wall, goalkeeper and ball
- Touch/mouse aiming and shoot button
- Five attempts with reset
- Loads the first available player animation from `model 3.glb`, `model 4.glb`, `model 5.glb` or `model 6.glb`
- Animation test button

The exact animation names are read from the GLB files at runtime. The current build is a prototype; advanced career, tournaments, weather, stadiums and online play are not implemented yet.
