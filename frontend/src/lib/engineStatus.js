/**
 * Label for the "Scan Engine" KPI card.
 *
 * This card reports the state of the scan engine (did the last run finish, is
 * one running now), NOT the security posture of the estate — that is the
 * Security Health score beside it. It used to be titled "Status / System" with
 * the value "OK", which read as "everything is fine" next to a health score of
 * 7/100. The wording now says what it measures.
 */
export function engineStatusFor({ isScanning = false, latestScan = null } = {}) {
    if (isScanning) {
        return { value: 'RUN', color: '#22d3ee', hint: 'A scan is running now.' };
    }
    const status = String(latestScan?.status || '').toLowerCase();
    if (!latestScan) {
        return { value: 'IDLE', color: '#64748b', hint: 'No scan has run yet.' };
    }
    if (status === 'failed') {
        return {
            value: 'FAILED',
            color: '#f43f5e',
            hint: latestScan?.failure_reason
                ? `Last scan could not run: ${latestScan.failure_reason}`
                : 'Last scan failed.',
        };
    }
    if (latestScan?.partial) {
        return {
            value: 'PARTIAL',
            color: '#fbbf24',
            hint: (latestScan?.tool_errors && latestScan.tool_errors[0])
                || 'Last scan finished, but one of its tools did not run.',
        };
    }
    if (status === 'completed') {
        return { value: 'OK', color: '#34d399', hint: 'Last scan finished.' };
    }
    if (status === 'running') {
        return { value: 'RUN', color: '#22d3ee', hint: 'A scan is running now.' };
    }
    return { value: 'IDLE', color: '#64748b', hint: 'Engine idle.' };
}
