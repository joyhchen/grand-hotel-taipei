# Blender models

Each script builds one reusable asset in Blender.

- [guardian.py](guardian.py) models the stone lions at the front entrance.
- [lantern.py](lantern.py) models the lanterns under the canopy.
- [eave.py](eave.py) models the barrel, lotus and drip tiles.

[pack.py](pack.py) converts the mesh to Three.js coordinates, bakes ambient occlusion at the vertices and saves a compressed module in [dist](../dist/).

See the [rebuild instructions](../README.md#project-files) to regenerate a mesh.
