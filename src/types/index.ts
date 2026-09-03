/**
 * OpWeather Forensics - TypeScript Type Definitions
 */

export interface HourlyForecast {
    time: string;
    temp: string;
    rain: string;
}

export interface CityWeatherProfile {
    name: string;
    lat: number;
    lng: number;
    temp: number;
    condition: string;
    high: number;
    low: number;
    icon: string;
    iconColor: string;
    wind: string;
    humidity: string;
    aqi: string;
    status: string;
    hourly: HourlyForecast[];
}

export interface RadarFrame {
    time: number;
    path: string;
}

export interface RainViewerResponse {
    version: string;
    generated: number;
    host: string;
    radar: {
        past: RadarFrame[];
        nowcast?: RadarFrame[];
    };
    satellite?: {
        infrared?: Array<{ time: number; path: string }>;
    };
}

export interface ActiveMapLayers {
    radar: boolean;
    temp: boolean;
    wind: boolean;
    alerts: boolean;
}

export interface CaseStudy {
    title: string;
    category: string;
    badge: string;
    claim: string;
    investigation: string;
    findings: string;
    evidence: string[];
    courtOutcome: string;
}

export type PerilType = 'hail' | 'freeze' | 'wind' | 'lightning' | 'flood';
