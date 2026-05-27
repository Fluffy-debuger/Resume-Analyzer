# AI Resume & Cover Letter Studio

A simple AI-powered web app that helps users improve their resume and generate personalized cover letters.

The project analyzes uploaded resumes against a target job role and provides:
- Resume scores
- Career insights
- ATS improvement suggestions
- Enhanced resume version
- Personalized cover letter generation

Built using React.js, Express, and Google Gemini API.

---

## Features

- Upload resume in PDF format
- Extract resume text automatically
- Analyze resume based on job description
- Generate ATS-style scores
- Suggest improvements and missing skills
- Rewrite resume in a cleaner format
- Generate personalized cover letters
- Download generated resume and cover letter as PDF
- Clean dark UI with live preview

---

## Tech Stack

### Frontend
- React.js

### Backend
- Node.js
- Express.js

### AI
- Google Gemini API

### Other Packages
- Multer
- pdf-parse
- cors
- dotenv

---

## Project Structure

```bash
Resume-Analyzer/
│
├── backend
│    ├── .env
│    └── server.js
├── frontend
│    ├── resumeanalyzer/
│         ├── src/
│              └── App.jsx
└── samples/
```
---

# Screenshots

## Home Page

![Home Page](sample\sample01.png)

## Resume Analysis

![Analysis](sample\sample02.png)

## Cover Letter Generator

![Cover Letter](sample\sample03.png)

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Fluffy-debuger/Resume-Analyzer.git
cd Resume-Analyzer
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create `.env` file

```env
GEMINI_API_KEY=your_api_key
```

### 4. Start the server

```bash
node server.js
```

Server runs on:

```bash
http://localhost:5000
```

---

## API Endpoints

### Analyze Resume

```http
POST /api/analyze
```

Form Data:
- `resume` -> PDF file
- `jobTitle`
- `jobDesc`

---

### Generate Cover Letter

```http
POST /api/generate-cover-letter
```

Body:

```json
{
  "resumeText": "",
  "analysis": {},
  "jobTitle": "",
  "jobDesc": "",
  "style": "professional"
}
```

---

## How It Works

1. User uploads a resume PDF
2. Resume text is extracted using `pdf-parse`
3. Resume content and job description are sent to Gemini API
4. AI returns:
   - Scores
   - Insights
   - Weaknesses
   - Enhanced resume
5. User can generate a personalized cover letter

---

## Future Improvements

- Multiple resume templates
- Login system
- Resume history
- Support for DOCX files
- More export options
- Skill gap analysis
- Better ATS keyword matching

---

## Sample Use Case

A student or fresher can:
- Upload their resume
- Paste a job description
- Get feedback instantly
- Improve ATS score
- Generate a role specific cover letter

---

## Notes

- PDF only supported currently
- Gemini API key required
- Basic validation added for uploads
