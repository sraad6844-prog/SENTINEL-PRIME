import { Component, Input, OnInit, signal, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-terminal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-black/90 border border-cyber-green/30 rounded-lg p-4 font-mono text-xs h-full flex flex-col">
      <div class="flex items-center justify-between mb-2 border-bottom border-cyber-green/20 pb-1">
        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-cyber-green animate-pulse"></div>
          <span class="text-cyber-green uppercase tracking-tighter">SENTINEL_PRIME_SHELL v4.0.2</span>
        </div>
        <span class="text-white/40">{{ currentTime() }}</span>
      </div>
      <div class="flex-1 overflow-y-auto space-y-1 custom-scrollbar" #scrollContainer>
        @for (line of lines(); track line.id) {
          <div [ngClass]="{
            'text-cyber-green': line.type === 'info',
            'text-cyber-red': line.type === 'error',
            'text-cyber-yellow': line.type === 'warn',
            'text-cyber-blue': line.type === 'cmd',
            'text-white': line.type === 'output'
          }">
            <span class="opacity-50">[{{ line.timestamp }}]</span>
            <span class="ml-2">{{ line.content }}</span>
          </div>
        }
        <div class="flex items-center">
          <span class="text-cyber-blue mr-2">root@sentinel:~$</span>
          <span class="w-2 h-4 bg-cyber-blue animate-blink"></span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 2px; }
    .animate-blink { animation: blink 1s step-end infinite; }
    @keyframes blink { 50% { opacity: 0; } }
  `]
})
export class Terminal implements OnInit {
  private platformId = inject(PLATFORM_ID);
  lines = signal<{ id: number, content: string, type: string, timestamp: string }[]>([]);
  currentTime = signal<string>('');

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.currentTime.set(new Date().toLocaleTimeString());
      this.addLog('Initializing Sentinel Prime Core Engine...', 'info');
      this.addLog('Loading AI Swarm Mind modules...', 'info');
      this.addLog('Establishing secure tunnel to Ollama local instance...', 'info');
      this.addLog('Database clusters: Neo4j, Elasticsearch, PostgreSQL ONLINE', 'info');
      this.addLog('Sentinel Prime is ready for deployment.', 'info');
      
      setInterval(() => {
        this.currentTime.set(new Date().toLocaleTimeString());
      }, 1000);

      // Simulate some background activity
      setInterval(() => {
        const activities: { msg: string, type: 'info' | 'error' | 'warn' | 'cmd' | 'output' }[] = [
          { msg: 'Monitoring network traffic on eth0...', type: 'info' },
          { msg: 'Unauthorized access attempt blocked from 185.234.12.9', type: 'warn' },
          { msg: 'AI Agent "Analyst" scanning logs for anomalies...', type: 'info' },
          { msg: 'Heartbeat signal received from Node-7', type: 'info' }
        ];
        const random = activities[Math.floor(Math.random() * activities.length)];
        this.addLog(random.msg, random.type);
      }, 10000);
    }
  }

  addLog(content: string, type: 'info' | 'error' | 'warn' | 'cmd' | 'output' = 'info') {
    const timestamp = new Date().toLocaleTimeString([], { hour12: false });
    this.lines.update(l => [...l, { id: Date.now(), content, type, timestamp }].slice(-50));
  }
}
