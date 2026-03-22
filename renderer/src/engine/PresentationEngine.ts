import * as THREE from "three";
import type { OpsiRenderTeks, OpsiTransisi } from "../types";

export class PresentationEngine {
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private renderer: THREE.WebGLRenderer;
  private textMesh: THREE.Mesh | null = null;
  private bgMesh: THREE.Mesh;
  private bgVideo: HTMLVideoElement | null = null;
  private videoTexture: THREE.VideoTexture | null = null;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    this.camera.position.z = 2;

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);

    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.MeshBasicMaterial({ color: "#000000" });
    this.bgMesh = new THREE.Mesh(bgGeo, bgMat);
    this.scene.add(this.bgMesh);

    this.resize(this.canvas.clientWidth || 1280, this.canvas.clientHeight || 720);
    this.loop();
  }

  resize(width: number, height: number) {
    this.renderer.setSize(width, height, false);
  }

  renderText(options: OpsiRenderTeks) {
    if (this.textMesh) {
      this.scene.remove(this.textMesh);
      this.textMesh.geometry.dispose();
      (this.textMesh.material as THREE.Material).dispose();
      this.textMesh = null;
    }

    const ukuranFont = options.ukuranFont ?? 52;
    const warna = options.warna ?? "#ffffff";

    const tekstur = this.buatTextureTeks(options.teks, warna, ukuranFont);
    const material = new THREE.MeshBasicMaterial({ map: tekstur, transparent: true });
    const geometry = new THREE.PlaneGeometry(1.8, 1.0);
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.x = options.posisiX ?? 0;
    mesh.position.y = options.posisiY ?? -0.1;

    this.textMesh = mesh;
    this.scene.add(mesh);
  }

  setBackgroundImage(url: string) {
    const loader = new THREE.TextureLoader();
    loader.load(url, (texture) => {
      const material = this.bgMesh.material as THREE.MeshBasicMaterial;
      material.map = texture;
      material.needsUpdate = true;
    });
  }

  setBackgroundVideo(video: HTMLVideoElement) {
    if (this.videoTexture) {
      this.videoTexture.dispose();
      this.videoTexture = null;
    }

    this.bgVideo = video;
    this.videoTexture = new THREE.VideoTexture(video);
    const material = this.bgMesh.material as THREE.MeshBasicMaterial;
    material.map = this.videoTexture;
    material.needsUpdate = true;
  }

  async transition(opsi: OpsiTransisi) {
    const durasi = opsi.durasiMs ?? 300;
    if (!this.textMesh) return;

    if (opsi.tipe === "fade") {
      await this.animasiAlpha(this.textMesh, 0, durasi / 2);
      await this.animasiAlpha(this.textMesh, 1, durasi / 2);
      return;
    }

    if (opsi.tipe === "slide") {
      const awalX = this.textMesh.position.x;
      await this.animasiPosisiX(this.textMesh, awalX + 0.2, durasi / 2);
      await this.animasiPosisiX(this.textMesh, awalX, durasi / 2);
    }
  }

  dispose() {
    if (this.bgVideo) {
      this.bgVideo.pause();
      this.bgVideo = null;
    }
    this.videoTexture?.dispose();
    this.renderer.dispose();
  }

  private loop = () => {
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.loop);
  };

  private buatTextureTeks(teks: string, warna: string, ukuranFont: number) {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Gagal membuat context canvas teks");
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "transparent";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = `700 ${ukuranFont}px Poppins, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 8;
    ctx.strokeStyle = "rgba(0,0,0,0.8)";
    ctx.fillStyle = warna;

    const lines = teks.split("\n");
    lines.forEach((line, idx) => {
      const y = canvas.height / 2 + idx * (ukuranFont + 20);
      ctx.strokeText(line, canvas.width / 2, y);
      ctx.fillText(line, canvas.width / 2, y);
    });

    return new THREE.CanvasTexture(canvas);
  }

  private animasiAlpha(mesh: THREE.Mesh, target: number, durasi: number): Promise<void> {
    return new Promise((resolve) => {
      const material = mesh.material as THREE.MeshBasicMaterial;
      const start = performance.now();
      const awal = material.opacity;

      const frame = (now: number) => {
        const progress = Math.min((now - start) / durasi, 1);
        material.opacity = awal + (target - awal) * progress;
        material.needsUpdate = true;
        if (progress < 1) {
          requestAnimationFrame(frame);
        } else {
          resolve();
        }
      };

      requestAnimationFrame(frame);
    });
  }

  private animasiPosisiX(mesh: THREE.Mesh, target: number, durasi: number): Promise<void> {
    return new Promise((resolve) => {
      const start = performance.now();
      const awal = mesh.position.x;

      const frame = (now: number) => {
        const progress = Math.min((now - start) / durasi, 1);
        mesh.position.x = awal + (target - awal) * progress;
        if (progress < 1) {
          requestAnimationFrame(frame);
        } else {
          resolve();
        }
      };

      requestAnimationFrame(frame);
    });
  }
}
