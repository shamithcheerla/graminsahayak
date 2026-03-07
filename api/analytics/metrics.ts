import type { VercelRequest, VercelResponse } from "@vercel/node";

export default function handler(req: VercelRequest, res: VercelResponse) {
    res.setHeader("Access-Control-Allow-Origin", "*");

    if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

    // Static metrics — for live data connect a database
    const metrics = {
        totalViews: 6900,
        applicationIntent: 3,
        mostViewedSchemes: [
            { name: "Ayushman Bharat (PM-JAY)", views: 2100 },
            { name: "PM-Kisan Samman Nidhi", views: 1560 },
            { name: "Pradhan Mantri Awas Yojana (PMAY)", views: 1240 },
            { name: "Sukanya Samriddhi Yojana", views: 980 },
            { name: "National Scholarship Portal (NSP)", views: 850 },
        ],
        regionInterest: [
            { region: "Uttar Pradesh", count: 1 },
            { region: "Bihar", count: 2 },
            { region: "Maharashtra", count: 1 },
            { region: "Punjab", count: 1 },
        ],
        categoryDemand: [
            { category: "Government", count: 2 },
            { category: "Healthcare", count: 2 },
            { category: "Education", count: 1 },
        ],
    };

    return res.status(200).json(metrics);
}
