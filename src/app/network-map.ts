import { Component, ElementRef, OnDestroy, inject, ViewChild, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';

@Component({
  selector: 'app-network-map',
  standalone: true,
  template: `<div #container class="w-full h-full relative overflow-hidden rounded-lg border border-cyber-blue/20 bg-black/40">
    <div class="absolute top-4 left-4 z-10 pointer-events-none">
      <div class="text-[10px] font-mono text-cyber-blue uppercase tracking-widest opacity-70">Neural Network Visualization</div>
      <div class="text-xs font-display text-white">SENTINEL_NODES_ACTIVE: 42</div>
    </div>
  </div>`,
  styles: [`
    :host { display: block; width: 100%; height: 100%; }
  `]
})
export class NetworkMap implements OnDestroy {
  @ViewChild('container', { static: true }) container!: ElementRef<HTMLDivElement>;
  
  private platformId = inject(PLATFORM_ID);
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private frameId: number | null = null;
  private particles!: THREE.Points;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      // We use a small timeout to ensure the view is fully initialized
      setTimeout(() => {
        this.initThree();
        this.animate();
        window.addEventListener('resize', this.onResize.bind(this));
      }, 0);
    }
  }

  ngOnDestroy() {
    if (isPlatformBrowser(this.platformId)) {
      if (this.frameId) cancelAnimationFrame(this.frameId);
      window.removeEventListener('resize', this.onResize.bind(this));
      if (this.renderer) this.renderer.dispose();
    }
  }

  private initThree() {
    const width = this.container.nativeElement.clientWidth;
    const height = this.container.nativeElement.clientHeight;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    this.camera.position.z = 5;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.container.nativeElement.appendChild(this.renderer.domElement);

    // Create a neural network-like structure
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    for (let i = 0; i < 1000; i++) {
      vertices.push(
        THREE.MathUtils.randFloatSpread(10),
        THREE.MathUtils.randFloatSpread(10),
        THREE.MathUtils.randFloatSpread(10)
      );
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));

    const material = new THREE.PointsMaterial({
      color: 0x00f2ff,
      size: 0.05,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);

    // Add some connecting lines
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x00f2ff, transparent: true, opacity: 0.1 });
    for (let i = 0; i < 50; i++) {
        const lineGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(THREE.MathUtils.randFloatSpread(10), THREE.MathUtils.randFloatSpread(10), THREE.MathUtils.randFloatSpread(10)),
            new THREE.Vector3(THREE.MathUtils.randFloatSpread(10), THREE.MathUtils.randFloatSpread(10), THREE.MathUtils.randFloatSpread(10))
        ]);
        const line = new THREE.Line(lineGeometry, lineMaterial);
        this.scene.add(line);
    }
  }

  private animate() {
    this.frameId = requestAnimationFrame(this.animate.bind(this));
    
    this.particles.rotation.y += 0.001;
    this.particles.rotation.x += 0.0005;
    
    this.renderer.render(this.scene, this.camera);
  }

  private onResize() {
    const width = this.container.nativeElement.clientWidth;
    const height = this.container.nativeElement.clientHeight;
    
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
}
