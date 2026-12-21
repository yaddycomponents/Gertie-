// Loading .glb models. Kept apart from three.jsx so a scene file can start a download
// the moment it is imported: preloadModel('/models/chair.glb') at the top of the file.
import { useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

// Lets the loader read models compressed with gltf-transform.
export const meshopt = (loader) => loader.setMeshoptDecoder(MeshoptDecoder)

export const preloadModel = (src) => useLoader.preload(GLTFLoader, src, meshopt)
