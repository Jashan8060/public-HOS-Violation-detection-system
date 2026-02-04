// Plain Language Violation Message Mapping
export interface ViolationMessage {
    title: string;
    explanation: string;
    action: string;
    severity: 'critical' | 'warning' | 'info';
}

export const getPlainLanguageViolation = (ruleId: string, description?: string): ViolationMessage => {
    const mapping: Record<string, ViolationMessage> = {
        'US_11H': {
            title: 'Driving Time Limit Exceeded',
            explanation: 'Driver exceeded the 11-hour driving limit without taking proper rest.',
            action: 'Ensure driver takes at least 10 consecutive hours off-duty or sleeper berth.',
            severity: 'critical'
        },
        'US_14H': {
            title: 'Duty Window Limit Exceeded',
            explanation: 'Driver exceeded the 14-hour on-duty window since shift start.',
            action: 'Driver must take a 10-hour break to reset the duty window.',
            severity: 'critical'
        },
        'US_30M_BREAK': {
            title: 'Missing Required 30-Minute Break',
            explanation: 'Driver drove more than 8 hours without taking a required 30-minute break.',
            action: 'Log a break of at least 30 minutes (OFF or SB status).',
            severity: 'critical'
        },
        'US_70H_8DAY': {
            title: '70-Hour Cycle Limit Exceeded',
            explanation: 'Driver exceeded 70 hours of on-duty time in an 8-day period.',
            action: 'Driver needs 34 consecutive hours off-duty to restart the cycle.',
            severity: 'critical'
        },
        'US_34H_RESTART': {
            title: '34-Hour Restart Requirement Not Met',
            explanation: 'Attempted cycle restart did not include 34 consecutive hours off-duty.',
            action: 'Ensure the restart period includes full 34 hours off-duty/sleeper berth.',
            severity: 'warning'
        },
        'SESSION_ERROR': {
            title: 'Invalid Driving Session',
            explanation: 'Driver was logged as driving without being logged in or with engine off.',
            action: 'Verify driver login status and engine hours match driving records.',
            severity: 'critical'
        },
        'LOG_SEQUENCE': {
            title: 'Invalid Status Transition',
            explanation: 'The sequence of duty status changes does not follow logical patterns.',
            action: 'Review the duty status log for inconsistencies or missing entries.',
            severity: 'warning'
        },
        'ODOMETER_INTEGRITY': {
            title: 'Odometer Reading Issue',
            explanation: 'Odometer reading appears inconsistent or went backwards.',
            action: 'Verify odometer readings are recorded accurately for each event.',
            severity: 'warning'
        },
        'ENGINE_HOURS_INTEGRITY': {
            title: 'Engine Hours Discrepancy',
            explanation: 'Engine hours do not match expected progression.',
            action: 'Check engine hour readings for accuracy and proper ELD synchronization.',
            severity: 'warning'
        },
        'PRETRIP_MISSING': {
            title: 'Pre-Trip Inspection Not Completed',
            explanation: 'Driver started driving without completing required pre-trip inspection.',
            action: 'Complete pre-trip inspection (DVIR) before beginning shift.',
            severity: 'warning'
        },
        'SHIPPING_DOCS_MISSING': {
            title: 'Missing Shipping Documents',
            explanation: 'Required shipping documents were not logged while driving.',
            action: 'Ensure all shipping documents are logged when transporting cargo.',
            severity: 'warning'
        },
        'DVIR_REMINDER': {
            title: 'Daily DVIR Check Due',
            explanation: 'Reminder to verify that a daily vehicle inspection report exists.',
            action: 'Ensure DVIR is completed for this day.',
            severity: 'info'
        }
    };

    return mapping[ruleId] || {
        title: description || ruleId,
        explanation: 'A compliance issue was detected that requires attention.',
        action: 'Review the event details and consult HOS regulations for guidance.',
        severity: 'warning'
    };
};

// Helper to get severity badge class
export const getSeverityBadgeClass = (severity: 'critical' | 'warning' | 'info') => {
    const classes = {
        critical: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border-red-300 dark:border-red-700',
        warning: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700',
        info: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700'
    };
    return classes[severity];
};
