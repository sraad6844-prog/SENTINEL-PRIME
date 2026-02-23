import { Component, Input, OnInit, signal, inject, PLATFORM_ID, ViewChild, ElementRef, afterNextRender } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import * as d3 from 'd3';

@Component({
  selector: 'app-threat-globe',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cyber-card h-full flex flex-col">
      <div class="p-3 border-b border-white/10 flex items-center justify-between">
        <h2 class="text-xs font-display">Global Threat Intelligence</h2>
        <div class="flex gap-2">
          <div class="w-2 h-2 rounded-full bg-cyber-red animate-pulse"></div>
          <span class="text-[8px] font-mono uppercase text-cyber-red">Live Feed</span>
        </div>
      </div>
      <div #globeContainer class="flex-1 relative overflow-hidden bg-black/20">
        <svg #globeSvg class="w-full h-full"></svg>
        <div class="absolute bottom-2 left-2 pointer-events-none">
          <div class="text-[8px] font-mono text-white/40">GEO_LOC_TRACKING: ENABLED</div>
          <div class="text-[8px] font-mono text-cyber-blue">ACTIVE_ATTACK_VECTORS: 1,429</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100%; }
  `]
})
export class ThreatGlobe implements OnInit {
  @ViewChild('globeContainer', { static: true }) container!: ElementRef<HTMLDivElement>;
  @ViewChild('globeSvg', { static: true }) svgElement!: ElementRef<SVGSVGElement>;
  
  private platformId = inject(PLATFORM_ID);

  constructor() {
    afterNextRender(() => {
      this.initGlobe();
    });
  }

  ngOnInit() {}

  private initGlobe() {
    const width = this.container.nativeElement.clientWidth;
    const height = this.container.nativeElement.clientHeight;
    const svg = d3.select(this.svgElement.nativeElement);
    
    const projection = d3.geoOrthographic()
      .scale(Math.min(width, height) / 2.2)
      .translate([width / 2, height / 2])
      .rotate([0, 0]);

    const path = d3.geoPath().projection(projection);

    // Draw grid
    const graticule = d3.geoGraticule();
    svg.append("path")
      .datum(graticule() as any)
      .attr("class", "graticule")
      .attr("d", path as any)
      .attr("fill", "none")
      .attr("stroke", "rgba(0, 242, 255, 0.1)")
      .attr("stroke-width", 0.5);

    // Draw sphere background
    svg.append("path")
      .datum({type: "Sphere"} as any)
      .attr("class", "sphere")
      .attr("d", path as any)
      .attr("fill", "rgba(0, 242, 255, 0.02)");

    // Animation loop
    d3.timer((elapsed) => {
      projection.rotate([elapsed * 0.01, -15]);
      svg.selectAll("path").attr("d", path as any);
      
      // Random attack lines
      if (Math.random() > 0.95) {
        this.drawAttack(svg, projection, width, height);
      }
    });
  }

  private drawAttack(svg: any, projection: any, width: number, height: number) {
    const start = [Math.random() * 360 - 180, Math.random() * 180 - 90];
    const end = [Math.random() * 360 - 180, Math.random() * 180 - 90];
    
    const lineData = {
      type: "LineString",
      coordinates: [start, end]
    } as any;

    const path = d3.geoPath().projection(projection);
    
    const attackLine = svg.append("path")
      .datum(lineData)
      .attr("d", path as any)
      .attr("fill", "none")
      .attr("stroke", Math.random() > 0.5 ? "#ff00ff" : "#00f2ff")
      .attr("stroke-width", 1)
      .attr("stroke-dasharray", "1000")
      .attr("stroke-dashoffset", "1000")
      .attr("opacity", 0.8);

    attackLine.transition()
      .duration(1000)
      .attr("stroke-dashoffset", 0)
      .transition()
      .duration(500)
      .attr("opacity", 0)
      .remove();
  }
}
