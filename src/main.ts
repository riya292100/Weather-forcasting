/**
 * OpWeather Forensics - Main Application Entrypoint (TypeScript / Vite)
 */
import '../style.css';
import 'leaflet/dist/leaflet.css';
import { createIcons, icons } from 'lucide';

import { initHeroRadarCanvas } from './modules/radarCanvas';
import {
    initWeatherMap,
    flyMapTo,
    toggleRadarPlayback,
    onScrubberChange,
    toggleMapLayer,
    sendLocationToSimulator
} from './modules/weatherMap';
import {
    initReportSimulatorVisuals,
    generateForensicReport,
    printReport,
    openSampleReportModal
} from './modules/reportSimulator';
import { openCaseModal } from './modules/caseStudies';
import {
    initDiffTabs,
    initAccordions,
    initCaseFilters,
    initTestimonialCarousel,
    setTestimonialSlide,
    setupSearchModal,
    closeSearchModal,
    closeModal,
    handleGlobalSearch,
    simulateFileUpload,
    handleConsultationSubmit
} from './modules/uiInteractions';

// Expose functions globally for HTML template event listeners
declare global {
    interface Window {
        openCaseModal: typeof openCaseModal;
        flyMapTo: typeof flyMapTo;
        toggleRadarPlayback: typeof toggleRadarPlayback;
        onScrubberChange: typeof onScrubberChange;
        toggleMapLayer: typeof toggleMapLayer;
        sendLocationToSimulator: typeof sendLocationToSimulator;
        generateForensicReport: typeof generateForensicReport;
        printReport: typeof printReport;
        openSampleReportModal: typeof openSampleReportModal;
        setTestimonialSlide: typeof setTestimonialSlide;
        closeSearchModal: typeof closeSearchModal;
        closeModal: typeof closeModal;
        handleGlobalSearch: typeof handleGlobalSearch;
        simulateFileUpload: typeof simulateFileUpload;
        handleConsultationSubmit: typeof handleConsultationSubmit;
        lucide: {
            createIcons: () => void;
        };
    }
}

// Attach to window object
window.openCaseModal = openCaseModal;
window.flyMapTo = flyMapTo;
window.toggleRadarPlayback = toggleRadarPlayback;
window.onScrubberChange = onScrubberChange;
window.toggleMapLayer = toggleMapLayer;
window.sendLocationToSimulator = sendLocationToSimulator;
window.generateForensicReport = generateForensicReport;
window.printReport = printReport;
window.openSampleReportModal = openSampleReportModal;
window.setTestimonialSlide = setTestimonialSlide;
window.closeSearchModal = closeSearchModal;
window.closeModal = closeModal;
window.handleGlobalSearch = handleGlobalSearch;
window.simulateFileUpload = simulateFileUpload;
window.handleConsultationSubmit = handleConsultationSubmit;

window.lucide = {
    createIcons: () => {
        createIcons({ icons });
    }
};

// Application Initialization
function initApp(): void {
    // Initialize Lucide Icons
    window.lucide.createIcons();

    // Initialize Hero Doppler Canvas
    initHeroRadarCanvas();

    // Initialize Report Simulator Initial Visuals
    initReportSimulatorVisuals('hail');

    // Setup Tabs, Accordions, Filters & Carousels
    initDiffTabs();
    initAccordions();
    initCaseFilters();
    initTestimonialCarousel();

    // Initialize Interactive Weather Map (Google Maps Weather Experience)
    initWeatherMap();

    // Setup Global Search Lightbox
    setupSearchModal();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
