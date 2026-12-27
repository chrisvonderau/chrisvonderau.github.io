# Rider credits
- Body (Fire_Male_01) and six heads (Female_Adult_02, Gardener_Male_01, Delivery_Male_01, Female_Adult_17, Male_Adult_08, Male_Adult_12): **Microsoft Rocketbox Avatar Library**, MIT licence, Copyright (c) 2020 Microsoft. https://github.com/microsoft/Microsoft-Rocketbox . Changed: boots removed, shell padded and resurfaced, all clothing repainted, lettering and badges removed, 38-bone rig.
- **Ski Goggles** by arjunmano10, CC BY 4.0. https://sketchfab.com/3d-models/29bf30fb9c4d43548106c095505054a2 . Changed: simplified, recoloured, fitted, new mirror lens shader.
- Snowboard shape, bindings, boots and rider animation: the MIT licensed snow engine in `src/engine` (see LICENSE).
- Helmets, beanie, hood, neck warmer, bibs, jacket designs and board art: made for this game (`rider/bake.py`, `src/racer3d.js`).

Rebuild: `extract.py` (Blender python) writes `rider/work/*.npz`, then `bake.py` writes `assets/rider/`.
