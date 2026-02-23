import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { signal, computed } from '@angular/core';

export interface Vulnerability {
  id: string;
  type: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  target: string;
  status: 'Detected' | 'Mitigated' | 'Ignored';
  timestamp: string;
  description?: string;
  remediation?: string;
  cve?: string;
}

export interface ScanResult {
  tool: string;
  output: string;
  timestamp: string;
}

export interface CloudResource {
  id: string;
  name: string;
  type: 'Container' | 'Pod' | 'S3 Bucket' | 'EC2 Instance';
  status: 'Secure' | 'Vulnerable' | 'Critical';
  findings: string[];
}

@Injectable({
  providedIn: 'root'
})
export class SecurityService {
  private http = inject(HttpClient);
  
  private _vulnerabilities = signal<Vulnerability[]>([]);
  vulnerabilities = computed(() => this._vulnerabilities());

  private _cloudResources = signal<CloudResource[]>([
    { id: 'RES-001', name: 'production-api-v1', type: 'Container', status: 'Vulnerable', findings: ['Root user enabled', 'Outdated base image'] },
    { id: 'RES-002', name: 'customer-data-backup', type: 'S3 Bucket', status: 'Secure', findings: [] },
    { id: 'RES-003', name: 'k8s-worker-node-04', type: 'Pod', status: 'Critical', findings: ['Privileged container detected', 'Insecure volume mount'] },
  ]);
  cloudResources = computed(() => this._cloudResources());

  async fetchVulnerabilities() {
    try {
      const data = await this.http.get<Vulnerability[]>('/api/security/vulnerabilities').toPromise();
      if (data) this._vulnerabilities.set(data);
    } catch (error) {
      console.error('Error fetching vulnerabilities:', error);
    }
  }

  async getReconData(target: string) {
    return this.http.get<any>(`/api/security/recon/${target}`).toPromise();
  }

  async runScan(target: string, type: string) {
    return this.http.post<{ status: string, message: string, results: ScanResult[] }>('/api/security/scan', { target, type }).toPromise();
  }

  async analyzeWithAI(prompt: string, agentType: string, context?: any) {
    return this.http.post<{ text: string }>('/api/ai/analyze', { prompt, agentType, context }).toPromise();
  }

  async generateReport() {
    return {
      report_id: crypto.randomUUID(),
      target: "SENTINEL PRIME ECOSYSTEM",
      scan_metadata: {
        start_time: new Date(Date.now() - 3600000).toISOString(),
        end_time: new Date().toISOString(),
        tools_used: ["Nmap", "Nuclei", "Trivy", "Kube-hunter", "Slither"]
      },
      summary: {
        total_vulnerabilities: this.vulnerabilities().length,
        critical: this.vulnerabilities().filter(v => v.severity === 'Critical').length,
        high: this.vulnerabilities().filter(v => v.severity === 'High').length,
        medium: this.vulnerabilities().filter(v => v.severity === 'Medium').length,
        low: this.vulnerabilities().filter(v => v.severity === 'Low').length
      },
      vulnerabilities: this.vulnerabilities(),
      generated_by: "SENTINEL PRIME AI"
    };
  }
}
