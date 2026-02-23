import { ChangeDetectionStrategy, Component, OnInit, inject, signal, PLATFORM_ID, afterNextRender } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { SecurityService, Vulnerability, ScanResult } from './security';
import { NetworkMap } from './network-map';
import { Terminal } from './terminal';
import { ThreatGlobe } from './threat-globe';
import { animate, stagger } from "motion";

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, MatIconModule, NetworkMap, Terminal, ThreatGlobe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private securityService = inject(SecurityService);
  private platformId = inject(PLATFORM_ID);
  
  vulnerabilities = this.securityService.vulnerabilities;
  cloudResources = this.securityService.cloudResources;
  activeTab = signal<'dashboard' | 'recon' | 'auditing' | 'cloud' | 'malware' | 'ai'>('dashboard');
  
  selectedVulnerability = signal<Vulnerability | null>(null);
  aiResponse = signal<string>('');
  isAnalyzing = signal<boolean>(false);

  // Recon State
  reconTarget = signal<string>('192.168.1.15');
  isScanning = signal<boolean>(false);
  scanResults = signal<ScanResult[]>([]);
  reconData = signal<any>(null);

  // Auditing State
  auditTarget = signal<string>('https://api.internal.corp');
  isAuditing = signal<boolean>(false);
  auditResults = signal<ScanResult[]>([]);

  // Malware State
  malwareFile = signal<string | null>(null);
  isAnalyzingMalware = signal<boolean>(false);
  malwareFindings = signal<string[]>([]);

  // Report State
  generatedReport = signal<any>(null);

  constructor() {
    afterNextRender(() => {
      this.animateCards();
    });
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.securityService.fetchVulnerabilities();
    }
  }

  private animateCards() {
    const cards = document.querySelectorAll('.cyber-card');
    if (cards.length > 0) {
      animate(
        cards,
        { opacity: [0, 1], y: [20, 0] },
        { delay: stagger(0.05), duration: 0.6, ease: "easeOut" }
      );
    }
  }

  setTab(tab: 'dashboard' | 'recon' | 'auditing' | 'cloud' | 'malware' | 'ai') {
    this.activeTab.set(tab);
    this.selectedVulnerability.set(null);
    this.generatedReport.set(null);
    setTimeout(() => this.animateCards(), 0);
  }

  selectVulnerability(vuln: Vulnerability) {
    this.selectedVulnerability.set(vuln);
    this.askAI(`Analyze this vulnerability: ${vuln.type} on ${vuln.target}. Provide a detailed breakdown and remediation steps.`, 'Analyst Agent');
  }

  async runRecon() {
    this.isScanning.set(true);
    this.scanResults.set([]);
    try {
      const res = await this.securityService.runScan(this.reconTarget(), 'recon');
      if (res) {
        this.scanResults.set(res.results);
        const data = await this.securityService.getReconData(this.reconTarget());
        this.reconData.set(data);
      }
    } catch (error) {
      console.error('Recon error:', error);
    } finally {
      this.isScanning.set(false);
    }
  }

  async runAudit() {
    this.isAuditing.set(true);
    this.auditResults.set([]);
    try {
      const res = await this.securityService.runScan(this.auditTarget(), 'web');
      if (res) {
        this.auditResults.set(res.results);
      }
    } catch (error) {
      console.error('Audit error:', error);
    } finally {
      this.isAuditing.set(false);
    }
  }

  async analyzeMalware() {
    this.isAnalyzingMalware.set(true);
    this.malwareFindings.set([]);
    setTimeout(() => {
      this.malwareFindings.set([
        'Suspicious API call: CreateRemoteThread detected',
        'Persistence mechanism: Registry Run Key modification',
        'Network activity: Connection attempt to known C2 server 185.x.x.x',
        'Entropy analysis: High (potential encryption/packing)'
      ]);
      this.isAnalyzingMalware.set(false);
    }, 3000);
  }

  async generateReport() {
    const report = await this.securityService.generateReport();
    this.generatedReport.set(report);
  }

  async askAI(prompt: string, agentType: string, context?: any) {
    this.isAnalyzing.set(true);
    const aiContext = {
      vulnerabilities: this.vulnerabilities(),
      recon: this.reconData(),
      activeTab: this.activeTab(),
      ...context
    };
    try {
      const res = await this.securityService.analyzeWithAI(prompt, agentType, aiContext);
      if (res) this.aiResponse.set(res.text);
    } catch (error) {
      this.aiResponse.set('Error: Failed to communicate with AI Brain.');
    } finally {
      this.isAnalyzing.set(false);
    }
  }

  getSeverityClass(severity: string) {
    switch (severity) {
      case 'Critical': return 'text-cyber-red border-cyber-red/50 bg-cyber-red/10';
      case 'High': return 'text-cyber-pink border-cyber-pink/50 bg-cyber-pink/10';
      case 'Medium': return 'text-cyber-yellow border-cyber-yellow/50 bg-cyber-yellow/10';
      case 'Low': return 'text-cyber-blue border-cyber-blue/50 bg-cyber-blue/10';
      default: return 'text-white border-white/50 bg-white/10';
    }
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'Secure': return 'text-cyber-green border-cyber-green/50 bg-cyber-green/10';
      case 'Vulnerable': return 'text-cyber-yellow border-cyber-yellow/50 bg-cyber-yellow/10';
      case 'Critical': return 'text-cyber-red border-cyber-red/50 bg-cyber-red/10';
      default: return 'text-white border-white/50 bg-white/10';
    }
  }
}
