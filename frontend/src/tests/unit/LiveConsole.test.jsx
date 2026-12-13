/**
 * LiveConsole honesty tests.
 *
 * The console must only ever render what the backend event stream reported.
 * These tests pin that: an empty stream shows an explicit empty state, an
 * offline stream says so, and no invented activity appears in either case.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

let mockState = { isConnected: true, orchestrationLog: [] };

vi.mock('../../context/RealTimeContext', () => ({
    useRealTime: () => ({ state: mockState, dispatch: vi.fn() }),
}));

import LiveConsole from '../../components/dashboard/LiveConsole';

const openConsole = (container) => {
    fireEvent.click(container.querySelector('#live-console-toggle'));
};

describe('LiveConsole', () => {
    beforeEach(() => {
        mockState = { isConnected: true, orchestrationLog: [] };
        // jsdom has no layout engine; the console only calls this to follow the tail.
        Element.prototype.scrollIntoView = vi.fn();
    });

    it('shows an empty state instead of invented activity when the stream is quiet', () => {
        const { container } = render(<LiveConsole />);
        openConsole(container);

        expect(screen.getByText(/no events yet/i)).toBeInTheDocument();
        expect(screen.getByText(/shows only what the backend reports/i)).toBeInTheDocument();
        // Nothing made up: no fabricated CVEs, hosts or tool output.
        expect(screen.queryByText(/CVE-2024/i)).not.toBeInTheDocument();
        expect(screen.queryByText(/nuclei matched template/i)).not.toBeInTheDocument();
        expect(screen.queryByText(/gemini ai generated/i)).not.toBeInTheDocument();
        expect(screen.queryByText(/Vigil Core Node initialized/i)).not.toBeInTheDocument();
    });

    it('reports the stream as offline when the socket is down', () => {
        mockState = { isConnected: false, orchestrationLog: [] };
        const { container } = render(<LiveConsole />);
        openConsole(container);

        expect(screen.getByText('Stream offline')).toBeInTheDocument();
        expect(screen.getByText('STREAM OFFLINE')).toBeInTheDocument();
        expect(screen.getByText(/not connected to the event stream/i)).toBeInTheDocument();
    });

    it('renders only the entries the backend published, oldest first', () => {
        mockState = {
            isConnected: true,
            orchestrationLog: [
                { timestamp: '2026-12-13T18:00:02.000Z', agent: 'attack_agent', level: 'high', message: '[ATTACK] Nuclei finished' },
                { timestamp: '2026-12-13T18:00:01.000Z', agent: 'recon_agent', level: 'info', message: '[RECON] Nmap scan completed' },
            ],
        };
        const { container } = render(<LiveConsole />);
        openConsole(container);

        expect(screen.getByText(/\[RECON\] Nmap scan completed/)).toBeInTheDocument();
        expect(screen.getByText(/\[ATTACK\] Nuclei finished/)).toBeInTheDocument();
        expect(screen.getByText(/STREAM CONNECTED/)).toBeInTheDocument();
        expect(screen.getByText('2 lines')).toBeInTheDocument();

        const text = container.textContent;
        expect(text.indexOf('Nmap scan completed')).toBeLessThan(text.indexOf('Nuclei finished'));
    });
});
