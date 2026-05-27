import { useState } from 'react';
import axios from 'axios';
import { Upload, FileText, Download, Loader2, PenTool, Copy, RefreshCw } from 'lucide-react';
import { PDFDownloadLink, Document, Page, Text, StyleSheet } from '@react-pdf/renderer';

const pdfStyles = StyleSheet.create({
  page: { padding: 50, fontSize: 11.5, lineHeight: 1.6 },
  heading: { fontSize: 18, marginBottom: 25, fontWeight: 'bold' },
  paragraph: { marginBottom: 14, textAlign: 'justify' },
  signature: { marginTop: 45 }
});

function ResumePDF({ content }) {
  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.heading}>Professional Resume</Text>
        <Text>{content}</Text>
      </Page>
    </Document>
  );
}

function CoverLetterPDF({ content }) {
  const paragraphs = content.split('\n\n').filter(p => p.trim());
  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        {paragraphs.map((para, i) => (
          <Text key={i} style={pdfStyles.paragraph}>{para}</Text>
        ))}
        <Text style={pdfStyles.signature}>Sincerely,</Text>
        <Text style={pdfStyles.signature}>[Your Full Name]</Text>
      </Page>
    </Document>
  );
}

export default function ResumeAIStudio() {
  const [file, setFile] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [editedCoverLetter, setEditedCoverLetter] = useState('');
  const [generatingCover, setGeneratingCover] = useState(false);
  const [coverStyle, setCoverStyle] = useState('professional');
  const [activeTab, setActiveTab] = useState('preview');
  const [error, setError] = useState('');
  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    setCoverLetter('');
    setEditedCoverLetter('');
    const formData = new FormData();
    formData.append('resume', file);
    if (jobTitle) formData.append('jobTitle', jobTitle);
    if (jobDesc) formData.append('jobDesc', jobDesc);
    try {
      const res = await axios.post('http://localhost:5000/api/analyze', formData);
      setAnalysis(res.data.analysis);
      setResumeText(res.data.rawText);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze resume');
    } finally {
      setLoading(false);
    }
  };
  const generateCoverLetter = async () => {
    if (!resumeText || !jobDesc) {
      setError("Job description is required");
      return;
    }

    setGeneratingCover(true);
    try {
      const res = await axios.post('http://localhost:5000/api/generate-cover-letter', {
        resumeText,
        analysis,
        jobTitle,
        jobDesc,
        style: coverStyle
      });
      const newLetter = res.data.coverLetter;
      setCoverLetter(newLetter);
      setEditedCoverLetter(newLetter);
      setActiveTab('preview');
    } catch (err) {
      setError("Failed to generate cover letter");
    } finally {
      setGeneratingCover(false);
    }
  };
  const copyToClipboard = () => {
    navigator.clipboard.writeText(editedCoverLetter);
    alert("Cover letter copied to clipboard!");
  };
  return (
    <div className="min-h-screen bg-gray-950 text-white p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-3 bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
          AI Resume & Cover Letter Studio
        </h1>
        <p className="text-center text-gray-400 mb-12">Powered by Google Gemini 1.5 • Smart Analysis + Live Editing</p>

        {!analysis ? (
          <div className="grid lg:grid-cols-2 gap-10">
            <div className="bg-gray-900 rounded-3xl p-10 border border-gray-800">
              <div className="border-2 border-dashed border-gray-700 rounded-3xl p-16 text-center hover:border-blue-500 transition">
                <Upload className="w-20 h-20 mx-auto mb-6 text-blue-400" />
                <p className="text-2xl font-medium">Upload Your Resume</p>
                <p className="text-gray-500 mt-2">PDF format • Max 10MB</p>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="hidden"
                  id="resume"
                />
                <label htmlFor="resume" className="mt-8 block bg-blue-600 hover:bg-blue-700 px-10 py-4 rounded-2xl cursor-pointer mx-auto w-fit">
                  {file ? file.name : "Choose PDF"}
                </label>
              </div>
              <div className="mt-10 space-y-8">
                <div>
                  <label className="block text-sm mb-2">Target Job Title</label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-2xl px-5 py-4 focus:border-blue-500"
                    placeholder="Senior Software Engineer"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-2">Job Description <span className="text-red-400">*</span></label>
                  <textarea
                    value={jobDesc}
                    onChange={(e) => setJobDesc(e.target.value)}
                    rows={8}
                    className="w-full bg-gray-800 border border-gray-700 rounded-3xl px-5 py-4 focus:border-blue-500 resize-y"
                    placeholder="Paste full job description..."
                  />
                </div>
                <button
                  onClick={handleAnalyze}
                  disabled={loading || !file}
                  className="w-full py-6 rounded-3xl bg-gradient-to-r from-blue-600 to-purple-600 font-semibold text-lg disabled:opacity-60 flex items-center justify-center gap-3"
                >
                  {loading ? <Loader2 className="animate-spin" /> : <FileText />}
                  {loading ? "Analyzing with Gemini..." : "Analyze & Enhance Resume"}
                </button>
              </div>
            </div>
            <div className="bg-gray-900 rounded-3xl p-10 flex items-center">
              <div className="space-y-6">
                <h2 className="text-4xl font-semibold">Everything You Need</h2>
                <ul className="space-y-5 text-lg">
                  <li>✓ Deep AI Analysis + Scores</li>
                  <li>✓ Strengths, Weaknesses & Actionable Advice</li>
                  <li>✓ Fully Rewritten ATS-Optimized Resume</li>
                  <li>✓ Personalized Cover Letter Generator</li>
                  <li>✓ Live Editing + Real-time Preview</li>
                  <li>✓ Professional PDF Downloads</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            <div className="flex justify-between items-center">
              <h2 className="text-4xl font-bold">Analysis Results</h2>
              <button onClick={() => window.location.reload()} className="px-8 py-3 bg-gray-800 hover:bg-gray-700 rounded-2xl">
                New Resume
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: "OVERALL", value: analysis.overall_score, color: "emerald" },
                { label: "ATS", value: analysis.ats_score, color: "blue" },
                { label: "CONTENT", value: analysis.content_score, color: "purple" },
                { label: "IMPACT", value: analysis.impact_score, color: "amber" }
              ].map((s, i) => (
                <div key={i} className="bg-gray-900 rounded-3xl p-8 text-center">
                  <p className="text-xs uppercase tracking-widest text-gray-400">{s.label}</p>
                  <p className={`text-7xl font-bold text-${s.color}-400 mt-2`}>{s.value}</p>
                </div>
              ))}
            </div>
            <div className="bg-gray-900 rounded-3xl p-10">
              <h3 className="text-xl font-semibold mb-4">Career Insights</h3>
              <p className="text-gray-300 leading-relaxed">{analysis.insights}</p>
            </div>
            <div className="bg-gray-900 rounded-3xl p-8">
              <div className="flex justify-between mb-6">
                <h3 className="text-2xl font-semibold">Enhanced Resume</h3>
                <PDFDownloadLink
                  document={<ResumePDF content={analysis.enhanced_resume} />}
                  fileName="Enhanced_Resume.pdf"
                  className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 px-6 py-3 rounded-2xl"
                >
                  <Download /> Download Resume PDF
                </PDFDownloadLink>
              </div>
              <pre className="bg-black p-8 rounded-3xl text-sm whitespace-pre-wrap overflow-auto max-h-[500px] border border-gray-800">
                {analysis.enhanced_resume}
              </pre>
            </div>
            <div className="bg-gray-900 rounded-3xl p-8">
              <div className="flex items-center gap-4 mb-8">
                <PenTool className="text-emerald-400" size={32} />
                <h3 className="text-3xl font-semibold">Cover Letter Studio</h3>
              </div>
              {!coverLetter ? (
                <div className="text-center py-16">
                  <div className="flex justify-center gap-4 mb-8">
                    {['professional', 'enthusiastic', 'concise'].map(style => (
                      <button
                        key={style}
                        onClick={() => setCoverStyle(style)}
                        className={`px-8 py-3 rounded-2xl capitalize ${coverStyle === style ? 'bg-emerald-600' : 'bg-gray-800 hover:bg-gray-700'}`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={generateCoverLetter}
                    disabled={generatingCover}
                    className="bg-linear-to-r from-emerald-600 to-teal-600 px-14 py-5 rounded-3xl text-lg font-semibold flex items-center gap-3 mx-auto"
                  >
                    {generatingCover && <Loader2 className="animate-spin" />}
                    Generate Personalized Cover Letter
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex gap-4 mb-6">
                    <button onClick={generateCoverLetter} disabled={generatingCover} className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-2xl">
                      <RefreshCw size={18} /> Regenerate
                    </button>
                    <button onClick={copyToClipboard} className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-2xl">
                      <Copy size={18} /> Copy
                    </button>
                  </div>
                  <div className="flex border-b border-gray-700 mb-6">
                    <button onClick={() => setActiveTab('preview')} className={`px-8 py-4 ${activeTab === 'preview' ? 'border-b-2 border-emerald-400' : 'text-gray-400'}`}>Live Preview</button>
                    <button onClick={() => setActiveTab('edit')} className={`px-8 py-4 ${activeTab === 'edit' ? 'border-b-2 border-emerald-400' : 'text-gray-400'}`}>Edit</button>
                  </div>
                  <div className="grid lg:grid-cols-2 gap-8">
                    {activeTab === 'preview' ? (
                      <div className="bg-white text-gray-900 p-12 rounded-3xl min-h-[520px] leading-relaxed shadow-inner">
                        {editedCoverLetter.split('\n\n').map((p, i) => (
                          <p key={i} className="mb-6">{p}</p>
                        ))}
                        <div className="mt-12">
                          <p>Sincerely,</p>
                          <p className="mt-1">[Your Full Name]</p>
                        </div>
                      </div>
                    ) : (
                      <textarea
                        value={editedCoverLetter}
                        onChange={(e) => setEditedCoverLetter(e.target.value)}
                        className="w-full h-[520px] bg-gray-950 border border-gray-700 rounded-3xl p-8 text-sm leading-relaxed resize-y"
                      />
                    )}

                    <div className="space-y-6">
                      <PDFDownloadLink
                        document={<CoverLetterPDF content={editedCoverLetter} />}
                        fileName="Cover_Letter.pdf"
                        className="block w-full text-center bg-emerald-600 hover:bg-emerald-700 py-5 rounded-3xl font-semibold"
                      >
                        <Download className="inline mr-2" /> Download Cover Letter PDF
                      </PDFDownloadLink>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {error && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-900 text-red-100 px-8 py-4 rounded-2xl">{error}</div>}
      </div>
    </div>
  );
}