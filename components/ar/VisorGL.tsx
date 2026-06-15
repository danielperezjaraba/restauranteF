import { Asset } from "expo-asset";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as FileSystem from "expo-file-system/legacy";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";

interface Props {
  modelo: any;
  width?: number;
  height?: number;
}

export default function VisorGL({ modelo, width = 340, height = 340 }: Props) {
  const [base64, setBase64] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();

  useEffect(() => {
    if (!permission?.granted) requestPermission();
  }, []);

  useEffect(() => {
    setBase64(null);
    setError(null);
    cargarModelo();
  }, [modelo]);

  async function cargarModelo() {
    try {
      const asset = await Asset.fromModule(modelo).downloadAsync();
      if (!asset.localUri)
        throw new Error("No se pudo obtener la ruta local del modelo");
      const b64 = await FileSystem.readAsStringAsync(asset.localUri, {
        encoding: "base64",
      });
      setBase64(b64);
    } catch (e: any) {
      setError("Error al cargar: " + e.message);
    }
  }

  if (error) {
    return (
      <View style={[styles.centro, { width, height }]}>
        <Text style={styles.errorTxt}>{error}</Text>
      </View>
    );
  }

  if (!base64) {
    return (
      <View
        style={[styles.centro, { width, height, backgroundColor: "#1a1a2e" }]}
      >
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadTxt}>Cargando modelo…</Text>
      </View>
    );
  }

  return (
    <View style={[styles.contenedor, { width, height }]}>
      {/* Cámara de fondo */}
      <CameraView style={StyleSheet.absoluteFill} facing="back" />

      {/* Modelo 3D encima con fondo transparente */}
      <WebView
        source={{ html: getHTML(base64) }}
        style={[StyleSheet.absoluteFill, { backgroundColor: "transparent" }]}
        originWhitelist={["*"]}
        javaScriptEnabled
        scrollEnabled={false}
        allowFileAccess
        allowUniversalAccessFromFileURLs
        mixedContentMode="always"
        backgroundColor="transparent"
      />
    </View>
  );
}

function getHTML(base64: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    html, body { background:transparent; overflow:hidden; }
    canvas { display:block; }
    #msg {
      position:absolute; top:50%; left:50%;
      transform:translate(-50%,-50%);
      color:#fff; font-family:sans-serif; font-size:13px;
      text-align:center; pointer-events:none;
    }
  </style>
</head>
<body>
<div id="msg">Renderizando…</div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
<script>
const scene  = new THREE.Scene();
const W = window.innerWidth, H = window.innerHeight;
const camera = new THREE.PerspectiveCamera(45, W/H, 0.1, 1000);
camera.position.set(0, 1.5, 4);

const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
renderer.setSize(W, H);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.setClearColor(0x000000, 0);
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.8));
const dir = new THREE.DirectionalLight(0xffffff, 1.2);
dir.position.set(5, 10, 7);
scene.add(dir);
const fill = new THREE.DirectionalLight(0xffffff, 0.5);
fill.position.set(-5, 2, -5);
scene.add(fill);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping   = true;
controls.dampingFactor   = 0.08;
controls.autoRotate      = true;
controls.autoRotateSpeed = 2.5;
controls.enableZoom      = true;
controls.minDistance     = 1.5;
controls.maxDistance     = 10;
controls.enablePan       = false;

function b64ToArrayBuffer(b64) {
  const bin = atob(b64);
  const buf = new ArrayBuffer(bin.length);
  const arr = new Uint8Array(buf);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return buf;
}

const loader = new THREE.GLTFLoader();
let mixer;
loader.parse(b64ToArrayBuffer(\`${base64}\`), '', (gltf) => {
  const model = gltf.scene;
  const box    = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const size   = box.getSize(new THREE.Vector3());
  const escala = 2.5 / Math.max(size.x, size.y, size.z);
  model.scale.setScalar(escala);
  model.position.sub(center.multiplyScalar(escala));
  scene.add(model);
  document.getElementById('msg').style.display = 'none';
  if (gltf.animations.length > 0) {
    mixer = new THREE.AnimationMixer(model);
    gltf.animations.forEach(clip => mixer.clipAction(clip).play());
  }
}, (err) => {
  document.getElementById('msg').textContent = 'Error: ' + err.message;
});

const clock = new THREE.Clock();
(function animate() {
  requestAnimationFrame(animate);
  if (mixer) mixer.update(clock.getDelta());
  controls.update();
  renderer.render(scene, camera);
})();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
</script>
</body>
</html>`;
}

const styles = StyleSheet.create({
  contenedor: { borderRadius: 20, overflow: "hidden" },
  centro: {
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
  },
  loadTxt: { color: "#aaa", marginTop: 10, fontSize: 13 },
  errorTxt: {
    color: "#ff6b6b",
    fontSize: 13,
    textAlign: "center",
    padding: 16,
  },
});
