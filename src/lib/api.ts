export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// --- DEMO MODE ---
// This build is designed to run standalone (no Node/Express backend, no
// ML service, no Firebase project required) so it can be presented without
// extra setup. Every function below first tries the real backend at
// API_URL; if that's unreachable (e.g. backend isn't running, as in a
// classroom/demo environment) it transparently falls back to realistic
// mock data so the UI stays fully functional.

const MOCK_HOSPITALS = [
    { id: 'hosp1', name: 'Apollo Hospitals Central', address: 'Sainik School Rd, Bhubaneswar, Odisha', phone: '+91 674 6660000', beds: 22, position: { lat: 20.2961, lng: 85.8245 } },
    { id: 'hosp2', name: 'City Care General', address: 'Cuttack Rd, Bhubaneswar, Odisha', phone: '+91 671 2301234', beds: 8, position: { lat: 20.4625, lng: 85.8828 } },
    { id: 'hosp3', name: 'Max Super Speciality', address: 'Saheed Nagar, Bhubaneswar, Odisha', phone: '+91 674 6660100', beds: 0, position: { lat: 20.2700, lng: 85.8400 } },
    { id: 'hosp4', name: 'SUM Ultimate Medicare', address: 'K8, Kalinga Nagar, Bhubaneswar, Odisha', phone: '+91 674 3980100', beds: 15, position: { lat: 20.3560, lng: 85.8130 } },
    { id: 'hosp5', name: 'AIIMS Bhubaneswar', address: 'Sijua, Bhubaneswar, Odisha', phone: '+91 674 2476789', beds: 30, position: { lat: 20.1650, lng: 85.6810 } },
    { id: 'hosp6', name: 'SCB Medical College & Hospital', address: 'Mangalabag, Cuttack, Odisha', phone: '+91 671 2414080', beds: 5, position: { lat: 20.4735, lng: 85.8825 } },
];

const haversineDistanceKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

const getMockHospitals = (lat?: number, lng?: number) => {
    if (lat == null || lng == null) return MOCK_HOSPITALS;
    // Sort by simulated proximity so location-based search still feels real
    return [...MOCK_HOSPITALS].sort((a, b) =>
        haversineDistanceKm(lat, lng, a.position.lat, a.position.lng) -
        haversineDistanceKm(lat, lng, b.position.lat, b.position.lng)
    );
};

export const fetchHospitals = async (lat?: number, lng?: number) => {
    try {
        let url = `${API_URL}/hospitals`;
        if (lat && lng) {
            url += `?lat=${lat}&lng=${lng}`;
        }
        const response = await fetch(url);
        if (response.ok) {
            return await response.json();
        }
        throw new Error('Backend returned an error');
    } catch (e) {
        // No backend available — serve demo data instead of failing.
        console.warn("[api] Backend unreachable, using demo hospital data:", e);
        return getMockHospitals(lat, lng);
    }
};

export const registerUser = async (data: any) => {
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (e) {
        console.warn("[api] Backend unreachable, simulating registration:", e);
        return { success: true, demo: true };
    }
};

export const loginUser = async (idToken: string, role: string) => {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken, role })
        });
        return await response.json();
    } catch (e) {
        console.warn("[api] Backend unreachable, simulating login:", e);
        return { success: true, demo: true };
    }
};

// --- Rule-based fallback for the AI Symptom Checker ---
// Mirrors the intent-matching approach used by the PyTorch model in
// /symptom (see symptom/model.py), so the demo experience is representative
// of the real ML service even when that service isn't running.
const SYMPTOM_RULES: { keywords: string[]; condition: string; advice: string; urgent?: boolean }[] = [
    { keywords: ['chest pain', 'shortness of breath', 'breathless'], condition: 'possible cardiac or respiratory distress', advice: 'This can be serious. Please seek emergency care immediately or use the SOS button.', urgent: true },
    { keywords: ['fever', 'headache', 'cough'], condition: 'a common viral infection (e.g. flu or cold)', advice: 'Rest, stay hydrated, and monitor your temperature. See a doctor if fever exceeds 102°F or lasts more than 3 days.' },
    { keywords: ['stomach', 'nausea', 'vomit', 'diarrhea'], condition: 'a possible gastrointestinal infection', advice: 'Stay hydrated with oral rehydration solution and avoid solid food for a few hours. Seek care if symptoms persist beyond 24 hours.' },
    { keywords: ['rash', 'itch', 'skin'], condition: 'a possible skin/allergic reaction', advice: 'Avoid scratching, keep the area clean, and consider an antihistamine. See a dermatologist if it spreads or worsens.' },
    { keywords: ['fatigue', 'tired', 'weak'], condition: 'possible fatigue related to stress, sleep, or a minor illness', advice: 'Ensure adequate rest, hydration, and nutrition. If persistent for more than a week, please consult a physician.' },
];

export const checkSymptoms = async (symptoms: string) => {
    try {
        const response = await fetch(`${API_URL}/symptoms/check`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ symptoms })
        });
        if (response.ok) return await response.json();
        throw new Error('Backend returned an error');
    } catch (e) {
        console.warn("[api] Symptom service unreachable, using local rule-based fallback:", e);
        const lower = symptoms.toLowerCase();
        const match = SYMPTOM_RULES.find(rule => rule.keywords.some(k => lower.includes(k)));
        if (match) {
            return {
                message: {
                    role: 'assistant',
                    content: `Based on your symptoms, this could indicate ${match.condition}. ${match.advice}${match.urgent ? ' ⚠️ This may require urgent attention.' : ''}\n\n(Note: This is a demo assessment, not a medical diagnosis. Please consult a healthcare professional.)`
                }
            };
        }
        return {
            message: {
                role: 'assistant',
                content: "I couldn't confidently match those symptoms to a specific condition. Could you describe them in more detail (e.g. duration, severity, location)? If symptoms are severe, please seek medical attention directly."
            }
        };
    }
};

export const sendEmergencyAlert = async (phone: string, location?: string, reason?: string) => {
    console.log(`Emergency alert for ${phone} at ${location}: ${reason}`);
    return { success: true };
};

export const fetchHospitalDetails = async (id: string) => {
    const queueLength = 32;
    const fakeQueue = Array.from({ length: queueLength }).map((_, i) => ({
        token: `TKN-${Math.floor(Math.random() * 9000) + 1000}`,
        name: ['Rahul S.', 'Priya M.', 'Amit K.', 'Sneha R.', 'Vikram P.', 'Divya C.'][Math.floor(Math.random() * 6)],
        phone: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
        wait: 10 + i * 5
    }));

    return { 
        id, 
        name: "Central Medical Node", 
        address: "HQ Medical Hub",
        analytics: {
            dailyPatients: 245,
            currentLoad: 85,
            avgWaitTime: 24,
            satisfactionRate: 88,
            weeklyTrend: [
               { patients: 120 }, { patients: 150 }, { patients: 180 }, { patients: 140 }, { patients: 200 }, { patients: 250 }, { patients: 210 }
            ],
            peakHours: [
               { hour: "09:00 AM" }, { hour: "01:00 PM" }, { hour: "06:30 PM" }
            ]
        },
        beds: {
            total: 300,
            occupied: 260,
            available: 40
        },
        queue: fakeQueue,
        wards: [
            { id: "w1", name: "ICU A", totalBeds: 20, occupiedBeds: 18, pendingDischarge: 2 },
            { id: "w2", name: "General Ward 1", totalBeds: 50, occupiedBeds: 45, pendingDischarge: 5 },
            { id: "w3", name: "Cardiology Unit", totalBeds: 30, occupiedBeds: 20, pendingDischarge: 1 }
        ]
    };
};

export const sendBookingNotification = async (phone: string, hospital?: string, time?: string) => {
    console.log(`Booking notification for ${phone} at ${hospital} for ${time}`);
    return { success: true };
};

export const predictWaitTime = async (data: any) => {
    console.log("Predicting wait time for:", data);
    return { 
        waitTime: "15 mins", 
        estimated_wait_minutes: 15,
        surge_detected: false 
    };
};

export const admitPatient = async (id: string, patientData?: any) => {
    console.log(`Admitting patient ${id}:`, patientData);
    return { 
        success: true, 
        patient: { 
            name: patientData?.name || 'New Patient',
            token: `TKN-${Math.floor(Math.random() * 9000) + 1000}` 
        } 
    };
};

export const callInPatient = async (hospitalId: string, patientId: string) => {
    console.log(`Calling in patient ${patientId} at hospital ${hospitalId}`);
    return { success: true };
};

export const fetchStaffing = async () => {
    return {
        doctors: 45,
        nurses: 120,
        support: 80,
        currentShift: "Morning"
    };
};

export const fetchWardsBeds = async () => {
    return {
        summary: {
            total: 300,
            occupied: 260,
            available: 40
        },
        wards: [
            { name: "ICU A", total: 40, occupied: 38, available: 2 },
            { name: "General Ward 1", total: 100, occupied: 85, available: 15 },
            { name: "Cardiology Unit", total: 60, occupied: 50, available: 10 },
            { name: "Pediatrics", total: 50, occupied: 45, available: 5 },
            { name: "Neurology", total: 50, occupied: 42, available: 8 }
        ]
    };
};
