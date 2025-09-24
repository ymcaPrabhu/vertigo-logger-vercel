// Configuration for different deployment environments
window.VERTIGO_CONFIG = {
    // For demo/development - using mock API
    API_BASE: '',

    // For production with separate backend (uncomment and update URL)
    // API_BASE: 'https://your-vertigo-api.railway.app',

    // Feature flags
    FEATURES: {
        REAL_AI: false,  // Set to true when backend API is deployed
        OFFLINE_MODE: true,
        DEMO_MODE: true  // Uses mock data when true
    },

    // Demo configuration
    DEMO: {
        // Pre-populated demo episodes for showcase
        episodes: [
            {
                id: 1,
                timestamp: new Date(Date.now() - 86400000 * 7).toISOString(),
                severity: 3,
                duration_minutes: 45,
                symptoms: "Spinning sensation, nausea",
                triggers: "Standing up quickly",
                location: "Home",
                activities_before: "Reading",
                medications_taken: "None",
                notes: "Mild episode after sitting for long period",
                ai_analysis: "Moderate episode likely triggered by positional changes. Consider gradual position changes and hydration."
            },
            {
                id: 2,
                timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
                severity: 2,
                duration_minutes: 20,
                symptoms: "Light dizziness",
                triggers: "Stress, lack of sleep",
                location: "Office",
                activities_before: "Working on computer",
                medications_taken: "Ibuprofen",
                notes: "Short episode during stressful day",
                ai_analysis: "Mild episode associated with stress factors. Consider stress management techniques."
            },
            {
                id: 3,
                timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
                severity: 4,
                duration_minutes: 120,
                symptoms: "Severe spinning, vomiting, balance issues",
                triggers: "Unknown",
                location: "Home",
                activities_before: "Sleeping",
                medications_taken: "Dramamine",
                notes: "Woke up with severe vertigo, lasted 2 hours",
                ai_analysis: "Severe episode with concerning duration. Recommend medical consultation for proper evaluation."
            }
        ],

        // Demo analytics data
        analytics: {
            total_episodes: 3,
            average_severity: 3.0,
            severity_distribution: [
                { severity: 2, count: 1 },
                { severity: 3, count: 1 },
                { severity: 4, count: 1 }
            ],
            trigger_frequency: [
                { trigger: "Standing up quickly", count: 1 },
                { trigger: "Stress", count: 1 },
                { trigger: "Unknown", count: 1 }
            ],
            monthly_trends: [
                { month: "2025-09", episode_count: 3, average_severity: 3.0 }
            ],
            duration_stats: {
                average_minutes: 61.7,
                median_minutes: 45,
                max_minutes: 120,
                min_minutes: 20
            }
        }
    }
};