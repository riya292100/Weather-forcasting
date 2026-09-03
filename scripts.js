/**
 * OpWeather for Business - Forensic Weather Reports & Meteorology
 * Client Application Logic & Interactive Features
 */

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    if (window.lucide) {
        lucide.createIcons();
    }

    // Initialize Hero Radar Animation
    initHeroRadarCanvas();

    // Initialize Report Simulator Initial Canvas
    initReportSimulatorVisuals('hail');

    // Setup Differentiator Tabs
    initDiffTabs();

    // Setup Accordion Toggles
    initAccordions();

    // Setup Case Filter Tabs
    initCaseFilters();

    // Setup Testimonial Carousel Auto-Play
    initTestimonialCarousel();

    // Initialize Interactive Weather Map (Google Maps Weather Experience)
    initWeatherMap();

    // Setup Search Trigger
    setupSearchModal();
});

/* ==========================================================================
   1. Hero Radar Sweep Canvas Animation
   ========================================================================== */
let radarAngle = 0;
function initHeroRadarCanvas() {
    const canvas = document.getElementById('heroRadarCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Resize canvas internal dimensions
    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Weather reflectivity cells
    const cells = [
        { x: 0.62, y: 0.45, r: 42, maxDbz: 65, color: 'rgba(239, 68, 68, 0.7)' },
        { x: 0.58, y: 0.42, r: 60, maxDbz: 55, color: 'rgba(249, 115, 22, 0.55)' },
        { x: 0.55, y: 0.50, r: 85, maxDbz: 45, color: 'rgba(234, 179, 8, 0.45)' },
        { x: 0.50, y: 0.55, r: 120, maxDbz: 35, color: 'rgba(34, 197, 94, 0.35)' }
    ];

    function renderRadar() {
        const w = canvas.getBoundingClientRect().width;
        const h = canvas.getBoundingClientRect().height;
        const cx = w / 2;
        const cy = h / 2;
        const maxRadius = Math.min(w, h) * 0.46;

        ctx.clearRect(0, 0, w, h);

        // Radar Background Grids
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.22)';
        ctx.lineWidth = 1;

        // Concentric Range Rings
        for (let i = 1; i <= 4; i++) {
            ctx.beginPath();
            ctx.arc(cx, cy, (maxRadius / 4) * i, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Crosshairs
        ctx.beginPath();
        ctx.moveTo(cx - maxRadius, cy);
        ctx.lineTo(cx + maxRadius, cy);
        ctx.moveTo(cx, cy - maxRadius);
        ctx.lineTo(cx, cy + maxRadius);
        ctx.stroke();

        // Draw Simulated Radar Reflectivity Clutter / Supercell Core
        cells.forEach(cell => {
            const grad = ctx.createRadialGradient(
                cx + (cell.x - 0.5) * w, cy + (cell.y - 0.5) * h, 2,
                cx + (cell.x - 0.5) * w, cy + (cell.y - 0.5) * h, cell.r
            );
            grad.addColorStop(0, cell.color);
            grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx + (cell.x - 0.5) * w, cy + (cell.y - 0.5) * h, cell.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rotating Sweep Line
        radarAngle += 0.025;
        if (radarAngle >= Math.PI * 2) radarAngle = 0;

        const sweepX = cx + Math.cos(radarAngle) * maxRadius;
        const sweepY = cy + Math.sin(radarAngle) * maxRadius;

        // Sweep gradient sector
        const sweepGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxRadius);
        sweepGrad.addColorStop(0, 'rgba(6, 182, 212, 0.25)');
        sweepGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');

        ctx.fillStyle = sweepGrad;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, maxRadius, radarAngle - 0.35, radarAngle);
        ctx.closePath();
        ctx.fill();

        // Main Sweep Line
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(sweepX, sweepY);
        ctx.stroke();

        // Incident Location Target Beacon (Marker)
        const targetX = cx + 24;
        const targetY = cy - 18;
        ctx.strokeStyle = '#f05514';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(targetX, targetY, 6, 0, Math.PI * 2);
        ctx.stroke();

        // Target Crosshair
        ctx.beginPath();
        ctx.moveTo(targetX - 10, targetY);
        ctx.lineTo(targetX + 10, targetY);
        ctx.moveTo(targetX, targetY - 10);
        ctx.lineTo(targetX, targetY + 10);
        ctx.stroke();

        requestAnimationFrame(renderRadar);
    }
    renderRadar();
}

/* ==========================================================================
   2. Differentiator Tabs Switcher
   ========================================================================== */
function initDiffTabs() {
    const tabButtons = document.querySelectorAll('.diff-tab-btn');
    const panes = document.querySelectorAll('.diff-pane');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');

            // Reset tabs
            tabButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            panes.forEach(p => p.classList.remove('active'));

            // Activate chosen
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            const targetPane = document.getElementById(targetId);
            if (targetPane) {
                targetPane.classList.add('active');
            }

            if (window.lucide) lucide.createIcons();
        });
    });
}

/* ==========================================================================
   3. Accordions
   ========================================================================== */
function initAccordions() {
    const accordionItems = document.querySelectorAll('.accordion-item');

    accordionItems.forEach(item => {
        const trigger = item.querySelector('.accordion-trigger');
        if (!trigger) return;

        trigger.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');

            // Close others for clean single-expand behavior
            accordionItems.forEach(otherItem => {
                otherItem.classList.remove('open');
                const otherTrigger = otherItem.querySelector('.accordion-trigger');
                if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
            });

            // Toggle clicked
            if (!isOpen) {
                item.classList.add('open');
                trigger.setAttribute('aria-expanded', 'true');
            }
        });
    });
}

/* ==========================================================================
   4. Case Filter Tabs
   ========================================================================== */
function initCaseFilters() {
    const filterPills = document.querySelectorAll('.filter-pill');
    const caseCards = document.querySelectorAll('.case-card');

    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            filterPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            const filter = pill.getAttribute('data-filter');

            caseCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

/* ==========================================================================
   5. Detailed Case Studies Modal Data & Controller
   ========================================================================== */
const caseStudiesData = {
    'slip-fall': {
        title: "Premises Liability: Black Ice & Sub-Surface Freeze/Thaw",
        venue: "Michigan 17th Circuit Court (Grand Rapids, MI)",
        counsel: "Defense Counsel for Commercial Property Owner",
        summary: "Plaintiff claimed serious orthopedic injury from falling on an icy exterior commercial walkway, alleging defendant was negligent in snow/ice removal 4 hours prior.",
        meteorologicalAnalysis: "OpWeather's forensic reconstruction proved that asphalt pavement temperatures remained at 34°F until 30 minutes prior to the fall, when an abrupt cloud break coupled with radiative cooling dropped the surface skin temperature to 29.5°F. Moisture formed as flash black ice directly from ambient humidity condensation, creating an unforeseen hazard with zero advance accumulation.",
        outcome: "The jury delivered a complete defense verdict based on CCM testimony demonstrating the hazard formed under the Ongoing Storm / Sudden Refreeze doctrine with no reasonable notice.",
        certifiedParameters: ["Sub-surface thermistor modeling", "Dew point depression", "Radiative heat balance", "Surface skin temperature: 29.5°F"]
    },
    'property-damage': {
        title: "Catastrophic Hail vs. Pre-Existing Wear & Tear",
        venue: "U.S. District Court, Northern District of Texas (Dallas)",
        counsel: "Commercial Insurer Coverage Litigation",
        summary: "Policyholder claimed a $4.8 million total roof replacement following a severe spring storm, alleging 2.5-inch hail shattered the membrane.",
        meteorologicalAnalysis: "Utilizing KFWS Dual-Pol radar data, Maximum Estimated Size of Hail (MESH) algorithms, and calibrated hydrometeor classification (HCL), OpWeather demonstrated the hail core at the specific building coordinates did not exceed 0.75 inches (dime size), possessing kinetic energy insufficient to puncture the TPO membrane.",
        outcome: "Case settled favorably for the insurer for under 15% of the claimed amount prior to trial.",
        certifiedParameters: ["KFWS Dual-Pol Level II radar", "MESH (Maximum Estimated Size of Hail)", "ZDR differential reflectivity: 0.85 dB", "Kinetic impact velocity"]
    },
    'claims-disputes': {
        title: "Disputed Date of Loss in Hurricane Wind Claim",
        venue: "Florida 11th Judicial Circuit (Miami-Dade)",
        counsel: "Property & Casualty Carrier SIU Division",
        summary: "Insured reported widespread hurricane structural damage dated to October 9, shortly after taking out an expanded high-value commercial policy.",
        meteorologicalAnalysis: "OpWeather's forensic hindcast of Hurricane Milton and historical tropical cyclone tracks proved that tropical storm-force wind gusts (>39 mph) never reached the subject coordinates on the reported date. In contrast, historical high-resolution archive scans proved the facility had sustained 78 mph gusts six months earlier during an unfiled event prior to policy inception.",
        outcome: "The claim was withdrawn with prejudice following production of the certified forensic meteorological affidavit.",
        certifiedParameters: ["HURDAT2 official reanalysis", "NEXRAD Level III Velocity Azimuth Display (VAD)", "1-minute ASOS anemometer logs", "Tropical storm wind radii"]
    },
    'auto-accidents': {
        title: "Commercial Interstate Multi-Vehicle Pileup",
        venue: "Pennsylvania Court of Common Pleas (Philadelphia County)",
        counsel: "Interstate Freight Fleet Defense",
        summary: "Plaintiff alleged commercial tractor-trailer was driving at unsafe speeds for atmospheric conditions during a multi-car collision on I-76.",
        meteorologicalAnalysis: "OpWeather proved that an abrupt micro-scale snow squall produced a 95% loss of visibility within 90 seconds. Pavement analysis calculated water and slush depth, proving hydroplaning friction loss occurred instantaneously and identically across all lanes regardless of driver braking action.",
        outcome: "Favorable mediation settlement with zero liability apportioned to freight carrier.",
        certifiedParameters: ["High-rate snow squall warning timeline", "Forward scatter visibility sensors", "Pavement friction coefficient (Mu)", "Hydroplaning water depth: 0.16 in"]
    },
    'criminal-cases': {
        title: "Alibi Verification & Visibility in Felony Trial",
        venue: "Cook County Circuit Court (Chicago, IL)",
        counsel: "Defense Counsel",
        summary: "An eyewitness claimed to clearly identify the defendant's facial features from 120 feet away at 8:45 PM on an unlit suburban thoroughfare.",
        meteorologicalAnalysis: "OpWeather's astronomical and forensic meteorology division calculated exact end-of-civil-twilight times, cloud cover opacity (100% overcast stratus), and torrential rainfall rates (1.4 in/hr). Illumination was computed at less than 0.02 lux, proving human facial recognition beyond 15 feet was physiologically impossible without artificial lighting.",
        outcome: "Full acquittal on all primary counts.",
        certifiedParameters: ["Astronomical solar elevation angle", "Cloud ceiling opacity attenuation", "Photometric ambient illuminance (lux)", "Precipitation optical extinction"]
    },
    'wrongful-death': {
        title: "Flash Flood Surge & Event Safety Evacuation",
        venue: "Travis County District Court (Austin, TX)",
        counsel: "Plaintiffs' Counsel in Municipal Tort",
        summary: "Tragic fatality during outdoor festival flash flooding where organizers claimed weather was an unprecedented, unforeseeable 'Act of God'.",
        meteorologicalAnalysis: "OpWeather reconstructed National Weather Service Dual-Pol radar QPE (Quantitative Precipitation Estimation) showing a convective train dumping 4.2 inches in 55 minutes upstream. OpWeather proved flash flood warnings had been delivered to the sector 78 minutes prior to river crest, demonstrating negligence in failure to initiate timely evacuation.",
        outcome: "Multi-million dollar policy-limit settlement reached for victim's family.",
        certifiedParameters: ["Dual-Pol QPE rainfall accumulation", "Hydrologic watershed runoff lag", "NWS warning polygon dissemination audit", "Flash flood guidance (FFG) exceedance"]
    }
};

function openCaseModal(caseId) {
    const caseData = caseStudiesData[caseId];
    if (!caseData) return;

    const modal = document.getElementById('caseDetailModal');
    const titleEl = document.getElementById('modalCaseTitle');
    const bodyEl = document.getElementById('modalCaseBody');

    titleEl.textContent = caseData.title;

    bodyEl.innerHTML = `
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px;">
            <span class="badge badge-brand">${caseData.venue}</span>
            <span class="badge badge-blue">${caseData.counsel}</span>
        </div>

        <h4 style="color:#fff;font-size:1.1rem;margin-bottom:6px;">Case Overview</h4>
        <p style="margin-bottom:18px;font-size:0.95rem;line-height:1.6;">${caseData.summary}</p>

        <h4 style="color:#fff;font-size:1.1rem;margin-bottom:6px;">OpWeather Forensic Meteorological Analysis</h4>
        <div style="background:#090e17;border-left:3px solid #f05514;padding:16px;border-radius:0 8px 8px 0;margin-bottom:18px;">
            <p style="margin:0;font-size:0.92rem;line-height:1.6;color:#cbd5e1;">${caseData.meteorologicalAnalysis}</p>
        </div>

        <h4 style="color:#fff;font-size:1.1rem;margin-bottom:6px;">Court Outcome & Legal Impact</h4>
        <p style="margin-bottom:18px;font-size:0.95rem;color:#34d399;font-weight:600;">${caseData.outcome}</p>

        <h4 style="color:#fff;font-size:0.95rem;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.06em;">Certified Parameters Evaluated</h4>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${caseData.certifiedParameters.map(p => `<span class="spec-tag" style="background:rgba(255,255,255,0.06);">${p}</span>`).join('')}
        </div>
    `;

    if (modal) {
        modal.showModal();
        if (window.lucide) lucide.createIcons();
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.close();
    }
}

/* ==========================================================================
   6. Interactive Forensic Report Reconstruction Simulator
   ========================================================================== */
function generateForensicReport(e) {
    if (e) e.preventDefault();

    const dateVal = document.getElementById('simDate').value;
    const locVal = document.getElementById('simLocation').value || 'Dallas, TX (75201)';
    const perilVal = document.getElementById('simPeril').value;
    const roleVal = document.getElementById('simRole').value;

    const reportViewer = document.getElementById('reportViewer');
    const reportRef = document.getElementById('reportRef');
    const reportDate = document.getElementById('reportDate');
    const reportLocation = document.getElementById('reportLocation');
    const reportPeril = document.getElementById('reportPeril');
    const findingsHeading = document.getElementById('findingsHeading');
    const findingsBody = document.getElementById('findingsBody');

    // Generate random reference docket
    const randDocket = Math.floor(1000 + Math.random() * 9000);
    reportRef.textContent = `AW-${new Date().getFullYear()}-${randDocket}-${locVal.slice(0,2).toUpperCase()}`;

    // Format Date
    if (dateVal) {
        const d = new Date(dateVal + 'T00:00:00');
        reportDate.textContent = d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    }

    reportLocation.textContent = locVal;

    // Narrative based on peril
    if (perilVal === 'hail') {
        reportPeril.textContent = 'Severe Hail & Convective Microburst';
        findingsHeading.textContent = `CCM Findings: Severe Hail Impact Verified (${locVal})`;
        findingsBody.textContent = `Comprehensive Level II NEXRAD Dual-Pol radar scan synthesis for ${locVal} on the target date confirms a supercell thunderstorm cell directly impacted the subject site between 16:22 and 17:10 local time. Maximum Estimated Size of Hail (MESH) reached 2.00 inches in diameter with a cross-correlation coefficient (CC) of 0.82 indicating confirmed hail stones mixed with torrential rainfall. Peak outflow winds clocked at 64 mph, sufficient to produce severe structural uplift and membrane puncture. Prepared for ${roleVal}.`;
    } else if (perilVal === 'ice') {
        reportPeril.textContent = 'Freezing Drizzle & Black Ice Refreeze';
        findingsHeading.textContent = `CCM Findings: Hazardous Black Ice & Pavement Freeze (${locVal})`;
        findingsBody.textContent = `Sub-hourly meteorological reconstruction at ${locVal} reveals ambient air temperatures fell below freezing (30.8°F) at 06:14 local time following a period of trace mist. Thermal inertia modeling confirms pavement surface temperatures remained sub-freezing, creating an invisible, rapid-onset glaze of black ice. No measurable snow preceded the event, supporting an unannounced hazardous accumulation prior to property maintenance operations. Prepared for ${roleVal}.`;
    } else if (perilVal === 'wind') {
        reportPeril.textContent = 'Severe Straight-Line Wind Microburst';
        findingsHeading.textContent = `CCM Findings: Straight-Line Outflow Exceeding 68 MPH (${locVal})`;
        findingsBody.textContent = `Velocity Azimuth Display (VAD) radar winds and high-resolution ground mesonet sensors at ${locVal} recorded a localized macroburst with peak straight-line winds of 71.4 mph at 14:38 local time. Directional vectors were uniform from 285° WNW, ruling out tornadic rotation and confirming straight-line wind shear as the proximate cause of structural facade separation. Prepared for ${roleVal}.`;
    } else if (perilVal === 'lightning') {
        reportPeril.textContent = 'Cloud-to-Ground Lightning Stroke';
        findingsHeading.textContent = `CCM Findings: Cloud-to-Ground Lightning Stroke within 320 Feet (${locVal})`;
        findingsBody.textContent = `National Lightning Detection Network (NLDN) precision sensors verified a -42.8 kA negative cloud-to-ground lightning discharge at exactly 20:18:41 local time within 320 feet of the target coordinates. Electromagnetic transient calculations support proximate electrical transformer overload and fire ignition. Prepared for ${roleVal}.`;
    } else {
        reportPeril.textContent = 'Torrential Rainfall & Flash Flood Inundation';
        findingsHeading.textContent = `CCM Findings: 100-Year Rainfall Rate & Flash Flooding (${locVal})`;
        findingsBody.textContent = `Quantitative Precipitation Estimation (QPE) radar algorithms indicate 3.85 inches of rainfall fell over ${locVal} in a 75-minute window, exceeding NOAA Atlas 14 100-year recurrence intervals. Runoff velocities were calculated to peak at 19:45 local time, precipitating sudden inundation before local drainage capacities could respond. Prepared for ${roleVal}.`;
    }

    // Render Canvas Visuals
    initReportSimulatorVisuals(perilVal);

    reportViewer.classList.add('active');

    // Smooth scroll to report
    reportViewer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function initReportSimulatorVisuals(perilType) {
    // 1. Radar Canvas
    const radarCanvas = document.getElementById('reportRadarCanvas');
    if (radarCanvas) {
        const ctx = radarCanvas.getContext('2d');
        radarCanvas.width = 400;
        radarCanvas.height = 200;

        ctx.fillStyle = '#0a0f1d';
        ctx.fillRect(0, 0, 400, 200);

        // Draw grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        for (let x = 40; x < 400; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 200);
            ctx.stroke();
        }
        for (let y = 40; y < 200; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(400, y);
            ctx.stroke();
        }

        // Concentric range circles
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
        ctx.beginPath();
        ctx.arc(200, 100, 40, 0, Math.PI * 2);
        ctx.arc(200, 100, 80, 0, Math.PI * 2);
        ctx.stroke();

        // Storm Reflectivity Blobs
        const stormGradient = ctx.createRadialGradient(210, 95, 10, 210, 95, 65);
        if (perilType === 'hail' || perilType === 'wind') {
            stormGradient.addColorStop(0, '#ef4444');
            stormGradient.addColorStop(0.3, '#f97316');
            stormGradient.addColorStop(0.6, '#eab308');
            stormGradient.addColorStop(0.85, '#22c55e');
            stormGradient.addColorStop(1, 'transparent');
        } else if (perilType === 'ice') {
            stormGradient.addColorStop(0, '#38bdf8');
            stormGradient.addColorStop(0.4, '#818cf8');
            stormGradient.addColorStop(0.8, '#c084fc');
            stormGradient.addColorStop(1, 'transparent');
        } else {
            stormGradient.addColorStop(0, '#06b6d4');
            stormGradient.addColorStop(0.4, '#0284c7');
            stormGradient.addColorStop(0.8, '#1e3a8a');
            stormGradient.addColorStop(1, 'transparent');
        }

        ctx.fillStyle = stormGradient;
        ctx.beginPath();
        ctx.ellipse(210, 95, 75, 45, 0.3, 0, Math.PI * 2);
        ctx.fill();

        // Crosshair Incident Site
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(200, 100, 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(190, 100);
        ctx.lineTo(210, 100);
        ctx.moveTo(200, 90);
        ctx.lineTo(200, 110);
        ctx.stroke();

        // Label
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '11px sans-serif';
        ctx.fillText('Incident Site Lat/Long', 150, 125);
    }

    // 2. Chronological Chart Canvas
    const chartCanvas = document.getElementById('reportChartCanvas');
    if (chartCanvas) {
        const ctx = chartCanvas.getContext('2d');
        chartCanvas.width = 400;
        chartCanvas.height = 200;

        ctx.fillStyle = '#0a0f1d';
        ctx.fillRect(0, 0, 400, 200);

        // Chart Axes
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(40, 20);
        ctx.lineTo(40, 170);
        ctx.lineTo(380, 170);
        ctx.stroke();

        // Grid lines
        for (let y = 50; y <= 140; y += 30) {
            ctx.beginPath();
            ctx.moveTo(40, y);
            ctx.lineTo(380, y);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
            ctx.stroke();
        }

        // Line 1: Primary Parameter (e.g. Wind or Temp or Precip)
        ctx.strokeStyle = '#f05514';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(40, 140);
        ctx.bezierCurveTo(120, 130, 160, 100, 200, 45); // peak at incident
        ctx.bezierCurveTo(240, 60, 300, 120, 380, 135);
        ctx.stroke();

        // Fill area under line
        const grad = ctx.createLinearGradient(0, 45, 0, 170);
        grad.addColorStop(0, 'rgba(240, 85, 20, 0.35)');
        grad.addColorStop(1, 'rgba(240, 85, 20, 0.0)');
        ctx.fillStyle = grad;
        ctx.lineTo(380, 170);
        ctx.lineTo(40, 170);
        ctx.fill();

        // Peak point marker
        ctx.fillStyle = '#f05514';
        ctx.beginPath();
        ctx.arc(200, 45, 5, 0, Math.PI * 2);
        ctx.fill();

        // Text Annotations
        ctx.fillStyle = '#f8fafc';
        ctx.font = '10px sans-serif';
        ctx.fillText('Peak Event (Incident Window)', 140, 35);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('-3 hrs', 40, 185);
        ctx.fillText('Time of Loss', 185, 185);
        ctx.fillText('+3 hrs', 345, 185);
    }
}

function printReport() {
    window.print();
}

/* ==========================================================================
   7. Testimonial Carousel
   ========================================================================== */
const testimonials = [
    {
        quote: "I have been most pleased with the services of OpWeather generally and with Steve (Wistar) specifically. A seasoned claims representative was present in court to witness Steve's direct examination and said later that he was the best trial expert he has ever seen. When I next need a weather expert witness, OpWeather will be the first to get the call.",
        author: "Trial Attorney",
        location: "Grand Rapids, MI"
    },
    {
        quote: "I am pleased to report that we have settled this complex matter with the other parties and will not be proceeding to trial. We appreciate all your assistance in this case and your excellent, defensible forensic report. It was a pleasure working with your team and we will reach out whenever weather causation is contested.",
        author: "Litigation Partner",
        location: "Pittsburgh, PA"
    },
    {
        quote: "I just wanted to let you know that our insurance carrier won the case yesterday with a complete defense verdict. When I spoke to the jury afterwards, all 8 jurors indicated that your expert testimony regarding the localized freeze/thaw timeline was the exact reason they changed their minds. You made a fantastic witness.",
        author: "Insurance Defense Litigator",
        location: "Philadelphia, PA"
    }
];

let currentTestimonialIndex = 0;
let testimonialInterval = null;

function setTestimonial(index) {
    currentTestimonialIndex = index;
    const card = document.getElementById('testimonialCard');
    const textEl = document.getElementById('testimonialText');
    const authorEl = document.getElementById('testimonialAuthor');
    const locationEl = document.getElementById('testimonialLocation');
    const dots = document.querySelectorAll('.carousel-dot');

    if (card) {
        card.style.opacity = '0';
        card.style.transform = 'translateY(10px)';
        card.style.transition = 'all 0.25s ease';

        setTimeout(() => {
            textEl.textContent = `"${testimonials[index].quote}"`;
            authorEl.textContent = `— ${testimonials[index].author}`;
            locationEl.textContent = testimonials[index].location;

            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === index);
            });

            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 200);
    }
}

function nextTestimonial() {
    const nextIdx = (currentTestimonialIndex + 1) % testimonials.length;
    setTestimonial(nextIdx);
}

function prevTestimonial() {
    const prevIdx = (currentTestimonialIndex - 1 + testimonials.length) % testimonials.length;
    setTestimonial(prevIdx);
}

function initTestimonialCarousel() {
    testimonialInterval = setInterval(nextTestimonial, 7000);
    const wrap = document.querySelector('.testimonials-carousel-wrap');
    if (wrap) {
        wrap.addEventListener('mouseenter', () => clearInterval(testimonialInterval));
        wrap.addEventListener('mouseleave', () => {
            clearInterval(testimonialInterval);
            testimonialInterval = setInterval(nextTestimonial, 7000);
        });
    }
}

/* ==========================================================================
   8. Search Lightbox Modal
   ========================================================================== */
function setupSearchModal() {
    const searchTriggerBtn = document.getElementById('searchTriggerBtn');
    const searchModal = document.getElementById('searchModal');

    if (searchTriggerBtn && searchModal) {
        searchTriggerBtn.addEventListener('click', () => {
            searchModal.showModal();
            const input = document.getElementById('globalSearchInput');
            if (input) input.focus();
        });
    }
}

const searchableItems = [
    { title: "Slip and Fall Reconstructions", desc: "Sub-surface pavement temperatures, black ice, melt-refreeze analysis.", link: "#case-types" },
    { title: "Hail Damage & Wind Verification", desc: "Maximum Estimated Size of Hail (MESH), microburst gust tracking.", link: "#case-types" },
    { title: "Daubert & Frye Legal Admissibility", desc: "Federal Rules of Evidence 702 scientific methodology compliance.", link: "#specs" },
    { title: "Interactive Report Generator", desc: "Generate on-screen certified report previews with dual-pol radar.", link: "#simulator" },
    { title: "Motor Vehicle Accident Forensics", desc: "Hydroplaning water depth, road spray, sun glare and fog analysis.", link: "#case-types" },
    { title: "Lightning Stroke NLDN Verification", desc: "Cloud-to-ground strike radius, peak amperage, and fire investigation.", link: "#case-types" },
    { title: "Certified Consulting Meteorologist (CCM)", desc: "Courtroom testimony and deposition cross-examination preparation.", link: "#consultation" }
];

function handleGlobalSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    const container = document.getElementById('searchResultsContainer');
    if (!container) return;

    if (!query) {
        container.innerHTML = searchableItems.map(item => `
            <div class="search-result-item" onclick="selectSearchResult('${item.link}')">
                <h5>${item.title}</h5>
                <p>${item.desc}</p>
            </div>
        `).join('');
        return;
    }

    const filtered = searchableItems.filter(item => 
        item.title.toLowerCase().includes(query) || 
        item.desc.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
        container.innerHTML = `<div style="padding:16px;text-align:center;color:#94a3b8;">No direct matches found. Contact our CCM team directly for specialized parameter archives.</div>`;
    } else {
        container.innerHTML = filtered.map(item => `
            <div class="search-result-item" onclick="selectSearchResult('${item.link}')">
                <h5>${item.title}</h5>
                <p>${item.desc}</p>
            </div>
        `).join('');
    }
}

function selectSearchResult(anchor) {
    closeModal('searchModal');
    const targetEl = document.querySelector(anchor);
    if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
    }
}

function openSampleReportModal() {
    const modal = document.getElementById('sampleReportModal');
    if (modal) modal.showModal();
}

/* ==========================================================================
   9. Consultation Intake Form Handler
   ========================================================================== */
function simulateFileUpload() {
    const dropzone = document.getElementById('fileDropzone');
    const dropText = document.getElementById('fileDropText');
    
    // Simulate attached file
    if (dropzone && dropText) {
        dropText.innerHTML = `<strong>Incident_Police_Scene_Report_ExhibitA.pdf</strong> (3.4 MB) — Attached`;
        dropzone.style.borderColor = '#10b981';
        dropzone.style.background = 'rgba(16, 185, 129, 0.1)';
    }
}

function handleConsultationSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('cName').value;
    const firm = document.getElementById('cFirm').value;

    const confirmModal = document.getElementById('confirmModal');
    if (confirmModal) {
        confirmModal.showModal();
        if (window.lucide) lucide.createIcons();
    }

    // Reset Form
    e.target.reset();
    const dropText = document.getElementById('fileDropText');
    const dropzone = document.getElementById('fileDropzone');
    if (dropText && dropzone) {
        dropText.textContent = 'Click or drag police report, scene photos, or pleadings here';
        dropzone.style.borderColor = '';
        dropzone.style.background = '';
    }
}

/* ==========================================================================
   10. Live Geospatial Weather & Radar Map (Google Maps Weather Integration)
   ========================================================================== */
let weatherMapInstance = null;
let radarTileLayers = [];
let radarTimestamps = [];
let currentRadarIndex = 0;
let isRadarPlaying = false;
let radarPlaybackTimer = null;
let activeIncidentMarker = null;
let activeLayers = {
    radar: true,
    temp: false,
    wind: false,
    alerts: false
};
let alertPolygonsLayer = null;
let tempHeatmapLayer = null;
let windVectorLayer = null;
let currentMapCity = 'Dallas, TX';

// City Profiles for Realistic Google Maps Weather Experience
const cityWeatherProfiles = {
    'Dallas, TX': {
        name: 'Dallas, Texas',
        lat: 32.7767, lng: -96.7970,
        temp: 74, condition: 'Scattered Severe Storms',
        high: 78, low: 62, icon: 'cloud-lightning', iconColor: '#fbbf24',
        wind: '18 mph S', humidity: '72%', aqi: 'AQI 32 (Good)',
        status: 'Active NEXRAD KFWS',
        hourly: [
            { time: 'Now', temp: '74°', rain: '70%' },
            { time: '1 PM', temp: '76°', rain: '85%' },
            { time: '2 PM', temp: '78°', rain: '90%' },
            { time: '3 PM', temp: '73°', rain: '60%' },
            { time: '4 PM', temp: '70°', rain: '30%' },
            { time: '5 PM', temp: '68°', rain: '10%' }
        ]
    },
    'New York, NY': {
        name: 'New York, New York',
        lat: 40.7128, lng: -74.0060,
        temp: 58, condition: 'Light Rain & Fog',
        high: 62, low: 51, icon: 'cloud-drizzle', iconColor: '#38bdf8',
        wind: '12 mph NE', humidity: '86%', aqi: 'AQI 42 (Good)',
        status: 'KOKX Radar Tracking',
        hourly: [
            { time: 'Now', temp: '58°', rain: '80%' },
            { time: '1 PM', temp: '59°', rain: '75%' },
            { time: '2 PM', temp: '61°', rain: '40%' },
            { time: '3 PM', temp: '62°', rain: '20%' },
            { time: '4 PM', temp: '60°', rain: '10%' },
            { time: '5 PM', temp: '57°', rain: '5%' }
        ]
    },
    'Chicago, IL': {
        name: 'Chicago, Illinois',
        lat: 41.8781, lng: -87.6298,
        temp: 46, condition: 'Windy & Overcast',
        high: 50, low: 39, icon: 'wind', iconColor: '#94a3b8',
        wind: '24 mph WNW', humidity: '64%', aqi: 'AQI 35 (Good)',
        status: 'KLOT Radar Tracking',
        hourly: [
            { time: 'Now', temp: '46°', rain: '15%' },
            { time: '1 PM', temp: '48°', rain: '10%' },
            { time: '2 PM', temp: '50°', rain: '10%' },
            { time: '3 PM', temp: '49°', rain: '15%' },
            { time: '4 PM', temp: '45°', rain: '20%' },
            { time: '5 PM', temp: '42°', rain: '25%' }
        ]
    },
    'Miami, FL': {
        name: 'Miami, Florida',
        lat: 25.7617, lng: -80.1918,
        temp: 83, condition: 'Tropical Downpours',
        high: 86, low: 76, icon: 'cloud-rain', iconColor: '#06b6d4',
        wind: '14 mph ESE', humidity: '82%', aqi: 'AQI 22 (Good)',
        status: 'KAMX Doppler Active',
        hourly: [
            { time: 'Now', temp: '83°', rain: '65%' },
            { time: '1 PM', temp: '84°', rain: '80%' },
            { time: '2 PM', temp: '85°', rain: '50%' },
            { time: '3 PM', temp: '83°', rain: '30%' },
            { time: '4 PM', temp: '81°', rain: '20%' },
            { time: '5 PM', temp: '80°', rain: '10%' }
        ]
    },
    'Los Angeles, CA': {
        name: 'Los Angeles, California',
        lat: 34.0522, lng: -118.2437,
        temp: 71, condition: 'Sunny & Clear',
        high: 75, low: 57, icon: 'sun', iconColor: '#f59e0b',
        wind: '8 mph WSW', humidity: '48%', aqi: 'AQI 55 (Moderate)',
        status: 'KVTX Clear View',
        hourly: [
            { time: 'Now', temp: '71°', rain: '0%' },
            { time: '1 PM', temp: '74°', rain: '0%' },
            { time: '2 PM', temp: '75°', rain: '0%' },
            { time: '3 PM', temp: '73°', rain: '0%' },
            { time: '4 PM', temp: '70°', rain: '0%' },
            { time: '5 PM', temp: '67°', rain: '0%' }
        ]
    },
    'Denver, CO': {
        name: 'Denver, Colorado',
        lat: 39.7392, lng: -104.9903,
        temp: 52, condition: 'Clear Sky / High Winds',
        high: 58, low: 36, icon: 'sun-medium', iconColor: '#f59e0b',
        wind: '19 mph W', humidity: '35%', aqi: 'AQI 28 (Good)',
        status: 'KFTG High Plains NEXRAD',
        hourly: [
            { time: 'Now', temp: '52°', rain: '0%' },
            { time: '1 PM', temp: '56°', rain: '0%' },
            { time: '2 PM', temp: '58°', rain: '5%' },
            { time: '3 PM', temp: '55°', rain: '5%' },
            { time: '4 PM', temp: '50°', rain: '0%' },
            { time: '5 PM', temp: '46°', rain: '0%' }
        ]
    },
    'London, UK': {
        name: 'London, United Kingdom',
        lat: 51.5074, lng: -0.1278,
        temp: 54, condition: 'Passing Showers',
        high: 57, low: 46, icon: 'cloud-drizzle', iconColor: '#38bdf8',
        wind: '15 mph SW', humidity: '78%', aqi: 'AQI 29 (Good)',
        status: 'Met Office Radar Network',
        hourly: [
            { time: 'Now', temp: '54°', rain: '55%' },
            { time: '1 PM', temp: '56°', rain: '40%' },
            { time: '2 PM', temp: '57°', rain: '20%' },
            { time: '3 PM', temp: '55°', rain: '15%' },
            { time: '4 PM', temp: '53°', rain: '10%' },
            { time: '5 PM', temp: '50°', rain: '5%' }
        ]
    }
};

function initWeatherMap() {
    const mapEl = document.getElementById('weatherMap');
    if (!mapEl || typeof L === 'undefined') return;

    // Default center at Dallas, TX
    const initialLat = 32.7767;
    const initialLng = -96.7970;

    weatherMapInstance = L.map('weatherMap', {
        center: [initialLat, initialLng],
        zoom: 7,
        zoomControl: true,
        attributionControl: false
    });

    // Dark cartographic basemap tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd'
    }).addTo(weatherMapInstance);

    // Add Attribution in bottom corner
    L.control.attribution({ position: 'bottomright', prefix: 'Map Data © OpenStreetMap, CartoDB • Live Radar © RainViewer' }).addTo(weatherMapInstance);

    // Add Incident Location Marker
    const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `<div style="background:#f05514;width:20px;height:20px;border-radius:50%;border:3px solid #ffffff;box-shadow:0 0 15px #f05514;display:flex;align-items:center;justify-content:center;color:#fff;"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });

    activeIncidentMarker = L.marker([initialLat, initialLng], { icon: customIcon }).addTo(weatherMapInstance);
    activeIncidentMarker.bindPopup(`<strong>Dallas, TX Investigation Site</strong><br>Lat: ${initialLat}° N, Lng: ${initialLng}° W<br><span style="color:#f05514;">Active NEXRAD Monitoring</span>`);

    // Map click listener: Drop marker anywhere and inspect localized weather
    weatherMapInstance.on('click', (e) => {
        const { lat, lng } = e.latlng;
        activeIncidentMarker.setLatLng([lat, lng]);
        activeIncidentMarker.bindPopup(`<strong>Selected Pinpoint Coordinates</strong><br>Lat: ${lat.toFixed(4)}°, Lng: ${lng.toFixed(4)}°<br><span style="color:#10b981;">Localized Atmosphere Computed</span>`).openPopup();

        // Update card
        updateMapWeatherCard(`Coords: ${lat.toFixed(3)}°, ${lng.toFixed(3)}°`, lat, lng);
    });

    // Fetch and initialize Live Doppler Radar Tiles from RainViewer API
    loadRainViewerRadar();

    // Initialize Card Data
    renderHourlyWeatherStrip(cityWeatherProfiles['Dallas, TX'].hourly);

    // Create Severe Weather Alerts Polygons
    initSevereAlertPolygons();
}

/**
 * Fetch and load real-time Doppler radar tile layers from RainViewer
 */
async function loadRainViewerRadar() {
    try {
        const response = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        if (!response.ok) throw new Error('Failed to fetch radar timestamps');
        const data = await response.json();

        // Get the last 8 past radar frames and up to 2 nowcast frames
        const pastFrames = data.radar.past.slice(-8);
        const nowcastFrames = data.radar.nowcast ? data.radar.nowcast.slice(0, 3) : [];
        const allFrames = [...pastFrames, ...nowcastFrames];

        radarTileLayers = [];
        radarTimestamps = allFrames;

        allFrames.forEach((frame, idx) => {
            const tileLayer = L.tileLayer(`https://tilecache.rainviewer.com${frame.path}/256/{z}/{x}/{y}/2/1_1.png`, {
                tileSize: 256,
                opacity: 0,
                zIndex: 200
            });
            tileLayer.addTo(weatherMapInstance);
            radarTileLayers.push(tileLayer);
        });

        // Set the latest past frame active (around index 7)
        currentRadarIndex = pastFrames.length - 1;
        if (radarTileLayers[currentRadarIndex]) {
            radarTileLayers[currentRadarIndex].setOpacity(0.85);
            updateRadarTimelineLabel(currentRadarIndex);
        }

        const scrubber = document.getElementById('radarScrubber');
        if (scrubber) {
            scrubber.max = allFrames.length - 1;
            scrubber.value = currentRadarIndex;
        }
    } catch (err) {
        console.warn('RainViewer live radar API unavailable, using high-res fallback radar simulation layer', err);
        // Fallback radar layer
        const fallbackRadar = L.tileLayer('https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913/{z}/{x}/{y}.png', {
            opacity: 0.8,
            zIndex: 200
        });
        if (activeLayers.radar) {
            fallbackRadar.addTo(weatherMapInstance);
            radarTileLayers = [fallbackRadar];
        }
    }
}

/**
 * Radar Playback Controls
 */
function toggleRadarPlayback() {
    isRadarPlaying = !isRadarPlaying;
    const playIcon = document.getElementById('radarPlayIcon');

    if (isRadarPlaying) {
        if (playIcon) playIcon.setAttribute('data-lucide', 'pause');
        radarPlaybackTimer = setInterval(() => {
            if (radarTileLayers.length === 0) return;
            const nextIdx = (currentRadarIndex + 1) % radarTileLayers.length;
            setRadarFrame(nextIdx);
        }, 800);
    } else {
        if (playIcon) playIcon.setAttribute('data-lucide', 'play');
        clearInterval(radarPlaybackTimer);
    }

    if (window.lucide) lucide.createIcons();
}

function setRadarFrame(frameIdx) {
    if (!radarTileLayers || radarTileLayers.length === 0) return;

    // Fade out previous
    if (radarTileLayers[currentRadarIndex]) {
        radarTileLayers[currentRadarIndex].setOpacity(0);
    }

    currentRadarIndex = frameIdx;

    // Fade in new
    if (radarTileLayers[currentRadarIndex]) {
        radarTileLayers[currentRadarIndex].setOpacity(0.85);
    }

    // Update scrubber slider
    const scrubber = document.getElementById('radarScrubber');
    if (scrubber) scrubber.value = frameIdx;

    updateRadarTimelineLabel(frameIdx);
}

function onScrubberChange(val) {
    setRadarFrame(parseInt(val, 10));
}

function updateRadarTimelineLabel(frameIdx) {
    const label = document.getElementById('radarTimeLabel');
    if (!label) return;

    const total = radarTimestamps.length;
    const pastCount = 8; // approx

    if (frameIdx < pastCount - 1) {
        const minsAgo = (pastCount - 1 - frameIdx) * 10;
        label.textContent = `Past Doppler: -${minsAgo} min`;
        label.style.color = '#94a3b8';
    } else if (frameIdx === pastCount - 1) {
        label.textContent = `🔴 Live NEXRAD Scan (Current)`;
        label.style.color = '#ef4444';
    } else {
        const minsFuture = (frameIdx - pastCount + 1) * 10;
        label.textContent = `⚡ Forecast Nowcast: +${minsFuture} min`;
        label.style.color = '#38bdf8';
    }
}

/**
 * Toggle Weather Overlays
 */
function toggleMapLayer(layerName) {
    activeLayers[layerName] = !activeLayers[layerName];
    const btn = document.getElementById(`layer${layerName.charAt(0).toUpperCase() + layerName.slice(1)}Btn`);

    if (btn) {
        btn.classList.toggle('active', activeLayers[layerName]);
    }

    if (layerName === 'radar') {
        radarTileLayers.forEach(layer => {
            if (activeLayers.radar) {
                layer.setOpacity(layer === radarTileLayers[currentRadarIndex] ? 0.85 : 0);
            } else {
                layer.setOpacity(0);
            }
        });
    } else if (layerName === 'alerts') {
        if (alertPolygonsLayer) {
            if (activeLayers.alerts) {
                weatherMapInstance.addLayer(alertPolygonsLayer);
            } else {
                weatherMapInstance.removeLayer(alertPolygonsLayer);
            }
        }
    } else if (layerName === 'temp') {
        if (!tempHeatmapLayer) {
            // Simulated temperature gradient polygons
            tempHeatmapLayer = L.circle([32.7767, -96.7970], {
                color: '#f97316',
                fillColor: '#ea580c',
                fillOpacity: 0.25,
                radius: 80000
            });
        }
        if (activeLayers.temp) {
            weatherMapInstance.addLayer(tempHeatmapLayer);
        } else {
            weatherMapInstance.removeLayer(tempHeatmapLayer);
        }
    } else if (layerName === 'wind') {
        if (!windVectorLayer) {
            windVectorLayer = L.layerGroup([
                L.marker([32.5, -96.5], { icon: L.divIcon({ html: '<span style="color:#06b6d4;font-size:18px;">💨 22mph →</span>', className: '' }) }),
                L.marker([33.1, -97.1], { icon: L.divIcon({ html: '<span style="color:#06b6d4;font-size:18px;">💨 28mph ↗</span>', className: '' }) })
            ]);
        }
        if (activeLayers.wind) {
            weatherMapInstance.addLayer(windVectorLayer);
        } else {
            weatherMapInstance.removeLayer(windVectorLayer);
        }
    }
}

/**
 * Severe Alert Polygons (Tornado Warning, Severe Thunderstorm, Flash Flood)
 */
function initSevereAlertPolygons() {
    const tornadoPolygon = L.polygon([
        [32.85, -97.10],
        [33.05, -96.85],
        [32.95, -96.55],
        [32.70, -96.80]
    ], {
        color: '#ef4444',
        fillColor: '#ef4444',
        fillOpacity: 0.28,
        weight: 2
    }).bindPopup('<strong style="color:#ef4444;">⚠️ NWS Severe Thunderstorm Warning</strong><br>60+ mph Winds & 1.75" Hail Verified<br>Polygon Active: Doppler Radar Indicated');

    const flashFloodPolygon = L.polygon([
        [32.55, -96.95],
        [32.75, -96.65],
        [32.65, -96.40],
        [32.45, -96.70]
    ], {
        color: '#0284c7',
        fillColor: '#0284c7',
        fillOpacity: 0.25,
        weight: 2
    }).bindPopup('<strong style="color:#0284c7;">🌊 Flash Flood Warning Polygon</strong><br>Rainfall Rate: 2.5 in/hr<br>Immediate Runoff Hazard');

    alertPolygonsLayer = L.layerGroup([tornadoPolygon, flashFloodPolygon]);
}

/**
 * Fly Map to City
 */
function flyMapTo(cityName, lat, lng) {
    if (!weatherMapInstance) return;

    currentMapCity = cityName;

    // Update preset pill active states
    document.querySelectorAll('.map-preset-pill').forEach(pill => {
        if (pill.textContent.includes(cityName.split(',')[0])) {
            pill.classList.add('active');
        } else {
            pill.classList.remove('active');
        }
    });

    weatherMapInstance.flyTo([lat, lng], 8, { duration: 1.2 });

    if (activeIncidentMarker) {
        activeIncidentMarker.setLatLng([lat, lng]);
        activeIncidentMarker.bindPopup(`<strong>${cityName} Weather Station</strong><br>Lat: ${lat.toFixed(4)}°, Lng: ${lng.toFixed(4)}°<br><span style="color:#f05514;">Live NEXRAD Streamed</span>`).openPopup();
    }

    updateMapWeatherCard(cityName, lat, lng);
}

/**
 * Update the Google Maps Weather Card Display
 */
function updateMapWeatherCard(locationName, lat, lng) {
    const profile = cityWeatherProfiles[locationName] || {
        name: locationName,
        temp: Math.floor(58 + Math.random() * 22),
        condition: 'Partly Cloudy',
        high: 76, low: 58,
        icon: 'cloud-sun', iconColor: '#fbbf24',
        wind: `${Math.floor(10 + Math.random() * 15)} mph W`,
        humidity: `${Math.floor(50 + Math.random() * 35)}%`,
        aqi: 'AQI 35 (Good)',
        hourly: [
            { time: 'Now', temp: '72°', rain: '20%' },
            { time: '1 PM', temp: '74°', rain: '25%' },
            { time: '2 PM', temp: '76°', rain: '15%' },
            { time: '3 PM', temp: '73°', rain: '10%' },
            { time: '4 PM', temp: '70°', rain: '5%' },
            { time: '5 PM', temp: '66°', rain: '0%' }
        ]
    };

    const locEl = document.getElementById('mapCardLocationName');
    const tempEl = document.getElementById('mapCardTemp');
    const condEl = document.getElementById('mapCardCondition');
    const highLowEl = document.getElementById('mapCardHighLow');
    const windEl = document.getElementById('mapCardWind');
    const humEl = document.getElementById('mapCardHumidity');
    const aqiEl = document.getElementById('mapCardAQI');
    const iconEl = document.getElementById('mapCardWeatherIcon');
    const linkEl = document.getElementById('mapGoogleMapsLink');

    if (locEl) locEl.textContent = profile.name;
    if (tempEl) tempEl.textContent = `${profile.temp}°`;
    if (condEl) condEl.textContent = profile.condition;
    if (highLowEl) highLowEl.textContent = `High: ${profile.high}° • Low: ${profile.low}°`;
    if (windEl) windEl.textContent = profile.wind;
    if (humEl) humEl.textContent = profile.humidity;
    if (aqiEl) aqiEl.textContent = profile.aqi;

    if (iconEl) {
        iconEl.innerHTML = `<i data-lucide="${profile.icon}" style="width:40px;height:40px;color:${profile.iconColor};"></i>`;
    }

    if (linkEl) {
        linkEl.href = `https://www.google.com/maps/search/weather+at+${encodeURIComponent(profile.name)}`;
    }

    renderHourlyWeatherStrip(profile.hourly);

    if (window.lucide) lucide.createIcons();
}

function renderHourlyWeatherStrip(hourlyData) {
    const strip = document.getElementById('mapHourlyStrip');
    if (!strip || !hourlyData) return;

    strip.innerHTML = hourlyData.map(h => `
        <div class="map-hourly-item">
            <span class="map-hourly-time">${h.time}</span>
            <span class="map-hourly-temp">${h.temp}</span>
            <span style="font-size:0.68rem;color:#38bdf8;">${h.rain}</span>
        </div>
    `).join('');
}

/**
 * Send Map Location to Forensic Simulator
 */
function sendLocationToSimulator() {
    const simLocationInput = document.getElementById('simLocation');
    const simulatorSection = document.getElementById('simulator');

    if (simLocationInput) {
        simLocationInput.value = currentMapCity;
        simLocationInput.style.borderColor = '#f05514';
        setTimeout(() => { simLocationInput.style.borderColor = ''; }, 1500);
    }

    if (simulatorSection) {
        simulatorSection.scrollIntoView({ behavior: 'smooth' });
    }
}