/**
 * Case Studies & Modal Inspector Module
 */
import { CaseStudy } from '../types';

export const caseStudiesData: Record<string, CaseStudy> = {
    'personal-injury': {
        title: 'Commercial Plaza Slip & Fall Ice Admissibility Analysis',
        category: 'Personal Injury Defense',
        badge: 'Rule 702 Admitted',
        claim: 'Plaintiff asserted that black ice accumulated on a commercial pedestrian ramp 6 hours prior to the fall and property management failed to mitigate.',
        investigation: 'OpWeather meteorologists conducted a surface energy balance reconstruction utilizing high-resolution ASOS thermodynamic surface observations, solar zenith angles, and hourly infrared ground cooling models within 0.4 miles of the incident site.',
        findings: 'Analysis established that surface pavement temperatures remained strictly above 34.2°F (1.2°C) during the alleged interval, with ambient relative humidity below dewpoint condensation thresholds. Flash freeze conditions were scientifically ruled out at the precise minute of injury.',
        evidence: [
            'ASOS 1-minute ground temperature telemetry',
            'NEXRAD dual-polarization precipitation absence confirmation',
            'Certified astronomical solar radiation calculation tables'
        ],
        courtOutcome: 'Summary judgment granted in favor of defense counsel; expert report affirmed under Daubert challenges.'
    },
    'property-insurance': {
        title: 'Multi-Family Roof Hail Date-of-Loss Validation',
        category: 'Property Insurance Dispute',
        badge: 'Appraisal Decisive',
        claim: 'Insured claimed catastrophic hail strike damage occurred during an active policy period on April 14, alleging $1.8M in structural roof losses.',
        investigation: 'OpWeather deployed Dual-Polarization NEXRAD Level-II radar algorithm analysis, computing hydrometeor classification (HCL), differential reflectivity (ZDR), and correlation coefficient (CC) down to 250-meter grid bins over the parcel.',
        findings: 'OpWeather proved that on the alleged date of loss, maximum hail diameter over the insured parcel did not exceed 0.25 inches (pea size), well below the 1.00-inch structural impact threshold. However, archival data proved a 2.25-inch severe hail swath impacted the structure 18 months prior during a predecessor carrier policy period.',
        evidence: [
            'NEXRAD Level-II Maximum Estimated Size of Hail (MESH) swaths',
            'NWS storm spotter ground-truth database cross-correlation',
            'Dual-pol correlation coefficient hail signature cross-sections'
        ],
        courtOutcome: 'Appraisal panel adopted OpWeather timeline verbatim; carrier indemnified with zero bad-faith exposure.'
    },
    'wind-catastrophe': {
        title: 'Commercial Port Crane Collapse & Tornado Path Reconstruction',
        category: 'Catastrophe & Maritime',
        badge: 'Federal Admissibility',
        claim: 'Operator alleged an unforecasted EF-2 tornado caused a container crane collapse, claiming Force Majeure / Act of God exemption under maritime charter.',
        investigation: 'Reconstructed microburst velocity vectors and Doppler storm-relative velocity (SRV) at 0.5° tilt angles alongside local anemometer logs.',
        findings: 'Proved the event was not a tornadic vortex, but a localized straight-line macroburst with peak gusts of 58 knots, which fell directly within the required operational design tie-down wind threshold prescribed by safety protocols.',
        evidence: [
            'Terminal Doppler Weather Radar (TDWR) radial velocity maps',
            'High-Resolution Rapid Refresh (HRRR) barometric pressure drops',
            'On-site anemometer frequency analysis'
        ],
        courtOutcome: 'Arbitration panel rejected Act of God defense; full recovery secured for charterer.'
    },
    'marine-cases': {
        title: 'Offshore Tugboat Capsizing & Sea State Reconstruction',
        category: 'Maritime & Admiralty',
        badge: 'Coast Guard Affirmed',
        claim: 'Vessel operator alleged sudden rogue sea swells exceeded navigation limits, resulting in loss of barge cargo during coastal transit.',
        investigation: 'WaveWatch III spectral wave model hindcast combined with NOAA National Data Buoy Center (NDBC) offshore sensor records and scatterometer wind data.',
        findings: 'Demonstrated significant wave height (Hs) was 7.2 ft with dominant periods of 8 seconds—entirely congruent with forecasted advisory conditions published 14 hours before departure.',
        evidence: [
            'NOAA Buoy 42019 accelerometer spectral energy density curves',
            'Copernicus satellite altimetry sea-surface height passes',
            'NWS marine high-seas forecast log issuance verification'
        ],
        courtOutcome: 'Admiralty court found unseaworthiness and voyage negligence; operator defense dismissed.'
    },
    'criminal-cases': {
        title: 'Vehicular Manslaughter Twilight Illumination Reconstruction',
        category: 'Criminal Defense',
        badge: 'Jury Trial Acquittal',
        claim: 'Prosecution argued driver operated vehicle recklessly without headlights during nightfall, striking pedestrian crossing roadway.',
        investigation: 'Astronomical ephemeris illumination modeling combining solar depression angles, civil twilight thresholds, and cloud optical depth calculations.',
        findings: 'Established that ambient natural illumination at the exact incident timestamp and coordinate was 18.4 lux (well within legal daylight equivalent civil twilight), corroborating defendant visibility.',
        evidence: [
            'US Naval Observatory certified solar altitude calculations',
            'GOES-16 visible channel solar transmittance reflectance values',
            'Photometric road surface luminance simulation model'
        ],
        courtOutcome: 'Expert testimony admitted under Frye standard; defendant acquitted of felony reckless manslaughter.'
    },
    'construction-delay': {
        title: '$14M Airport Terminal Expansion Severe Weather Delay Defense',
        category: 'Construction & Delay Claims',
        badge: 'Mediation Settlement',
        claim: 'General contractor sought 84-day excusable non-compensable schedule extension due to alleged unprecedented severe weather and precipitation anomalies.',
        investigation: 'Comparative 30-year NOAA climatological baseline analysis benchmarked against project critical-path concrete pour and crane pick schedules.',
        findings: 'Proved that 62 of the 84 claimed days experienced precipitation and temperature metrics within the normal 10-year return frequency; only 11 days met contractually defined abnormal weather criteria.',
        evidence: [
            'NOAA NCEI 30-year climatological normal matrices',
            'Daily ASOS precipitation accumulation versus contractual thresholds',
            'Sub-hourly frost penetration depth modeling'
        ],
        courtOutcome: 'Claim settled at mediation for less than 15% of initial contractor demand.'
    }
};

export function openCaseModal(caseId: string): void {
    const caseData = caseStudiesData[caseId];
    if (!caseData) return;

    const modal = document.getElementById('caseStudyModal') as HTMLDialogElement | null;
    const titleEl = document.getElementById('caseModalTitle');
    const badgeEl = document.getElementById('caseModalBadge');
    const claimEl = document.getElementById('caseModalClaim');
    const invEl = document.getElementById('caseModalInvestigation');
    const findEl = document.getElementById('caseModalFindings');
    const courtEl = document.getElementById('caseModalCourt');
    const listEl = document.getElementById('caseModalEvidenceList');

    if (titleEl) titleEl.textContent = caseData.title;
    if (badgeEl) badgeEl.textContent = caseData.badge;
    if (claimEl) claimEl.textContent = caseData.claim;
    if (invEl) invEl.textContent = caseData.investigation;
    if (findEl) findEl.textContent = caseData.findings;
    if (courtEl) courtEl.textContent = caseData.courtOutcome;

    if (listEl) {
        listEl.innerHTML = caseData.evidence.map(item => `<li>${item}</li>`).join('');
    }

    if (modal) {
        modal.showModal();
        if ((window as unknown as { lucide?: { createIcons: () => void } }).lucide) {
            (window as unknown as { lucide?: { createIcons: () => void } }).lucide?.createIcons();
        }
    }
}
