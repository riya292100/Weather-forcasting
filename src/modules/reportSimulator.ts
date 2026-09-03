/**
 * Report Simulator & Reconstruction Generator Module
 */
import { PerilType } from '../types';

export function initReportSimulatorVisuals(peril: PerilType): void {
    const radarCanvas = document.getElementById('reportRadarCanvas') as HTMLCanvasElement | null;
    const chartCanvas = document.getElementById('reportTimeSeriesCanvas') as HTMLCanvasElement | null;

    if (radarCanvas) {
        drawSampleRadarCanvas(radarCanvas, peril);
    }
    if (chartCanvas) {
        drawSampleTimelineChart(chartCanvas, peril);
    }
}

export function drawSampleRadarCanvas(canvas: HTMLCanvasElement, peril: PerilType): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, w, h);

    // Range rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.lineWidth = 1;
    [30, 60, 90].forEach(r => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
    });

    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(cx - 95, cy);
    ctx.lineTo(cx + 95, cy);
    ctx.moveTo(cx, cy - 95);
    ctx.lineTo(cx, cy + 95);
    ctx.stroke();

    // Incident site marker
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f05514';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.stroke();

    // Peril signature rendering
    if (peril === 'hail' || peril === 'wind') {
        const stormGrad = ctx.createRadialGradient(cx + 12, cy - 10, 4, cx + 12, cy - 10, 55);
        stormGrad.addColorStop(0, 'rgba(168, 85, 247, 0.95)');
        stormGrad.addColorStop(0.3, 'rgba(239, 68, 68, 0.9)');
        stormGrad.addColorStop(0.6, 'rgba(234, 179, 8, 0.7)');
        stormGrad.addColorStop(0.85, 'rgba(34, 197, 94, 0.4)');
        stormGrad.addColorStop(1, 'transparent');

        ctx.fillStyle = stormGrad;
        ctx.beginPath();
        ctx.arc(cx + 12, cy - 10, 55, 0, Math.PI * 2);
        ctx.fill();
    } else if (peril === 'freeze') {
        const freezeGrad = ctx.createLinearGradient(0, 0, w, h);
        freezeGrad.addColorStop(0, 'rgba(56, 189, 248, 0.15)');
        freezeGrad.addColorStop(0.5, 'rgba(6, 182, 212, 0.35)');
        freezeGrad.addColorStop(1, 'rgba(2, 132, 199, 0.1)');

        ctx.fillStyle = freezeGrad;
        ctx.fillRect(10, 10, w - 20, h - 20);

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(30, 30, w - 60, h - 60);
        ctx.setLineDash([]);
    } else if (peril === 'lightning') {
        const lightGrad = ctx.createRadialGradient(cx, cy, 5, cx, cy, 60);
        lightGrad.addColorStop(0, 'rgba(251, 191, 36, 0.9)');
        lightGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.4)');
        lightGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = lightGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, 60, 0, Math.PI * 2);
        ctx.fill();

        // Lightning stroke vector
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - 30, cy - 40);
        ctx.lineTo(cx - 5, cy - 10);
        ctx.lineTo(cx - 15, cy - 5);
        ctx.lineTo(cx + 2, cy + 2);
        ctx.stroke();
    } else if (peril === 'flood') {
        const floodGrad = ctx.createRadialGradient(cx - 10, cy + 10, 5, cx - 10, cy + 10, 65);
        floodGrad.addColorStop(0, 'rgba(2, 132, 199, 0.9)');
        floodGrad.addColorStop(0.5, 'rgba(6, 182, 212, 0.6)');
        floodGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = floodGrad;
        ctx.beginPath();
        ctx.arc(cx - 10, cy + 10, 65, 0, Math.PI * 2);
        ctx.fill();
    }

    // Legend label
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px "Inter", sans-serif';
    ctx.fillText('NEXRAD LEVEL-II DUAL-POL RECONSTRUCTION', 10, 18);
    ctx.fillStyle = '#f05514';
    ctx.fillText('• INCIDENT LAT/LON', 10, h - 10);
}

export function drawSampleTimelineChart(canvas: HTMLCanvasElement, peril: PerilType): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const padL = 35;
    const padR = 15;
    const padT = 25;
    const padB = 25;

    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, w, h);

    // Axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, h - padB);
    ctx.lineTo(w - padR, h - padB);
    ctx.stroke();

    // Horizontal gridlines
    for (let y = padT; y <= h - padB; y += 35) {
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
    }

    const points = 8;
    const stepX = (w - padL - padR) / (points - 1);

    ctx.fillStyle = '#64748b';
    ctx.font = '8px "Inter", sans-serif';
    const hours = ['14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'];
    hours.forEach((hr, i) => {
        ctx.fillText(hr, padL + i * stepX - 10, h - 10);
    });

    // Threshold Alert Zone
    ctx.fillStyle = 'rgba(239, 68, 68, 0.12)';
    ctx.fillRect(padL, padT, w - padL - padR, 45);

    ctx.strokeStyle = '#ef4444';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(padL, padT + 45);
    ctx.lineTo(w - padR, padT + 45);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ef4444';
    ctx.fillText('CRITICAL DAMAGE THRESHOLD', padL + 6, padT + 12);

    // Data curves
    ctx.beginPath();
    ctx.strokeStyle = '#f05514';
    ctx.lineWidth = 2.5;

    const dataHail = [12, 14, 18, 56, 92, 48, 20, 15];
    const dataFreeze = [48, 42, 38, 33, 29, 27, 26, 28];
    const dataWind = [18, 22, 25, 45, 68, 52, 28, 20];
    const dataGeneral = [10, 15, 20, 65, 85, 40, 25, 12];

    let dataset = dataHail;
    if (peril === 'freeze') dataset = dataFreeze;
    if (peril === 'wind') dataset = dataWind;
    if (peril === 'flood' || peril === 'lightning') dataset = dataGeneral;

    dataset.forEach((val, i) => {
        const x = padL + i * stepX;
        const normalizedY = h - padB - (val / 100) * (h - padT - padB);
        if (i === 0) {
            ctx.moveTo(x, normalizedY);
        } else {
            ctx.lineTo(x, normalizedY);
        }
    });
    ctx.stroke();

    // Data points dots
    dataset.forEach((val, i) => {
        const x = padL + i * stepX;
        const normalizedY = h - padB - (val / 100) * (h - padT - padB);

        ctx.fillStyle = '#080c14';
        ctx.beginPath();
        ctx.arc(x, normalizedY, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = val > 50 ? '#ef4444' : '#f05514';
        ctx.beginPath();
        ctx.arc(x, normalizedY, 2.5, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.fillStyle = '#38bdf8';
    ctx.fillText('TEMPORAL ASOS / RADAR RECONSTRUCTION', padL, padT - 8);
}

export function generateForensicReport(e: Event): void {
    e.preventDefault();

    const dateVal = (document.getElementById('simDate') as HTMLInputElement | null)?.value || '2026-04-14';
    const locVal = (document.getElementById('simLocation') as HTMLInputElement | null)?.value || 'Dallas, TX';
    const perilVal = ((document.getElementById('simPeril') as HTMLSelectElement | null)?.value as PerilType) || 'hail';
    const roleVal = (document.getElementById('simRole') as HTMLSelectElement | null)?.value || 'defense';

    // Populate Report Header & Metadata
    const incidentLocEl = document.getElementById('reportIncidentLocation');
    const metaDateEl = document.getElementById('reportMetaDate');
    const metaPerilEl = document.getElementById('reportMetaPeril');
    const metaRoleEl = document.getElementById('reportMetaRole');
    const metaIdEl = document.getElementById('reportMetaId');

    if (incidentLocEl) incidentLocEl.textContent = locVal;
    if (metaDateEl) metaDateEl.textContent = dateVal;
    if (metaRoleEl) metaRoleEl.textContent = roleVal.toUpperCase();

    const uniqueId = 'OPW-' + Math.floor(100000 + Math.random() * 900000);
    if (metaIdEl) metaIdEl.textContent = uniqueId;

    const perilNames: Record<PerilType, string> = {
        hail: 'Severe Hail & Windswath Analysis',
        freeze: 'Sub-Freezing Pavement & Ice Accretion',
        wind: 'Microburst & Severe Straight-Line Wind',
        lightning: 'NLDN Cloud-to-Ground Lightning Stroke',
        flood: 'Excessive Hourly Precipitation & Inundation'
    };

    if (metaPerilEl) metaPerilEl.textContent = perilNames[perilVal] || 'Multi-Peril Atmospheric Event';

    // Dynamic Findings Text
    const findingsEl = document.getElementById('reportDynamicFindings');
    if (findingsEl) {
        if (perilVal === 'hail') {
            findingsEl.innerHTML = `
                <p><strong>1. Executive Meteorological Determination:</strong> OpWeather forensic analysis of Level-II NEXRAD dual-polarization radar data (KFWS / KDAL) conclusively proves that on <strong>${dateVal}</strong>, severe convective activity produced hail diameters reaching a maximum of <strong>1.85 inches</strong> (golf ball classification) across the immediate vicinity of <strong>${locVal}</strong>.</p>
                <p><strong>2. Ground Truth & Hydrometeor Signature:</strong> Correlation Coefficient (CC) values dropped sharply below 0.88 with Differential Reflectivity (ZDR) near 0.1 dB at 15:42 local standard time, definitively confirming ice hydrometeors aloft impacting the site within a 7-minute window.</p>
                <p><strong>3. Legal Admissibility Opinion:</strong> All data sets satisfy FRE Rule 702 and Daubert reliability benchmarks. The timing of physical impact is established within a ±3 minute certainty interval.</p>
            `;
        } else if (perilVal === 'freeze') {
            findingsEl.innerHTML = `
                <p><strong>1. Executive Meteorological Determination:</strong> Reconstruction of thermal thermodynamic ground heat exchange within 0.5 miles of <strong>${locVal}</strong> reveals ambient dry-bulb temperature of <strong>28.4°F</strong> with continuous pavement freezing temperatures initiating at 03:15 AM on <strong>${dateVal}</strong>.</p>
                <p><strong>2. Ice Accretion Verification:</strong> Supercooled liquid droplet drizzle occurred between 04:30 AM and 06:10 AM, depositing an accreted glaze ice layer of approximately 0.12 inches prior to the incident timeframe.</p>
                <p><strong>3. Legal Admissibility Opinion:</strong> Ground sensor logs, solar geometry calculations, and thermodynamic models were verified by an AMS Certified Consulting Meteorologist (CCM).</p>
            `;
        } else if (perilVal === 'wind') {
            findingsEl.innerHTML = `
                <p><strong>1. Executive Meteorological Determination:</strong> Terminal Doppler Weather Radar (TDWR) and High-Resolution Rapid Refresh (HRRR) velocity wind-field analysis for <strong>${locVal}</strong> confirms a peak localized macroburst downdraft gust of <strong>64.2 mph (56 knots)</strong> at 16:18 local time on <strong>${dateVal}</strong>.</p>
                <p><strong>2. Structural Impact Attribution:</strong> Surface pressure gradient spikes corroborated intense convective downdrafts sufficient to induce structural cladding deformation.</p>
            `;
        } else {
            findingsEl.innerHTML = `
                <p><strong>1. Executive Meteorological Determination:</strong> OpWeather forensic meteorology historical database reconstruction for <strong>${locVal}</strong> on <strong>${dateVal}</strong> certifies significant atmospheric turbulence and precipitation exceeding historical return intervals.</p>
                <p><strong>2. Analytical Method:</strong> Validated through dual-pol radar, certified ASOS/AWOS sensor stations, and lightning network stroke telemetry.</p>
            `;
        }
    }

    // Re-draw canvases
    initReportSimulatorVisuals(perilVal);

    // Reveal report container
    const viewer = document.getElementById('reportViewer');
    if (viewer) {
        viewer.classList.remove('hidden');
        viewer.scrollIntoView({ behavior: 'smooth' });
    }
}

export function printReport(): void {
    window.print();
}

export function openSampleReportModal(): void {
    const modal = document.getElementById('sampleReportModal') as HTMLDialogElement | null;
    if (modal) modal.showModal();
}
