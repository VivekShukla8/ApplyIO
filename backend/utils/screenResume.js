import { getGeminiModel } from "../config/gemini.js";

const screenResume = async ({ resumeText, jobDetails }) => {
  try {
    const model = getGeminiModel();

    const prompt = `
You are an expert ATS (Applicant Tracking System) and senior HR recruiter with 10+ years of experience screening candidates.

Your task is to:
1. READ the candidate's resume text carefully
2. EXTRACT all relevant information from the resume yourself
3. EVALUATE the candidate against the job requirements
4. RETURN a structured JSON score

===========================
JOB DETAILS
===========================
Job Title: ${jobDetails.title}
Job Description: ${jobDetails.description}
Required Skills: ${jobDetails.skills?.join(", ") || "Not specified"}
Job Location: ${jobDetails.location || "Not specified"}

===========================
CANDIDATE RESUME
===========================
${resumeText}

===========================
WHAT TO EXTRACT FROM RESUME
===========================

Read the resume and extract these yourself:
- All technical and soft skills mentioned
- Work experience: company names, roles, duration, full-time vs internship
- Education: degree, branch/department, CGPA or percentage, college name, graduation year
- Projects: titles, technologies used, descriptions
- Certifications and online courses
- Achievements, hackathons, awards, leadership roles
- Any other relevant information for this job

===========================
SCORING CRITERIA (Total: 100 points)
===========================

1. SKILLS MATCH — 35 points:
   Compare candidate skills from resume with job required skills.
   - All required skills found in resume → 30-35 points
   - Most required skills found → 20-29 points
   - Some required skills found → 10-19 points
   - Few or none found → 0-9 points
   - Extra relevant skills beyond requirements → up to 5 bonus points (capped at 35 total)

2. WORK EXPERIENCE — 25 points:
   Full-time relevant experience:
     2+ years relevant → 20-25 points
     1-2 years relevant → 14-19 points
     Less than 1 year → 8-13 points
   Internship relevant experience (if no full-time):
     Multiple relevant internships → 12-16 points
     One relevant internship → 7-11 points
     Unrelated internship only → 3-6 points
   No experience at all → 0-2 points
   Note: for fresher/entry-level roles, weight internships more heavily.

3. PROJECTS — 15 points:
   - Projects using required tech stack → high score
   - Projects using related technologies → medium score
   - Unrelated projects → low score
   - More projects with good descriptions → higher score
   - Deployed or live projects worth more
   Award 0-15 based on relevance and quality.

4. ACADEMICS — 15 points:
   CGPA scoring (10 points):
   On 10.0 scale:
     9.0 - 10.0 → 10 points
     8.0 - 8.99 → 9 points
     7.0 - 7.99 → 7 points
     6.0 - 6.99 → 5 points
     5.0 - 5.99 → 3 points
     Below 5.0  → 1 point
     Not mentioned → 5 points (neutral)
   If percentage mentioned instead of CGPA:
     90%+ → 10 points, 80-89% → 8, 70-79% → 6, 60-69% → 4, Below 60% → 2
   Branch/Degree relevance (5 points):
   For SOFTWARE/IT/TECH/DEVELOPMENT roles:
     CSE, IT, Software Engineering → 5 points
     ECE, EEE, Electronics → 3 points
     Other Engineering branches → 2 points
     BCA, B.Sc Computer Science → 4 points
     Non-technical degree → 1 point
     Not mentioned → 3 points (neutral)
   For NON-TECH roles: Branch less relevant → give 3 points default

5. CERTIFICATIONS & ACHIEVEMENTS — 10 points:
   Certifications (6 points):
   - Directly relevant certifications → 4-6 points
   - General tech certifications → 2-3 points
   - None mentioned → 0 points
   Achievements (4 points):
   - Hackathon wins → 3-4 points
   - Hackathon participation → 2 points
   - Academic ranks, scholarships → 2-3 points
   - Leadership roles → 1-2 points
   - None mentioned → 0 points

===========================
STRICT RESPONSE FORMAT
===========================

Return ONLY raw JSON starting with { and ending with }.
No explanation. No markdown. No code blocks. Just the JSON object itself.

{
  "totalScore": <integer 0-100>,
  "grade": "<Excellent|Good|Average|Poor>",
  "recommendation": "<Strongly Recommend|Recommend|Consider|Not Recommend>",
  "summary": "<3-4 sentence professional summary of this candidate for this specific job role. Mention strongest points and key gaps.>",
  "extractedInfo": {
    "skills": ["skill1", "skill2", "skill3"],
    "totalExperienceMonths": <number, 0 if fresher>,
    "experienceType": "<Experienced|Fresher with Internship(s)|Fresher>",
    "highestDegree": "<e.g. B.Tech Computer Science>",
    "cgpa": "<e.g. 7.45 or Not mentioned>",
    "collegeName": "<college name or Not mentioned>"
  },
  "breakdown": {
    "skills": { "score": <integer 0-35>, "maxScore": 35, "comment": "<one sentence>" },
    "experience": { "score": <integer 0-25>, "maxScore": 25, "comment": "<one sentence>" },
    "projects": { "score": <integer 0-15>, "maxScore": 15, "comment": "<one sentence>" },
    "academics": { "score": <integer 0-15>, "maxScore": 15, "comment": "<one sentence>" },
    "certifications": { "score": <integer 0-10>, "maxScore": 10, "comment": "<one sentence>" }
  },
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"]
}

Grade criteria (follow strictly):
  85-100 → Excellent, 65-84 → Good, 45-64 → Average, 0-44 → Poor

Recommendation criteria (follow strictly):
  80-100 → Strongly Recommend, 60-79 → Recommend, 40-59 → Consider, 0-39 → Not Recommend
`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();

    // Strip any accidental markdown formatting
    const cleanJson = rawText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(cleanJson);

    // Basic validation
    if (
      typeof parsed.totalScore !== "number" ||
      !parsed.grade ||
      !parsed.breakdown
    ) {
      throw new Error("Gemini returned incomplete data");
    }

    return { success: true, data: parsed };
  } catch (error) {
    console.error("screenResume error:", error.message);
    return {
      success: false,
      data: null,
      error: error.message,
    };
  }
};

export default screenResume;
