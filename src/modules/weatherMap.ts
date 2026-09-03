/**
 * Live Geospatial Weather & Radar Map Module (Google Maps Weather Integration)
 */
import * as L from 'leaflet';
import { ActiveMapLayers, CityWeatherProfile, HourlyForecast, RadarFrame, RainViewerResponse } from '../types';

let weatherMapInstance: L.Map | null = null;
let radarTileLayers: L.TileLayer[] = [];
export let radarTimestamps: RadarFrame[] = [];
let currentRadarIndex = 0;
let isRadarPlaying = false;
let radarPlaybackTimer: ReturnType<typeof setInterval> | null = null;
let activeIncidentMarker: L.Marker | null = null;
let alertPolygonsLayer: L.LayerGroup | null = null;
let tempHeatmapLayer: L.Circle | null = null;
let windVectorLayer: L.LayerGroup | null = null;
export let currentMapCity = 'Dallas, TX';

export const activeLayers: ActiveMapLayers = {
    radar: true,
    temp: false,
    wind: false,
    alerts: false
};

export const cityWeatherProfiles: Record<string, CityWeatherProfile> = {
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

export function initWeatherMap(): void {
    const mapEl = document.getElementById('weatherMap');
    if (!mapEl) return;

    const initialLat = 32.7767;
    const initialLng = -96.7970;

    weatherMapInstance = L.map('weatherMap', {
        center: [initialLat, initialLng],
        zoom: 7,
        zoomControl: true,
        attributionControl: false
    });

    // Dark basemap
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd'
    }).addTo(weatherMapInstance);

    L.control.attribution({ position: 'bottomright', prefix: 'Map Data © OpenStreetMap, CartoDB • Live Radar © RainViewer' }).addTo(weatherMapInstance);

    const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `<div style="background:#f05514;width:20px;height:20px;border-radius:50%;border:3px solid #ffffff;box-shadow:0 0 15px #f05514;display:flex;align-items:center;justify-content:center;color:#fff;"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });

    activeIncidentMarker = L.marker([initialLat, initialLng], { icon: customIcon }).addTo(weatherMapInstance);
    activeIncidentMarker.bindPopup(`<strong>Dallas, TX Investigation Site</strong><br>Lat: ${initialLat}° N, Lng: ${initialLng}° W<br><span style="color:#f05514;">Active NEXRAD Monitoring</span>`);

    weatherMapInstance.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        if (activeIncidentMarker) {
            activeIncidentMarker.setLatLng([lat, lng]);
            activeIncidentMarker.bindPopup(`<strong>Selected Pinpoint Coordinates</strong><br>Lat: ${lat.toFixed(4)}°, Lng: ${lng.toFixed(4)}°<br><span style="color:#10b981;">Localized Atmosphere Computed</span>`).openPopup();
        }
        updateMapWeatherCard(`Coords: ${lat.toFixed(3)}°, ${lng.toFixed(3)}°`);
    });

    loadRainViewerRadar();
    renderHourlyWeatherStrip(cityWeatherProfiles['Dallas, TX'].hourly);
    initSevereAlertPolygons();
}

async function loadRainViewerRadar(): Promise<void> {
    if (!weatherMapInstance) return;

    try {
        const response = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        if (!response.ok) throw new Error('Failed to fetch radar timestamps');
        const data: RainViewerResponse = await response.json();

        const pastFrames = data.radar.past.slice(-8);
        const nowcastFrames = data.radar.nowcast ? data.radar.nowcast.slice(0, 3) : [];
        const allFrames = [...pastFrames, ...nowcastFrames];

        radarTileLayers = [];
        radarTimestamps = allFrames;

        allFrames.forEach((frame) => {
            if (!weatherMapInstance) return;
            const tileLayer = L.tileLayer(`https://tilecache.rainviewer.com${frame.path}/256/{z}/{x}/{y}/2/1_1.png`, {
                tileSize: 256,
                opacity: 0,
                zIndex: 200
            });
            tileLayer.addTo(weatherMapInstance);
            radarTileLayers.push(tileLayer);
        });

        currentRadarIndex = pastFrames.length - 1;
        if (radarTileLayers[currentRadarIndex]) {
            radarTileLayers[currentRadarIndex].setOpacity(0.85);
            updateRadarTimelineLabel(currentRadarIndex);
        }

        const scrubber = document.getElementById('radarScrubber') as HTMLInputElement | null;
        if (scrubber) {
            scrubber.max = String(allFrames.length - 1);
            scrubber.value = String(currentRadarIndex);
        }
    } catch (err) {
        console.warn('RainViewer live radar API unavailable, using fallback Iowa Mesonet NEXRAD', err);
        const fallbackRadar = L.tileLayer('https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913/{z}/{x}/{y}.png', {
            opacity: 0.8,
            zIndex: 200
        });
        if (activeLayers.radar && weatherMapInstance) {
            fallbackRadar.addTo(weatherMapInstance);
            radarTileLayers = [fallbackRadar];
        }
    }
}

export function toggleRadarPlayback(): void {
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
        if (radarPlaybackTimer) clearInterval(radarPlaybackTimer);
    }

    if ((window as unknown as { lucide?: { createIcons: () => void } }).lucide) {
        (window as unknown as { lucide?: { createIcons: () => void } }).lucide?.createIcons();
    }
}

export function setRadarFrame(frameIdx: number): void {
    if (!radarTileLayers || radarTileLayers.length === 0) return;

    if (radarTileLayers[currentRadarIndex]) {
        radarTileLayers[currentRadarIndex].setOpacity(0);
    }

    currentRadarIndex = frameIdx;

    if (radarTileLayers[currentRadarIndex]) {
        radarTileLayers[currentRadarIndex].setOpacity(0.85);
    }

    const scrubber = document.getElementById('radarScrubber') as HTMLInputElement | null;
    if (scrubber) scrubber.value = String(frameIdx);

    updateRadarTimelineLabel(frameIdx);
}

export function onScrubberChange(val: string): void {
    setRadarFrame(parseInt(val, 10));
}

function updateRadarTimelineLabel(frameIdx: number): void {
    const label = document.getElementById('radarTimeLabel');
    if (!label) return;

    const pastCount = 8;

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

export function toggleMapLayer(layerName: keyof ActiveMapLayers): void {
    if (!weatherMapInstance) return;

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

function initSevereAlertPolygons(): void {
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

export function flyMapTo(cityName: string, lat: number, lng: number): void {
    if (!weatherMapInstance) return;

    currentMapCity = cityName;

    document.querySelectorAll('.map-preset-pill').forEach(pill => {
        if (pill.textContent && pill.textContent.includes(cityName.split(',')[0])) {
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

    updateMapWeatherCard(cityName);
}

export function updateMapWeatherCard(locationName: string): void {
    const profile: CityWeatherProfile = cityWeatherProfiles[locationName] || {
        name: locationName,
        lat: 0,
        lng: 0,
        temp: Math.floor(58 + Math.random() * 22),
        condition: 'Partly Cloudy',
        high: 76, low: 58,
        icon: 'cloud-sun', iconColor: '#fbbf24',
        wind: `${Math.floor(10 + Math.random() * 15)} mph W`,
        humidity: `${Math.floor(50 + Math.random() * 35)}%`,
        aqi: 'AQI 35 (Good)',
        status: 'Sensor Telemetry',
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
    const linkEl = document.getElementById('mapGoogleMapsLink') as HTMLAnchorElement | null;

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

    if ((window as unknown as { lucide?: { createIcons: () => void } }).lucide) {
        (window as unknown as { lucide?: { createIcons: () => void } }).lucide?.createIcons();
    }
}

function renderHourlyWeatherStrip(hourlyData: HourlyForecast[]): void {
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

export function sendLocationToSimulator(): void {
    const simLocationInput = document.getElementById('simLocation') as HTMLInputElement | null;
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
