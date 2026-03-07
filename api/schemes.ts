import type { VercelRequest, VercelResponse } from "@vercel/node";

const schemes = [
    {
        id: "1",
        name: "Pradhan Mantri Awas Yojana (PMAY)",
        category: "Government",
        description:
            "A social welfare program to provide housing for the rural and urban poor. It offers financial assistance to build new houses or improve existing ones.",
        eligibility:
            "Families with no pucca house, low-income groups, and economically weaker sections.",
        documents: ["Aadhar Card", "Income Certificate", "Address Proof", "Bank Account Details"],
        deadline: "2026-12-31",
        lastUpdated: new Date().toISOString(),
        status: "Active",
        viewCount: 1240,
        minAge: 18,
        maxAge: 70,
        targetAudience: ["General", "Low Income"],
    },
    {
        id: "2",
        name: "National Scholarship Portal (NSP)",
        category: "Education",
        description:
            "A one-stop solution for various scholarship schemes provided by Central and State governments to students from Class 1 to PhD.",
        eligibility:
            "Students from minority communities, SC/ST categories, and low-income families with good academic records.",
        documents: ["Student ID", "Previous Year Marksheet", "Caste Certificate", "Income Certificate"],
        deadline: "2026-08-15",
        lastUpdated: new Date().toISOString(),
        status: "Closing Soon",
        viewCount: 850,
        minAge: 6,
        maxAge: 35,
        targetAudience: ["Student"],
    },
    {
        id: "3",
        name: "Ayushman Bharat (PM-JAY)",
        category: "Healthcare",
        description:
            "The world's largest health insurance scheme, providing a cover of up to 5 lakh rupees per family per year for secondary and tertiary care hospitalization.",
        eligibility: "Poor and vulnerable families identified based on the SECC database.",
        documents: ["Ration Card", "Aadhar Card", "Ayushman Card (if available)"],
        deadline: "2028-03-31",
        lastUpdated: new Date().toISOString(),
        status: "Active",
        viewCount: 2100,
        minAge: 0,
        maxAge: 100,
        targetAudience: ["General", "Family"],
    },
    {
        id: "4",
        name: "PM-Kisan Samman Nidhi",
        category: "Government",
        description:
            "An initiative by the government to provide income support to all landholding farmers' families to help them meet their farm related expenses.",
        eligibility: "Small and marginal farmers with land ownership up to 2 hectares.",
        documents: ["Land Records", "Bank Passbook", "Aadhar Card"],
        deadline: "2027-04-01",
        lastUpdated: new Date().toISOString(),
        status: "Updated",
        viewCount: 1560,
        minAge: 18,
        maxAge: 80,
        targetAudience: ["Farmer"],
    },
    {
        id: "5",
        name: "Digital India Internship Scheme",
        category: "Skill Development",
        description:
            "An opportunity for students to work on various projects under the Ministry of Electronics and Information Technology.",
        eligibility: "Indian students pursuing B.E/B.Tech, M.E/M.Tech, M.Sc(Electronics), MCA.",
        documents: ["College ID", "Recommendation Letter", "Marksheets"],
        deadline: "2026-05-30",
        lastUpdated: new Date().toISOString(),
        status: "Active",
        viewCount: 420,
        minAge: 18,
        maxAge: 25,
        targetAudience: ["Student", "Youth"],
    },
    {
        id: "6",
        name: "Sukanya Samriddhi Yojana",
        category: "Government",
        description:
            "A small deposit scheme for the girl child launched as a part of the 'Beti Bachao Beti Padhao' campaign.",
        eligibility: "Parents or legal guardians of a girl child below the age of 10 years.",
        documents: ["Birth Certificate of Girl Child", "Identity Proof of Parent", "Address Proof"],
        deadline: "2035-12-31",
        lastUpdated: new Date().toISOString(),
        status: "Active",
        viewCount: 980,
        minAge: 0,
        maxAge: 10,
        targetAudience: ["Girl Child", "Family"],
    },
    {
        id: "7",
        name: "Atal Pension Yojana",
        category: "Government",
        description:
            "A pension scheme for citizens in the unorganized sector, providing a guaranteed minimum pension of Rs. 1,000 to Rs. 5,000 per month.",
        eligibility:
            "Any citizen of India between 18 and 40 years of age having a savings bank account.",
        documents: ["Aadhar Card", "Bank Account Details", "Mobile Number"],
        deadline: "2029-12-31",
        lastUpdated: new Date().toISOString(),
        status: "Active",
        viewCount: 750,
        minAge: 18,
        maxAge: 40,
        targetAudience: ["General", "Unorganized Sector"],
    },
];

export default function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== "GET") {
        return res.status(405).json({ error: "Method not allowed" });
    }
    res.setHeader("Access-Control-Allow-Origin", "*");
    return res.status(200).json(schemes);
}
