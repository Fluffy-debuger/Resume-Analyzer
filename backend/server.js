const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cors = require('cors');
require('dotenv').config();
const app = express();
app.use(cors());
app.use(express.json());
const upload = multer({ storage: multer.memoryStorage() });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const analyzePrompt = (resumeText, jobTitle, jobDesc) => `
You are a world-class senior recruiter and career coach.

Target Role: ${jobTitle || "Relevant Position"}
Job Description: ${jobDesc || "Not provided"}

Resume Content:
${resumeText}

Analyze deeply and return **ONLY valid JSON** (no extra text, no markdown):

{
  "overall_score": number (0-100),
  "ats_score": number (0-100),
  "content_score": number (0-100),
  "impact_score": number (0-100),
  "strengths": ["point1", "point2", ...],
  "weaknesses": ["point1", "point2", ...],
  "what_to_avoid": ["item1", "item2", ...],
  "what_to_add": ["item1", "item2", ...],
  "insights": "Detailed 4-6 sentence professional insight about the candidate's profile, potential, and career trajectory",
  "enhanced_resume": "Full professionally rewritten resume in clean Markdown format with strong action verbs and quantified achievements. Make it highly ATS-friendly."
}
`;

app.post('/api/analyze', upload.single('resume'), async (req, res) => {
  try {
    const { jobTitle, jobDesc } = req.body;
    const fileBuffer = req.file.buffer;
    const data = await pdfParse(fileBuffer);
    const resumeText = data.text;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const result = await model.generateContent(analyzePrompt(resumeText, jobTitle, jobDesc));
    const responseText = result.response.text();

    const jsonStart = responseText.indexOf('{');
    const jsonEnd = responseText.lastIndexOf('}') + 1;
    const cleanJson = responseText.slice(jsonStart, jsonEnd);

    const analysis = JSON.parse(cleanJson);

    res.json({ 
      success: true, 
      analysis, 
      rawText: resumeText 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/generate-cover-letter', async (req, res) => {
  try {
    const { resumeText, analysis, jobTitle, jobDesc, style = "professional" } = req.body;

    if (!resumeText || !jobDesc) {
      return res.status(400).json({ success: false, error: "Resume and job description required" });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
You are an expert cover letter writer.

Candidate Resume: 
${resumeText}

Analysis Summary:
Overall Score: ${analysis.overall_score}
Strengths: ${analysis.strengths.join(', ')}
Insights: ${analysis.insights}

Target Job: ${jobTitle || "the role"}
Job Description: ${jobDesc}

Write a highly personalized, authentic ${style} cover letter (max 380 words).
- Strong opening hook
- Highlight 2-3 relevant achievements with numbers
- Show enthusiasm and cultural fit
- Natural closing with call to action
- Avoid clichés

Return **only** the cover letter text. No explanations.
`;

    const result = await model.generateContent(prompt);
    let coverLetter = result.response.text().trim();

    if (coverLetter.includes("```")) {
      coverLetter = coverLetter.split("```")[1].replace(/markdown/gi, '').trim();
    }

    res.json({ success: true, coverLetter });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});