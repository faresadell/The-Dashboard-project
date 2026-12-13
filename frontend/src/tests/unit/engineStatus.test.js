import { describe, it, expect } from 'vitest';
import { engineStatusFor } from '../../lib/engineStatus';

describe('engineStatusFor', () => {
    it('reports RUN while a scan is in flight', () => {
        expect(engineStatusFor({ isScanning: true, latestScan: { status: 'running' } }).value).toBe('RUN');
    });

    it('reports IDLE when no scan has run', () => {
        expect(engineStatusFor({ latestScan: null }).value).toBe('IDLE');
    });

    it('reports OK only for a completed, non-partial scan', () => {
        expect(engineStatusFor({ latestScan: { status: 'completed' } }).value).toBe('OK');
    });

    it('reports PARTIAL when a tool did not run', () => {
        const s = engineStatusFor({
            latestScan: { status: 'completed', partial: true, tool_errors: ['nmap: binary not found'] },
        });
        expect(s.value).toBe('PARTIAL');
        expect(s.hint).toContain('nmap');
    });

    it('reports FAILED with the recorded reason', () => {
        const s = engineStatusFor({ latestScan: { status: 'failed', failure_reason: 'tool_unavailable:nmap' } });
        expect(s.value).toBe('FAILED');
        expect(s.hint).toContain('tool_unavailable:nmap');
    });
});
