import { useState, useRef, useEffect } from "react";

// ── Mock Doctor Dataset ──────────────────────────────────────────────
const DOCTORS = [
  { id: 1, name: "Dr. Priya Sharma", specialization: "Oncology", hospital: "Tata Memorial Hospital", city: "Mumbai", fee: 1500, rating: 4.9, experience: 18, lat: 19.0044, lng: 72.8375 },
  { id: 2, name: "Dr. Arjun Mehta", specialization: "Oncology", hospital: "AIIMS Delhi", city: "Delhi", fee: 800, rating: 4.8, experience: 22, lat: 28.5672, lng: 77.2100 },
  { id: 3, name: "Dr. Kavitha Nair", specialization: "Infectious Disease (HIV)", hospital: "NIMHANS", city: "Bangalore", fee: 1200, rating: 4.7, experience: 15, lat: 12.9398, lng: 77.5963 },
  { id: 4, name: "Dr. Ramesh Iyer", specialization: "Endocrinology (Diabetes)", hospital: "Fortis Hospital", city: "Chennai", fee: 1800, rating: 4.8, experience: 20, lat: 13.0827, lng: 80.2707 },
  { id: 5, name: "Dr. Sunita Gupta", specialization: "Pulmonology (Pneumonia)", hospital: "PGI Chandigarh", city: "Chandigarh", fee: 700, rating: 4.6, experience: 12, lat: 30.7333, lng: 76.7794 },
  { id: 6, name: "Dr. Anil Bose", specialization: "Cardiology", hospital: "Apollo Hospital", city: "Hyderabad", fee: 2000, rating: 4.9, experience: 25, lat: 17.3850, lng: 78.4867 },
  { id: 7, name: "Dr. Meera Joshi", specialization: "Endocrinology (Diabetes)", hospital: "KEM Hospital", city: "Mumbai", fee: 900, rating: 4.5, experience: 10, lat: 19.0044, lng: 72.8375 },
  { id: 8, name: "Dr. Vikram Singh", specialization: "Oncology", hospital: "Rajiv Gandhi Cancer Institute", city: "Delhi", fee: 1100, rating: 4.7, experience: 16, lat: 28.6139, lng: 77.2090 },
  { id: 9, name: "Dr. Lata Krishnan", specialization: "Infectious Disease (HIV)", hospital: "Manipal Hospital", city: "Bangalore", fee: 1600, rating: 4.8, experience: 14, lat: 12.9352, lng: 77.6245 },
  { id: 10, name: "Dr. Deepak Patel", specialization: "Pulmonology (Pneumonia)", hospital: "Narayana Health", city: "Kolkata", fee: 1000, rating: 4.6, experience: 13, lat: 22.5726, lng: 88.3639 },
  { id: 11, name: "Dr. Nandita Roy", specialization: "Neurology", hospital: "NIMHANS", city: "Bangalore", fee: 1400, rating: 4.7, experience: 17, lat: 12.9398, lng: 77.5963 },
  { id: 12, name: "Dr. Sanjay Kapoor", specialization: "Cardiology", hospital: "Medanta Medicity", city: "Gurugram", fee: 2500, rating: 4.9, experience: 28, lat: 28.4595, lng: 77.0266 },
];

const SPECIALIZATIONS = ["All", "Oncology", "Infectious Disease (HIV)", "Endocrinology (Diabetes)", "Pulmonology (Pneumonia)", "Cardiology", "Neurology"];

const DIET_PLANS = {
  Cancer: {
    eat: ["Leafy greens (spinach, kale)", "Berries (antioxidants)", "Cruciferous vegetables", "Turmeric & ginger", "Whole grains", "Lean proteins (fish, legumes)"],
    avoid: ["Processed meats", "Alcohol", "Refined sugar", "Trans fats", "Charred/burnt foods"],
    routine: ["Light morning walk 20 min", "Meditation & stress relief", "Sleep 8 hours minimum", "Stay well hydrated (2.5L water)"],
  },
  Diabetes: {
    eat: ["Bitter gourd (karela)", "Fenugreek seeds", "Whole grains (brown rice, oats)", "Legumes & lentils", "Non-starchy vegetables", "Low-GI fruits (guava, papaya)"],
    avoid: ["White rice & white bread", "Sugary drinks & juices", "Fried snacks", "Full-fat dairy", "High-GI fruits (mango, banana in excess)"],
    routine: ["30-min brisk walk after meals", "Monitor blood glucose daily", "Eat at fixed times", "Avoid late-night eating"],
  },
  HIV: {
    eat: ["High protein foods (eggs, chicken, fish)", "Zinc-rich foods (pumpkin seeds)", "Vitamin C foods (citrus, amla)", "Probiotics (curd, yogurt)", "Iron-rich foods (spinach, dates)"],
    avoid: ["Raw/undercooked meat", "Unpasteurized dairy", "Street food with hygiene risk", "Alcohol & smoking", "Excessive caffeine"],
    routine: ["Adhere strictly to ART medication schedule", "Regular health checkups", "Adequate sleep 8-9 hours", "Gentle exercise as tolerated"],
  },
  Pneumonia: {
    eat: ["Warm broths & soups", "Honey & ginger tea", "Vitamin C rich foods", "Turmeric milk", "Soft, easy-to-digest foods", "Plenty of fluids"],
    avoid: ["Cold beverages & ice cream", "Dairy (can increase mucus)", "Fried & oily foods", "Smoking", "Alcohol"],
    routine: ["Deep breathing exercises", "Steam inhalation twice daily", "Rest as much as possible", "Keep environment warm & humidified"],
  },
  General: {
    eat: ["Seasonal fruits & vegetables", "Whole grains", "Lean proteins", "Healthy fats (nuts, seeds, olive oil)", "Adequate water (2L+)"],
    avoid: ["Ultra-processed foods", "Excess sugar & salt", "Trans fats", "Excess alcohol"],
    routine: ["30 min moderate exercise daily", "7-8 hours sleep", "Regular health checkups", "Stress management"],
  },
};

const EMERGENCY_KEYWORDS = [
  "stage 3", "stage 4", "severe chest pain", "difficulty breathing", "can't breathe",
  "heart attack", "stroke", "unconscious", "severe bleeding", "sudden vision loss",
  "seizure", "anaphylaxis", "overdose", "suicidal", "collapse"
];

// ── Helpers ──────────────────────────────────────────────────────────
function scoreDoctor(doc, budget) {
  const feeScore = budget ? Math.max(0, 1 - doc.fee / budget) : 0.5;
  return (doc.rating / 5) * 0.6 + feeScore * 0.2 + (doc.experience / 30) * 0.2;
}

function isEmergency(text) {
  return EMERGENCY_KEYWORDS.some(k => text.toLowerCase().includes(k));
}

function detectDisease(text) {
  const t = text.toLowerCase();
  if (t.includes("cancer") || t.includes("tumor") || t.includes("oncol")) return "Cancer";
  if (t.includes("hiv") || t.includes("aids") || t.includes("immunodeficiency")) return "HIV";
  if (t.includes("diabet") || t.includes("blood sugar") || t.includes("insulin")) return "Diabetes";
  if (t.includes("pneumon") || t.includes("lung") || t.includes("cough") || t.includes("breathing")) return "Pneumonia";
  return "General";
}

function matchSpecialization(disease) {
  if (disease === "Cancer") return "Oncology";
  if (disease === "HIV") return "Infectious Disease (HIV)";
  if (disease === "Diabetes") return "Endocrinology (Diabetes)";
  if (disease === "Pneumonia") return "Pulmonology (Pneumonia)";
  return null;
}

async function callClaude(messages, system) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system,
      messages,
    }),
  });
  const data = await res.json();
  return data.content?.[0]?.text || "Sorry, I couldn't process that.";
}

// ── Icons ─────────────────────────────────────────────────────────────
const Icon = ({ d, size = 20, color = "currentColor", style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d={d} />
  </svg>
);

// ── Main App ──────────────────────────────────────────────────────────
export default function QxQHealthAI() {
  const [tab, setTab] = useState("home");
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState("en");

  // Symptom Analyzer
  const [symptoms, setSymptoms] = useState("");
  const [diseaseType, setDiseaseType] = useState("");
  const [budget, setBudget] = useState("");
  const [location, setLocation] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [emergency, setEmergency] = useState(false);

  // Doctor Recs
  const [doctors, setDoctors] = useState([]);
  const [bookmarked, setBookmarked] = useState([]);
  const [filterSpec, setFilterSpec] = useState("All");

  // Chat
  const [chatMessages, setChatMessages] = useState([
    { role: "assistant", content: "🩺 Namaste! I'm QxQ Health AI. Describe your symptoms or ask a health question. Remember: I provide general guidance only — always consult a certified doctor." }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Email
  const [emailDoc, setEmailDoc] = useState(null);
  const [emailSymptoms, setEmailSymptoms] = useState("");
  const [emailText, setEmailText] = useState("");
  const [emailCopied, setEmailCopied] = useState(false);

  // Diet
  const [dietDisease, setDietDisease] = useState("General");

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMessages]);

  const colors = {
    bg: darkMode ? "#0d1117" : "#f0f4f8",
    card: darkMode ? "#161b22" : "#ffffff",
    cardBorder: darkMode ? "#30363d" : "#e2e8f0",
    text: darkMode ? "#e6edf3" : "#1a202c",
    subtext: darkMode ? "#8b949e" : "#64748b",
    accent: "#00c896",
    accentDark: "#00a07a",
    danger: "#ff4d4d",
    warning: "#ffb84d",
    blue: "#4d9fff",
    nav: darkMode ? "#161b22" : "#ffffff",
    input: darkMode ? "#21262d" : "#f8fafc",
    inputBorder: darkMode ? "#30363d" : "#cbd5e1",
  };

  const t = (en, hi) => lang === "hi" ? hi : en;

  // ── Analyze Symptoms ──
  async function analyzeSymptoms() {
    if (!symptoms.trim()) return;
    setAnalyzing(true);
    setAnalysisResult(null);
    const emerg = isEmergency(symptoms + " " + diseaseType);
    setEmergency(emerg);
    const detected = diseaseType || detectDisease(symptoms);
    const sys = `You are QxQ Health AI, a helpful medical information assistant for Indian users.
STRICT RULES:
- NEVER diagnose. NEVER prescribe medications or dosages.
- Always say "consult a certified doctor".
- Provide general health information only.
- Be empathetic and clear.
- Respond in ${lang === "hi" ? "Hindi" : "English"}.
- Format your response as JSON with keys: conditions (array of 2-3 possible conditions, not confirmed), riskLevel (Low/Medium/High), urgency (string), precautions (array of 3-5 items), disclaimer (string).`;
    const prompt = `Symptoms: ${symptoms}. Disease context: ${detected}. Budget: ₹${budget || "not specified"}. Location: ${location || "India"}.`;
    try {
      const raw = await callClaude([{ role: "user", content: prompt }], sys);
      const cleaned = raw.replace(/```json|```/g, "").trim();
      const json = JSON.parse(cleaned);
      setAnalysisResult(json);
      // Auto-recommend doctors
      const spec = matchSpecialization(detected);
      const budgetNum = parseInt(budget) || 99999;
      let filtered = DOCTORS.filter(d => !spec || d.specialization === spec || d.specialization.includes(spec || ""));
      if (spec) filtered = DOCTORS.filter(d => d.specialization.includes(spec.split(" ")[0]));
      const scored = filtered
        .filter(d => d.fee <= budgetNum)
        .map(d => ({ ...d, score: scoreDoctor(d, budgetNum) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
      setDoctors(scored.length ? scored : DOCTORS.sort((a,b) => b.rating - a.rating).slice(0,5));
    } catch {
      setAnalysisResult({ conditions: ["Unable to parse — please retry"], riskLevel: "Unknown", urgency: "Please consult a doctor", precautions: ["Visit a nearby clinic"], disclaimer: "Consult a certified doctor before taking any action." });
    }
    setAnalyzing(false);
  }

  // ── Chat ──
  async function sendChat() {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    const emerg = isEmergency(userMsg);
    const newMessages = [...chatMessages, { role: "user", content: userMsg }];
    setChatMessages(newMessages);
    setChatLoading(true);
    if (emerg) {
      setChatMessages(prev => [...prev, {
        role: "assistant",
        content: "🚨 **EMERGENCY ALERT**: Your symptoms suggest a potentially serious condition. Please **call 112** or go to the nearest emergency room immediately. Do not wait.",
        emergency: true
      }]);
      setChatLoading(false);
      return;
    }
    const sys = `You are QxQ Health AI, a knowledgeable but cautious health information assistant for Indian users.
RULES:
- Never diagnose or prescribe medications.
- Always recommend consulting a certified doctor.
- Suggest diet, lifestyle changes, and precautions only.
- Be warm, empathetic, and concise.
- Respond in ${lang === "hi" ? "Hindi" : "English"}.
- End every medical response with: "⚠️ Consult a certified doctor before taking any action."`;
    const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
    try {
      const reply = await callClaude(apiMessages, sys);
      setChatMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setChatMessages(prev => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }]);
    }
    setChatLoading(false);
  }

  // ── Email Generator ──
  function generateEmail(doc) {
    setEmailDoc(doc);
    const body = `Subject: Medical Consultation Request

Dear Dr. ${doc.name.replace("Dr. ", "")},

I hope this message finds you well. My name is [Your Name] and I am reaching out to request a consultation at your earliest convenience.

I have been experiencing the following symptoms: ${emailSymptoms || symptoms || "[describe your symptoms here]"}.

I have been referred to you due to your expertise in ${doc.specialization} and your excellent reputation at ${doc.hospital}, ${doc.city}.

Could you please let me know your available appointment slots? I prefer a ${budget ? `budget within ₹${budget}` : "consultation"} and can visit your clinic at your convenience.

Looking forward to your response.

Warm regards,
[Your Name]
[Your Contact Number]
[Your Email]

---
⚠️ This message was drafted with assistance from QxQ Health AI. This is for general guidance only. Always consult a certified medical professional.`;
    setEmailText(body);
    setTab("email");
  }

  function copyEmail() {
    navigator.clipboard.writeText(emailText);
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2000);
  }

  const riskColor = (r) => r === "High" ? colors.danger : r === "Medium" ? colors.warning : colors.accent;

  const s = {
    app: { minHeight: "100vh", background: colors.bg, color: colors.text, fontFamily: "'DM Sans', 'Segoe UI', sans-serif", transition: "all 0.3s" },
    nav: { background: colors.nav, borderBottom: `1px solid ${colors.cardBorder}`, padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, boxShadow: darkMode ? "0 2px 20px rgba(0,0,0,0.4)" : "0 2px 20px rgba(0,0,0,0.06)" },
    logo: { display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 20, color: colors.accent },
    navTabs: { display: "flex", gap: 4, flexWrap: "wrap" },
    navBtn: (active) => ({ padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 13, transition: "all 0.2s", background: active ? colors.accent : "transparent", color: active ? "#fff" : colors.subtext }),
    main: { maxWidth: 960, margin: "0 auto", padding: "24px 16px" },
    card: { background: colors.card, border: `1px solid ${colors.cardBorder}`, borderRadius: 16, padding: 24, marginBottom: 20, boxShadow: darkMode ? "0 4px 24px rgba(0,0,0,0.3)" : "0 2px 16px rgba(0,0,0,0.06)" },
    input: { width: "100%", padding: "12px 16px", borderRadius: 10, border: `1.5px solid ${colors.inputBorder}`, background: colors.input, color: colors.text, fontSize: 15, outline: "none", boxSizing: "border-box", transition: "border 0.2s" },
    label: { display: "block", marginBottom: 6, fontWeight: 600, fontSize: 13, color: colors.subtext, textTransform: "uppercase", letterSpacing: "0.05em" },
    btn: (variant = "primary") => ({ padding: "12px 24px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 15, transition: "all 0.2s", background: variant === "primary" ? colors.accent : variant === "danger" ? colors.danger : colors.card, color: variant === "ghost" ? colors.text : "#fff", border: variant === "ghost" ? `1.5px solid ${colors.cardBorder}` : "none" }),
    grid2: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 },
    badge: (color) => ({ background: color + "22", color, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700, display: "inline-block" }),
    disclaimer: { background: "#ffb84d15", border: "1px solid #ffb84d44", borderRadius: 10, padding: "10px 14px", fontSize: 13, color: colors.warning, marginTop: 12 },
    emergency: { background: "#ff4d4d15", border: "2px solid #ff4d4d", borderRadius: 12, padding: 16, display: "flex", gap: 12, alignItems: "flex-start" },
    chatBubble: (role) => ({ maxWidth: "80%", alignSelf: role === "user" ? "flex-end" : "flex-start", background: role === "user" ? colors.accent : colors.card, color: role === "user" ? "#fff" : colors.text, borderRadius: role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px", padding: "12px 16px", fontSize: 14, lineHeight: 1.6, border: role === "user" ? "none" : `1px solid ${colors.cardBorder}`, whiteSpace: "pre-wrap" }),
  };

  return (
    <div style={s.app}>
      {/* NAV */}
      <nav style={s.nav}>
        <div style={s.logo}>
          <span style={{ fontSize: 28 }}>🩺</span>
          <span>QxQ <span style={{ color: colors.text }}>Health AI</span></span>
        </div>
        <div style={s.navTabs}>
          {[["home","🏠","Home"],["analyze","🔬","Analyze"],["doctors","👨‍⚕️","Doctors"],["chat","💬","Chat"],["diet","🥗","Diet"],["email","✉️","Message"]].map(([id, icon, label]) => (
            <button key={id} style={s.navBtn(tab === id)} onClick={() => setTab(id)}>{icon} {label}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={s.navBtn(false)} onClick={() => setLang(l => l === "en" ? "hi" : "en")}>{lang === "en" ? "हिं" : "EN"}</button>
          <button style={s.navBtn(false)} onClick={() => setDarkMode(d => !d)}>{darkMode ? "☀️" : "🌙"}</button>
        </div>
      </nav>

      <div style={s.main}>
        {/* DISCLAIMER BANNER */}
        <div style={{ ...s.disclaimer, marginBottom: 20 }}>
          ⚠️ {t("QxQ Health AI provides general health information only. This is NOT a substitute for professional medical advice. Always consult a certified doctor before taking any action.",
            "QxQ Health AI केवल सामान्य स्वास्थ्य जानकारी प्रदान करता है। यह पेशेवर चिकित्सा सलाह का विकल्प नहीं है।")}
        </div>

        {/* HOME TAB */}
        {tab === "home" && (
          <div>
            <div style={{ textAlign: "center", padding: "40px 20px 32px", background: `linear-gradient(135deg, ${colors.accent}15, ${colors.blue}15)`, borderRadius: 20, marginBottom: 28, border: `1px solid ${colors.cardBorder}` }}>
              <div style={{ fontSize: 56, marginBottom: 12 }}>🩺</div>
              <h1 style={{ fontSize: 36, fontWeight: 900, margin: 0, color: colors.accent }}>{t("QxQ Health AI", "QxQ हेल्थ AI")}</h1>
              <p style={{ color: colors.subtext, fontSize: 17, marginTop: 8, maxWidth: 480, margin: "8px auto 0" }}>
                {t("Your intelligent healthcare companion. Symptom analysis, doctor recommendations, diet guidance — all in one place.", "आपका बुद्धिमान स्वास्थ्य साथी। लक्षण विश्लेषण, डॉक्टर सिफारिश, आहार मार्गदर्शन।")}
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
                <button style={s.btn("primary")} onClick={() => setTab("analyze")}>🔬 {t("Analyze Symptoms", "लक्षण विश्लेषण")}</button>
                <button style={s.btn("ghost")} onClick={() => setTab("chat")}>💬 {t("Chat with AI", "AI से बात करें")}</button>
              </div>
            </div>
            <div style={s.grid2}>
              {[["🔬","Symptom Analyzer","AI-powered analysis of your symptoms with risk assessment","analyze"],
                ["👨‍⚕️","Doctor Finder","Find top-rated specialists filtered by budget & location","doctors"],
                ["💬","Health Chatbot","24/7 conversational AI for health queries & guidance","chat"],
                ["🥗","Diet & Prevention","Personalized nutrition plans by disease category","diet"],
                ["✉️","Doctor Message","Generate professional consultation request messages","email"],
                ["❤️","Bookmarks","Save your favourite doctors for quick access","doctors"]].map(([icon, title, desc, target]) => (
                <div key={title} style={{ ...s.card, cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" }}
                  onClick={() => setTab(target)}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 8px 32px ${colors.accent}22`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
                  <div style={{ fontSize: 32, marginBottom: 10 }}>{icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>{title}</div>
                  <div style={{ color: colors.subtext, fontSize: 13 }}>{desc}</div>
                </div>
              ))}
            </div>
            <div style={{ ...s.card, background: `linear-gradient(135deg, ${colors.danger}12, ${colors.warning}12)`, border: `1px solid ${colors.danger}33` }}>
              <div style={{ fontWeight: 800, fontSize: 16, color: colors.danger, marginBottom: 10 }}>🚨 {t("Emergency Helplines India", "भारत आपातकालीन हेल्पलाइन")}</div>
              <div style={s.grid2}>
                {[["🚑 Ambulance","102"],["🏥 Emergency","108"],["☎️ Health Helpline","104"],["👮 Police","100"]].map(([label, num]) => (
                  <div key={num} style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: colors.card, borderRadius: 8, border: `1px solid ${colors.cardBorder}` }}>
                    <span style={{ fontSize: 13 }}>{label}</span>
                    <strong style={{ color: colors.danger }}>{num}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ANALYZE TAB */}
        {tab === "analyze" && (
          <div>
            <h2 style={{ fontWeight: 800, fontSize: 24, marginBottom: 4 }}>🔬 {t("Symptom Analyzer", "लक्षण विश्लेषक")}</h2>
            <p style={{ color: colors.subtext, marginBottom: 20 }}>{t("Describe your symptoms for AI-powered health insights", "AI स्वास्थ्य जानकारी के लिए अपने लक्षण बताएं")}</p>
            <div style={s.card}>
              <div style={s.grid2}>
                <div>
                  <label style={s.label}>{t("Symptoms *", "लक्षण *")}</label>
                  <textarea value={symptoms} onChange={e => setSymptoms(e.target.value)} placeholder={t("e.g. persistent cough, fever, fatigue...", "जैसे लगातार खांसी, बुखार, थकान...")} style={{ ...s.input, height: 90, resize: "vertical" }} />
                </div>
                <div>
                  <label style={s.label}>{t("Disease Type (optional)", "रोग प्रकार (वैकल्पिक)")}</label>
                  <select value={diseaseType} onChange={e => setDiseaseType(e.target.value)} style={s.input}>
                    <option value="">{t("Auto-detect", "स्वतः पहचान")}</option>
                    {["Cancer","HIV","Diabetes","Pneumonia","Cardiology","Neurology","General"].map(d => <option key={d}>{d}</option>)}
                  </select>
                  <label style={{ ...s.label, marginTop: 14 }}>{t("Budget (₹)", "बजट (₹)")}</label>
                  <input type="number" value={budget} onChange={e => setBudget(e.target.value)} placeholder="e.g. 2000" style={s.input} />
                </div>
              </div>
              <label style={{ ...s.label, marginTop: 14 }}>{t("Your Location", "आपका स्थान")}</label>
              <input value={location} onChange={e => setLocation(e.target.value)} placeholder={t("e.g. Mumbai, Delhi, Bangalore...", "जैसे मुंबई, दिल्ली...")} style={s.input} />
              <button style={{ ...s.btn("primary"), marginTop: 18, width: "100%" }} onClick={analyzeSymptoms} disabled={analyzing}>
                {analyzing ? "⏳ Analyzing..." : `🔬 ${t("Analyze Symptoms", "लक्षण विश्लेषण करें")}`}
              </button>
            </div>

            {emergency && (
              <div style={s.emergency}>
                <span style={{ fontSize: 28 }}>🚨</span>
                <div>
                  <div style={{ fontWeight: 800, color: colors.danger, fontSize: 17, marginBottom: 6 }}>{t("EMERGENCY DETECTED", "आपातकाल संभव")}</div>
                  <div style={{ color: colors.text, fontSize: 14 }}>{t("Your symptoms suggest a potentially serious condition. Please call 112 immediately or go to the nearest emergency room.", "आपके लक्षण गंभीर स्थिति का संकेत देते हैं। तुरंत 112 पर कॉल करें।")}</div>
                  <div style={{ marginTop: 10, display: "flex", gap: 10 }}>
                    <a href="tel:112" style={{ ...s.btn("danger"), textDecoration: "none", fontSize: 13, padding: "8px 16px" }}>📞 Call 112</a>
                    <a href="tel:108" style={{ ...s.btn("danger"), textDecoration: "none", fontSize: 13, padding: "8px 16px" }}>🚑 Ambulance 108</a>
                  </div>
                </div>
              </div>
            )}

            {analysisResult && (
              <div style={s.card}>
                <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 16 }}>📋 {t("Analysis Results", "विश्लेषण परिणाम")}</div>
                <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 140, background: riskColor(analysisResult.riskLevel) + "15", border: `1px solid ${riskColor(analysisResult.riskLevel)}44`, borderRadius: 12, padding: "14px 16px" }}>
                    <div style={{ color: colors.subtext, fontSize: 12, fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>Risk Level</div>
                    <div style={{ color: riskColor(analysisResult.riskLevel), fontWeight: 800, fontSize: 22 }}>{analysisResult.riskLevel}</div>
                  </div>
                  <div style={{ flex: 2, minWidth: 200, background: colors.blue + "15", border: `1px solid ${colors.blue}44`, borderRadius: 12, padding: "14px 16px" }}>
                    <div style={{ color: colors.subtext, fontSize: 12, fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>Doctor Visit Urgency</div>
                    <div style={{ color: colors.blue, fontWeight: 700, fontSize: 15 }}>{analysisResult.urgency}</div>
                  </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 14, color: colors.subtext }}>POSSIBLE CONDITIONS (Not a Diagnosis)</div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {(analysisResult.conditions || []).map((c, i) => <span key={i} style={s.badge(colors.blue)}>{c}</span>)}
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 14, color: colors.subtext }}>PRECAUTIONS</div>
                  {(analysisResult.precautions || []).map((p, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "6px 0", borderBottom: `1px solid ${colors.cardBorder}` }}>
                      <span style={{ color: colors.accent }}>✓</span><span style={{ fontSize: 14 }}>{p}</span>
                    </div>
                  ))}
                </div>
                <div style={s.disclaimer}>{analysisResult.disclaimer || "⚠️ Consult a certified doctor before taking any action."}</div>
                {doctors.length > 0 && (
                  <button style={{ ...s.btn("primary"), marginTop: 14 }} onClick={() => setTab("doctors")}>👨‍⚕️ View Recommended Doctors →</button>
                )}
              </div>
            )}
          </div>
        )}

        {/* DOCTORS TAB */}
        {tab === "doctors" && (
          <div>
            <h2 style={{ fontWeight: 800, fontSize: 24, marginBottom: 4 }}>👨‍⚕️ {t("Find Doctors", "डॉक्टर खोजें")}</h2>
            <p style={{ color: colors.subtext, marginBottom: 16 }}>{t("Top-rated specialists across India", "भारत के शीर्ष विशेषज्ञ")}</p>
            <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
              {SPECIALIZATIONS.map(sp => (
                <button key={sp} style={{ ...s.navBtn(filterSpec === sp), border: `1.5px solid ${filterSpec === sp ? colors.accent : colors.cardBorder}`, borderRadius: 20, padding: "6px 14px" }} onClick={() => setFilterSpec(sp)}>{sp}</button>
              ))}
            </div>
            <div style={{ display: "grid", gap: 16 }}>
              {(filterSpec === "All" ? (doctors.length ? doctors : DOCTORS.sort((a,b)=>b.rating-a.rating)) : DOCTORS.filter(d=>d.specialization.includes(filterSpec.split(" ")[0]))).map((doc, idx) => (
                <div key={doc.id} style={{ ...s.card, border: idx === 0 && filterSpec === "All" ? `2px solid ${colors.accent}` : `1px solid ${colors.cardBorder}` }}>
                  {idx === 0 && filterSpec === "All" && <div style={{ ...s.badge(colors.accent), marginBottom: 10 }}>⭐ Best Match</div>}
                  <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
                    <div style={{ width: 56, height: 56, borderRadius: "50%", background: `linear-gradient(135deg, ${colors.accent}, ${colors.blue})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>👨‍⚕️</div>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ fontWeight: 800, fontSize: 17 }}>{doc.name}</div>
                      <div style={{ color: colors.subtext, fontSize: 13 }}>{doc.specialization} · {doc.experience} yrs exp</div>
                      <div style={{ color: colors.subtext, fontSize: 13 }}>🏥 {doc.hospital}, {doc.city}</div>
                      <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
                        <span style={s.badge("#fbbf24")}>⭐ {doc.rating}</span>
                        <span style={s.badge(colors.accent)}>₹{doc.fee} / visit</span>
                        <span style={s.badge(colors.blue)}>{doc.city}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexDirection: "column" }}>
                      <button style={{ ...s.btn("primary"), fontSize: 13, padding: "8px 14px" }} onClick={() => { setEmailSymptoms(symptoms); generateEmail(doc); }}>✉️ Message</button>
                      <button style={{ ...s.btn("ghost"), fontSize: 13, padding: "8px 14px" }} onClick={() => setBookmarked(prev => prev.includes(doc.id) ? prev.filter(x=>x!==doc.id) : [...prev,doc.id])}>
                        {bookmarked.includes(doc.id) ? "❤️" : "🤍"} Save
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CHAT TAB */}
        {tab === "chat" && (
          <div>
            <h2 style={{ fontWeight: 800, fontSize: 24, marginBottom: 4 }}>💬 {t("Health AI Chat", "स्वास्थ्य AI चैट")}</h2>
            <div style={{ ...s.card, padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: `1px solid ${colors.cardBorder}`, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: colors.accent, display: "inline-block" }}></span>
                <span style={{ fontWeight: 700, fontSize: 14 }}>QxQ Health AI</span>
                <span style={s.badge(colors.accent)}>Online</span>
              </div>
              <div style={{ height: 420, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
                {chatMessages.map((msg, i) => (
                  <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
                    {msg.emergency ? (
                      <div style={s.emergency}><span>🚨</span><span style={{ color: colors.danger, fontWeight: 700 }}>{msg.content}</span></div>
                    ) : (
                      <div style={s.chatBubble(msg.role)}>{msg.content}</div>
                    )}
                  </div>
                ))}
                {chatLoading && (
                  <div style={{ alignSelf: "flex-start" }}>
                    <div style={{ ...s.chatBubble("assistant"), display: "flex", gap: 4, alignItems: "center" }}>
                      {[0,1,2].map(i=><span key={i} style={{ width:7,height:7,borderRadius:"50%",background:colors.subtext,display:"inline-block",animation:"bounce 1s infinite",animationDelay:`${i*0.2}s` }}></span>)}
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div style={{ padding: 16, borderTop: `1px solid ${colors.cardBorder}`, display: "flex", gap: 10 }}>
                <input value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendChat()} placeholder={t("Ask about symptoms, diet, precautions...","लक्षण, आहार, सावधानियों के बारे में पूछें...")} style={{ ...s.input, flex: 1 }} />
                <button style={{ ...s.btn("primary"), padding: "12px 20px" }} onClick={sendChat} disabled={chatLoading}>➤</button>
              </div>
            </div>
            <div style={s.disclaimer}>⚠️ {t("This AI does not diagnose or prescribe. Always consult a certified doctor.","यह AI निदान या नुस्खे नहीं देता। हमेशा एक प्रमाणित डॉक्टर से परामर्श करें।")}</div>
            <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}`}</style>
          </div>
        )}

        {/* DIET TAB */}
        {tab === "diet" && (
          <div>
            <h2 style={{ fontWeight: 800, fontSize: 24, marginBottom: 4 }}>🥗 {t("Diet & Prevention", "आहार और रोकथाम")}</h2>
            <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
              {Object.keys(DIET_PLANS).map(d => (
                <button key={d} style={{ ...s.navBtn(dietDisease===d), border:`1.5px solid ${dietDisease===d?colors.accent:colors.cardBorder}`, borderRadius: 20, padding:"6px 14px"}} onClick={()=>setDietDisease(d)}>{d}</button>
              ))}
            </div>
            {(() => {
              const plan = DIET_PLANS[dietDisease];
              return (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
                  <div style={{ ...s.card, border: `1px solid ${colors.accent}44` }}>
                    <div style={{ fontWeight: 800, color: colors.accent, marginBottom: 14, fontSize: 16 }}>✅ {t("Foods to Eat", "खाने योग्य भोजन")}</div>
                    {plan.eat.map((item,i) => <div key={i} style={{ padding:"7px 0", borderBottom:`1px solid ${colors.cardBorder}`, fontSize:14, display:"flex", gap:8 }}><span style={{color:colors.accent}}>●</span>{item}</div>)}
                  </div>
                  <div style={{ ...s.card, border: `1px solid ${colors.danger}44` }}>
                    <div style={{ fontWeight: 800, color: colors.danger, marginBottom: 14, fontSize: 16 }}>❌ {t("Foods to Avoid", "परहेज करें")}</div>
                    {plan.avoid.map((item,i) => <div key={i} style={{ padding:"7px 0", borderBottom:`1px solid ${colors.cardBorder}`, fontSize:14, display:"flex", gap:8 }}><span style={{color:colors.danger}}>●</span>{item}</div>)}
                  </div>
                  <div style={{ ...s.card, border: `1px solid ${colors.blue}44` }}>
                    <div style={{ fontWeight: 800, color: colors.blue, marginBottom: 14, fontSize: 16 }}>🌅 {t("Daily Routine", "दैनिक दिनचर्या")}</div>
                    {plan.routine.map((item,i) => <div key={i} style={{ padding:"7px 0", borderBottom:`1px solid ${colors.cardBorder}`, fontSize:14, display:"flex", gap:8 }}><span style={{color:colors.blue}}>●</span>{item}</div>)}
                  </div>
                </div>
              );
            })()}
            <div style={s.disclaimer}>⚠️ {t("These are general dietary guidelines. Consult a certified nutritionist or doctor for a personalized plan.","ये सामान्य आहार दिशानिर्देश हैं। व्यक्तिगत योजना के लिए पोषण विशेषज्ञ से सलाह लें।")}</div>
          </div>
        )}

        {/* EMAIL TAB */}
        {tab === "email" && (
          <div>
            <h2 style={{ fontWeight: 800, fontSize: 24, marginBottom: 4 }}>✉️ {t("Doctor Message Generator", "डॉक्टर संदेश जनरेटर")}</h2>
            <div style={s.card}>
              {!emailDoc ? (
                <div style={{ textAlign: "center", padding: 40, color: colors.subtext }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>✉️</div>
                  <div style={{ fontWeight: 600, marginBottom: 8 }}>{t("No doctor selected", "कोई डॉक्टर नहीं चुना")}</div>
                  <div style={{ fontSize: 14, marginBottom: 20 }}>{t("Go to Doctors tab and click 'Message' on any doctor", "डॉक्टर टैब पर जाएं और किसी डॉक्टर पर 'Message' क्लिक करें")}</div>
                  <button style={s.btn("primary")} onClick={()=>setTab("doctors")}>👨‍⚕️ Find Doctors</button>
                </div>
              ) : (
                <div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                    <div>
                      <div style={{ fontWeight: 800 }}>To: {emailDoc.name}</div>
                      <div style={{ color: colors.subtext, fontSize: 13 }}>{emailDoc.hospital}, {emailDoc.city}</div>
                    </div>
                    <button style={s.btn("ghost")} onClick={()=>setEmailDoc(null)}>✕ Clear</button>
                  </div>
                  <textarea value={emailText} onChange={e=>setEmailText(e.target.value)} style={{ ...s.input, height: 340, resize: "vertical", fontFamily: "monospace", fontSize: 13, lineHeight: 1.7 }} />
                  <div style={{ display:"flex", gap:10, marginTop:14 }}>
                    <button style={s.btn("primary")} onClick={copyEmail}>{emailCopied ? "✅ Copied!" : "📋 Copy Message"}</button>
                    <button style={s.btn("ghost")} onClick={()=>setEmailText(emailText)}>🔄 Regenerate</button>
                  </div>
                  <div style={s.disclaimer}>⚠️ {t("Edit this message before sending. This is AI-generated and for informational purposes only.","भेजने से पहले इस संदेश को संपादित करें।")}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* FOOTER */}
      <footer style={{ textAlign:"center", padding:"24px 16px", color:colors.subtext, fontSize:12, borderTop:`1px solid ${colors.cardBorder}` }}>
        <strong style={{ color:colors.accent }}>QxQ Health AI</strong> · General health information only · Not a substitute for professional medical advice<br/>
        Always consult a certified doctor · Emergency: 112 · Ambulance: 108
      </footer>
    </div>
  );
}
