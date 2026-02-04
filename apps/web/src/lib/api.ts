export interface DriverState {
    driver_id: string;
    full_name?: string;
    current_status: string;
    last_status_change: string;

    shift_drive_time_sec: number;
    shift_on_duty_sec: number;

    is_logged_in: boolean;
    is_engine_on: boolean;

    shift_pre_trip_completed: boolean;

    cycle_on_duty_history: Record<string, number>;

    // External ELD Data (Optional)
    external_drive_remaining_sec?: number;
    external_shift_remaining_sec?: number;
}

export const API_BASE = "http://localhost:8000/api";

// Mock Data
const MOCK_DRIVERS: DriverState[] = [
    {
        driver_id: 'd1',
        full_name: 'John Doe',
        current_status: 'ON',
        last_status_change: new Date(Date.now() - 3600000).toISOString(),
        shift_drive_time_sec: 14400, // 4 hours
        shift_on_duty_sec: 18000,   // 5 hours
        is_logged_in: true,
        is_engine_on: true,
        shift_pre_trip_completed: true,
        cycle_on_duty_history: {},
        external_drive_remaining_sec: 25200 // 7 hours
    },
    {
        driver_id: 'd2',
        full_name: 'Jane Smith',
        current_status: 'OFF',
        last_status_change: new Date(Date.now() - 7200000).toISOString(),
        shift_drive_time_sec: 0,
        shift_on_duty_sec: 0,
        is_logged_in: false,
        is_engine_on: false,
        shift_pre_trip_completed: false,
        cycle_on_duty_history: {}
    }
];

// Update to use authenticated endpoint
export async function fetchDrivers(token?: string | null): Promise<DriverState[]> {
    await new Promise(resolve => setTimeout(resolve, 600)); // Mock delay
    return MOCK_DRIVERS;
}

// IFTA Types
export interface IFTAStateRow {
    state: string;
    total_miles: number;
    taxable_miles: number;
    gallons: number;
    mpg: number;
    risk: 'HIGH' | 'MED' | 'LOW';
    flags: string[];
    fleets: { [filename: string]: number };
}

export interface IFTASummary {
    total_miles: number;
    total_gallons: number;
    fleet_mpg: number;
    known_fleets: string[];
}

export interface IFTAReport {
    summary: IFTASummary;
    states: IFTAStateRow[];
}

export const generateIFTAReport = async (miles: File[], fuel: File[], start: string, end: string): Promise<IFTAReport> => {
    await new Promise(resolve => setTimeout(resolve, 1500)); // Mock processing delay
    return {
        summary: {
            total_miles: 12500,
            total_gallons: 2000,
            fleet_mpg: 6.25,
            known_fleets: ['Fleet A', 'Fleet B']
        },
        states: [
            {
                state: 'TX',
                total_miles: 5000,
                taxable_miles: 5000,
                gallons: 800,
                mpg: 6.25,
                risk: 'LOW',
                flags: [],
                fleets: { 'Fleet A': 5000 }
            },
            {
                state: 'CA',
                total_miles: 7500,
                taxable_miles: 7500,
                gallons: 1200,
                mpg: 6.25,
                risk: 'MED',
                flags: ['Fuel gap'],
                fleets: { 'Fleet B': 7500 }
            }
        ]
    };
};

export const downloadIFTASchedule = async (report: IFTAReport) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    alert("Mock Download: IFTA_Schedule.xlsx");
};
