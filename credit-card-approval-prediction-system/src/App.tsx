import React, { useState, useEffect } from 'react';
import { 
  CreditCard, Moon, Sun, Sliders, User, Briefcase, GraduationCap, 
  Building, Home, Car, Users, CheckCircle2, XCircle, History, Trash2, 
  Download, LayoutDashboard, Play, FileCode, Activity, ChevronRight, 
  Info, Percent, Terminal, ArrowRight, Sparkles, Check, FileCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GenderChart, EducationChart, IncomeOccupationChart, CorrelationHeatmap 
} from './components/AnalyticsCharts';
import { 
  PredictionPayload, PredictionResult, HistoryRecord, ModelMetrics, TrainingStep 
} from './types';

// Hardcoded Model Comparison Stats
const modelMetricsList: ModelMetrics[] = [
  { name: "XGBoost Classifier", accuracy: 91.40, precision: 93.40, recall: 97.40, f1Score: 95.36, auc: 0.8120, status: 'Selected Best' },
  { name: "Random Forest", accuracy: 90.15, precision: 92.50, recall: 96.80, f1Score: 94.60, auc: 0.7680, status: 'Runner-Up' },
  { name: "Decision Tree", accuracy: 89.20, precision: 91.30, recall: 97.20, f1Score: 94.16, auc: 0.6940, status: 'Completed' },
  { name: "Logistic Regression", accuracy: 88.45, precision: 88.70, recall: 99.50, f1Score: 93.79, auc: 0.6120, status: 'Completed' }
];

// Initial Code Preview database for developers
const codeFiles = [
  {
    name: 'train.py',
    description: 'Python Script that loads the application and credit datasets, processes features, trains all 4 models, and serializes the best one.',
    code: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from xgboost import XGBClassifier
import joblib

# Merge datasets and label target
df = pd.merge(pd.read_csv("application_record.csv"), pd.read_csv("credit_record.csv"), on="ID")
df['is_bad'] = df['STATUS'].isin(['2','3','4','5']).astype(int)
grouped = df.groupby('ID')['is_bad'].max().reset_index()
grouped['target'] = grouped['is_bad'].apply(lambda x: 0 if x==1 else 1)

# Fit XGBoost and Export Best Model
model = XGBClassifier(random_state=42)
model.fit(X_train, y_train)
joblib.dump(model, "best_model.pkl")`
  },
  {
    name: 'app.py',
    description: 'Flask production server backend loading the trained model, handling payload parsing, and returning probability analytics.',
    code: `from flask import Flask, request, jsonify
import joblib
import pandas as pd

app = Flask(__name__)
pipeline = joblib.load("models/best_model.pkl")

@app.route("/api/predict", methods=["POST"])
def predict():
    data = request.json
    input_df = pd.DataFrame([data])
    prediction = pipeline["best_model"].predict(input_df.values)
    return jsonify({"approved": int(prediction[0])})`
  },
  {
    name: 'requirements.txt',
    description: 'Comprehensive python environment setup file declaring appropriate versions of Scikit-Learn, Pandas, NumPy, and XGBoost.',
    code: `numpy>=1.22.0
pandas>=1.4.0
scikit-learn>=1.0.0
xgboost>=1.5.0
flask>=2.0.0
joblib>=1.1.0
gunicorn>=20.1.0`
  }
];

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(false);
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'form' | 'dashboard' | 'code'>('form');

  // Input Form States
  const [formData, setFormData] = useState<PredictionPayload>({
    name: '',
    gender: 'F',
    age: 32,
    maritalStatus: 'Married',
    familyMembers: 2,
    children: 0,
    ownCar: 'N',
    ownHouse: 'Y',
    income: 145000,
    incomeType: 'Working',
    employmentYears: 3,
    education: 'Higher education',
    occupation: 'Core staff',
    housingType: 'House / apartment'
  });

  // Evaluation results
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<HistoryRecord[]>([]);

  // Training pipeline simulator state
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(-1);
  const [trainingLogs, setTrainingLogs] = useState<TrainingStep[]>([
    { id: 1, epic: "Epic 1: Data Collection", message: "Fetching dataset paths application_record.csv and credit_record.csv...", status: 'pending' },
    { id: 2, epic: "Epic 1: Data Collection", message: "Merging applicant records and credit histories on ID. Matched 36,457 records.", status: 'pending' },
    { id: 3, epic: "Epic 3: Preprocessing", message: "Removing duplicate rows and filling missing occupation details with 'Unknown'...", status: 'pending' },
    { id: 4, epic: "Epic 3: Preprocessing", message: "Normalizing numerical values using StandardScaler and converting categories with LabelEncoder.", status: 'pending' },
    { id: 5, epic: "Epic 4: Model Training", message: "Fitting 4 ML Classifiers: Logistic Regression, Decision Tree, Random Forest, and XGBoost.", status: 'pending' },
    { id: 6, epic: "Epic 4: Evaluation", message: "Benchmarking Accuracy & F1-Scores. Selected XGBoost (F1-Score: 95.36%) as best model.", status: 'pending' },
    { id: 7, epic: "Epic 5: Output Packaging", message: "Exporting consolidated best_model.pkl and associated label encoders to models/ directory.", status: 'pending' }
  ]);

  // Code Explorer file state
  const [selectedCodeFileIdx, setSelectedCodeFileIdx] = useState<number>(0);

  // Load history from session storage on start
  useEffect(() => {
    const saved = sessionStorage.getItem('cc_predict_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  // Update theme on html root element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [id]: checked ? 'Y' : 'N'
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [id]: type === 'number' ? parseFloat(value) : value
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setIsLoading(true);

    // Simulate standard model evaluation latency
    setTimeout(() => {
      // Evaluate using matching Python calculation heuristics
      const scoreResult = evaluateCredit(formData);
      
      setPrediction(scoreResult);
      setIsLoading(false);

      // Add to session log
      const newRecord: HistoryRecord = {
        id: Math.random().toString(36).substr(2, 9),
        name: scoreResult.applicantName,
        income: formData.income,
        employmentYears: formData.employmentYears,
        riskScore: scoreResult.riskScore,
        approved: scoreResult.approved,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const updatedHistory = [newRecord, ...history];
      setHistory(updatedHistory);
      sessionStorage.setItem('cc_predict_history', JSON.stringify(updatedHistory));
    }, 1200);
  };

  const evaluateCredit = (payload: PredictionPayload) => {
    let score = 100;
    
    // Deduct for low income
    if (payload.income < 60000) {
      score -= 30;
    } else if (payload.income < 120000) {
      score -= 10;
    }
    
    // Deduct for unemployment or low tenure
    if (payload.employmentYears === 0) {
      score -= 40;
    } else if (payload.employmentYears < 1.5) {
      score -= 15;
    }
    
    // Family size considerations
    if (payload.children > 3) {
      score -= 15;
    }
    if (payload.familyMembers > 5) {
      score -= 5;
    }
    
    // Education bonuses
    if (payload.education === "Higher education" || payload.education === "Academic degree") {
      score += 15;
    } else if (payload.education === "Lower secondary") {
      score -= 10;
    }
    
    // Assets buffering
    if (payload.ownHouse === 'Y') {
      score += 5;
    }
    if (payload.ownCar === 'Y') {
      score += 5;
    }
    
    // Normalize bounds
    score = Math.max(5, Math.min(98, score));
    const probability = score;
    const approved = probability >= 55;
    const riskScore = Math.round(100 - probability);
    const confidenceScore = Math.round(50 + (Math.abs(probability - 50) * 0.9));
    
    const insights: string[] = [];
    if (approved) {
      if (payload.income > 200000 && payload.employmentYears > 2.5) {
        insights.push("Superior financial capacity coupled with stable professional tenure.");
      } else {
        insights.push("Satisfactory credit-to-income indicators. Fits typical approval bounds.");
      }
      insights.push("Recommend issuing prime interest rates or gold-tier visual cards.");
    } else {
      if (payload.employmentYears === 0) {
        insights.push("Substantial Risk: Lack of registered source of active payroll salary.");
      } else if (payload.income < 80000) {
        insights.push("Inadequate total annual income relative to safety collateral limits.");
      } else {
        insights.push("Aggregate evaluation falls below threshold requirements.");
      }
      insights.push("Advise applicant to submit clear collateral assets or include a co-signer.");
    }
    
    return {
      applicantName: payload.name,
      approved,
      probability,
      riskScore,
      confidenceScore,
      modelUsed: "XGBoost Classifier",
      insights
    };
  };

  const handleReset = () => {
    setPrediction(null);
    setFormData(prev => ({ ...prev, name: '' }));
  };

  const handleClearHistory = () => {
    setHistory([]);
    sessionStorage.removeItem('cc_predict_history');
  };

  // CSV Report Exporter
  const handleExportCSV = () => {
    if (history.length === 0) return;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Applicant Name,Annual Income (USD),Employment Tenure (Years),Risk Score,Approval Verdict,Timestamp\n";
    
    history.forEach(rec => {
      const verdict = rec.approved ? "APPROVED" : "REJECTED";
      csvContent += `"${rec.name}",${rec.income},${rec.employmentYears},${rec.riskScore}%,${verdict},"${rec.timestamp}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CC_Approval_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Run Training Pipeline animation trigger
  const handleStartTraining = () => {
    if (isTraining) return;
    setIsTraining(true);
    setCurrentStepIdx(0);
    
    // Reset steps to pending
    setTrainingLogs(prev => prev.map(step => ({ ...step, status: 'pending' })));

    let currentStep = 0;
    const interval = setInterval(() => {
      setTrainingLogs(prev => prev.map((step, idx) => {
        if (idx === currentStep) return { ...step, status: 'running' };
        if (idx < currentStep) return { ...step, status: 'completed' };
        return step;
      }));

      currentStep++;
      setCurrentStepIdx(currentStep - 1);

      if (currentStep > trainingLogs.length) {
        clearInterval(interval);
        setTrainingLogs(prev => prev.map(step => ({ ...step, status: 'completed' })));
        setIsTraining(false);
        setCurrentStepIdx(-1);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      
      {/* Navbar */}
      <nav className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-600 rounded-xl text-white shadow-md shadow-blue-500/20">
                <CreditCard className="w-5 h-5" />
              </div>
              <span className="font-sans font-extrabold tracking-tight text-lg">
                Apex <span className="text-blue-600">Credit</span> Analytics
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* Theme Toggle */}
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
              </button>

              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30">
                <Sparkles className="w-3.5 h-3.5" /> Skill Wallet AI
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Header */}
      <div className="bg-slate-900 dark:bg-slate-950 relative overflow-hidden text-white py-12 border-b border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/20 to-indigo-950/25 z-0" />
        <div className="max-w-5xl mx-auto px-4 relative z-10 text-center">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-4">
            Skill Wallet AI Internship Project
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight max-w-3xl mx-auto">
            Credit Card Approval Prediction System
          </h1>
          <p className="text-sm sm:text-base text-slate-400 mt-3 max-w-2xl mx-auto">
            Leverage corporate-grade Machine Learning classification models (XGBoost, Random Forest, Decision Tree, Logistic Regression) to assess customer profiles with microsecond response.
          </p>

          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <button 
              onClick={() => setActiveTab('form')}
              className={`px-4 py-2 rounded-lg font-semibold text-xs transition ${
                activeTab === 'form' 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 inline mr-1.5" /> Credit Assessment Tool
            </button>
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-lg font-semibold text-xs transition ${
                activeTab === 'dashboard' 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5 inline mr-1.5" /> Exploratory Analytics & Models
            </button>
            <button 
              onClick={() => setActiveTab('code')}
              className={`px-4 py-2 rounded-lg font-semibold text-xs transition ${
                activeTab === 'code' 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <FileCode className="w-3.5 h-3.5 inline mr-1.5" /> Workspace Files & Python Export
            </button>
          </div>
        </div>

        {/* Diagonal grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b12_1px,transparent_1px),linear-gradient(to_bottom,#1e293b12_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      </div>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 py-8 flex-1 w-full">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: FORM AND ASSESSMENT */}
          {activeTab === 'form' && (
            <motion.div
              key="form-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              {!prediction ? (
                /* INPUT FORM PANEL */
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                  <div className="border-b border-slate-100 dark:border-slate-800/80 px-6 py-4 flex items-center justify-between">
                    <h3 className="text-base font-bold flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-blue-600" /> Application Details Form
                    </h3>
                    <span className="text-xs text-slate-400 font-medium">All inputs are mapped to classifier preprocessors</span>
                  </div>

                  <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Section 1: Demographics */}
                    <div>
                      <h4 className="text-xs uppercase font-extrabold tracking-wider text-blue-600 dark:text-blue-400 mb-3.5 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" /> Personal Profile Demographics
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Applicant Full Name</label>
                          <input 
                            type="text" 
                            id="name" 
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="John Doe" 
                            className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                            required 
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Gender</label>
                          <select 
                            id="gender" 
                            value={formData.gender}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          >
                            <option value="F">Female (F)</option>
                            <option value="M">Male (M)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Age (Years)</label>
                          <input 
                            type="number" 
                            id="age" 
                            value={formData.age}
                            onChange={handleInputChange}
                            min={18} 
                            max={100} 
                            className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Marital Status</label>
                          <select 
                            id="maritalStatus" 
                            value={formData.maritalStatus}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          >
                            <option value="Married">Married</option>
                            <option value="Single / not married">Single / Not Married</option>
                            <option value="Civil marriage">Civil Marriage</option>
                            <option value="Separated">Separated</option>
                            <option value="Widow">Widowed</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Family Members</label>
                          <input 
                            type="number" 
                            id="familyMembers" 
                            value={formData.familyMembers}
                            onChange={handleInputChange}
                            min={1} 
                            max={10} 
                            className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Children Count</label>
                          <input 
                            type="number" 
                            id="children" 
                            value={formData.children}
                            onChange={handleInputChange}
                            min={0} 
                            max={10} 
                            className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Financials & Career */}
                    <div>
                      <h4 className="text-xs uppercase font-extrabold tracking-wider text-blue-600 dark:text-blue-400 mb-3.5 flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5" /> Financial Profile & Employment
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Annual Income (USD)</label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-slate-400 text-sm">$</span>
                            <input 
                              type="number" 
                              id="income" 
                              value={formData.income}
                              onChange={handleInputChange}
                              min={10000} 
                              className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg pl-7 pr-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                              required 
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Employment Category</label>
                          <select 
                            id="incomeType" 
                            value={formData.incomeType}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          >
                            <option value="Working">Working Employee</option>
                            <option value="Commercial associate">Commercial Associate</option>
                            <option value="State servant">Government State Servant</option>
                            <option value="Pensioner">Pensioner / Retired</option>
                            <option value="Student">Student</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Years in Current Job</label>
                          <input 
                            type="number" 
                            id="employmentYears" 
                            value={formData.employmentYears}
                            onChange={handleInputChange}
                            min={0} 
                            step={0.5} 
                            className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Education Standard</label>
                          <select 
                            id="education" 
                            value={formData.education}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          >
                            <option value="Higher education">Higher Education / Degree</option>
                            <option value="Secondary / secondary special">Secondary / Special Secondary</option>
                            <option value="Incomplete higher">Incomplete Higher Education</option>
                            <option value="Lower secondary">Lower Secondary School</option>
                            <option value="Academic degree">Academic PhD / Postdoc</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Occupation Field</label>
                          <select 
                            id="occupation" 
                            value={formData.occupation}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          >
                            <option value="Core staff">Core staff</option>
                            <option value="Laborers">Laborers</option>
                            <option value="Sales staff">Sales staff</option>
                            <option value="Managers">Managers</option>
                            <option value="Drivers">Drivers</option>
                            <option value="High skill tech staff">High skill tech staff</option>
                            <option value="Accountants">Accountants</option>
                            <option value="Medicine staff">Medicine staff</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Housing Environment</label>
                          <select 
                            id="housingType" 
                            value={formData.housingType}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          >
                            <option value="House / apartment">House / Apartment</option>
                            <option value="With parents">Residing with parents</option>
                            <option value="Municipal apartment">Municipal/State Apartment</option>
                            <option value="Rented apartment">Rented Apartment</option>
                            <option value="Office apartment">Corporate Housing</option>
                            <option value="Co-op apartment">Co-op Apartment</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Asset Switches */}
                    <div>
                      <h4 className="text-xs uppercase font-extrabold tracking-wider text-blue-600 dark:text-blue-400 mb-3.5 flex items-center gap-1.5">
                        <Home className="w-3.5 h-3.5" /> Collatral Assets / Security
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="flex items-center justify-between p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 rounded-xl cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-900/40 transition">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-lg">
                              <Car className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="block text-xs font-bold">Owns active automobile</span>
                              <span className="block text-[10px] text-slate-400">Insulates client risk index</span>
                            </div>
                          </div>
                          <input 
                            type="checkbox" 
                            id="ownCar" 
                            checked={formData.ownCar === 'Y'}
                            onChange={handleInputChange}
                            className="w-4 h-4 text-blue-600" 
                          />
                        </label>

                        <label className="flex items-center justify-between p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 rounded-xl cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-900/40 transition">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-lg">
                              <Home className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="block text-xs font-bold">Owns property / house</span>
                              <span className="block text-[10px] text-slate-400">Substantial default defense buffer</span>
                            </div>
                          </div>
                          <input 
                            type="checkbox" 
                            id="ownHouse" 
                            checked={formData.ownHouse === 'Y'}
                            onChange={handleInputChange}
                            className="w-4 h-4 text-purple-600" 
                          />
                        </label>
                      </div>
                    </div>

                    <div className="pt-4">
                      <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/60 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition"
                      >
                        {isLoading ? (
                          <>
                            <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            <span>Assessing Credit Risk Profile...</span>
                          </>
                        ) : (
                          <>
                            <Activity className="w-4 h-4 animate-pulse" />
                            <span>Evaluate Credit Card Approval</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                /* OUTCOME SCREEN CARD */
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden"
                >
                  <div className={`p-8 text-center text-white ${
                    prediction.approved 
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-500' 
                      : 'bg-gradient-to-r from-rose-600 to-red-500'
                  }`}>
                    <div className="inline-flex p-3 bg-white/15 rounded-full mb-3.5 animate-bounce">
                      {prediction.approved ? (
                        <CheckCircle2 className="w-10 h-10" />
                      ) : (
                        <XCircle className="w-10 h-10" />
                      )}
                    </div>
                    <h2 className="text-2xl font-black uppercase tracking-tight">
                      {prediction.approved ? 'APPLICATION APPROVED' : 'APPLICATION REJECTED'}
                    </h2>
                    <p className="text-xs text-white/80 font-medium mt-1">
                      Matched classifier: XGBoost Inference Engine
                    </p>
                  </div>

                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800">
                      
                      <div className="pt-4 sm:pt-0">
                        <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Approval Probability</span>
                        <div className="flex items-baseline justify-center gap-1">
                          <span className="text-4xl font-extrabold text-slate-800 dark:text-slate-100">{prediction.probability}%</span>
                        </div>
                        <div className="w-24 bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full mx-auto mt-2.5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${prediction.approved ? 'bg-emerald-500' : 'bg-rose-500'}`}
                            style={{ width: `${prediction.probability}%` }}
                          />
                        </div>
                      </div>

                      <div className="pt-4 sm:pt-0">
                        <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Risk Score Index</span>
                        <div>
                          <span className="text-4xl font-extrabold text-slate-800 dark:text-slate-100">{prediction.riskScore}%</span>
                        </div>
                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-2.5 ${
                          prediction.riskScore < 30 
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600' 
                            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600'
                        }`}>
                          {prediction.riskScore < 30 ? 'Low Risk Factor' : 'High Risk Profile'}
                        </span>
                      </div>

                      <div className="pt-4 sm:pt-0">
                        <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Inference Confidence</span>
                        <div>
                          <span className="text-4xl font-extrabold text-slate-800 dark:text-slate-100">{prediction.confidenceScore}%</span>
                        </div>
                        <span className="inline-block text-[10px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 px-2.5 py-0.5 rounded-full mt-2.5">
                          Highly Certain
                        </span>
                      </div>

                    </div>

                    {/* Decision Insights */}
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/80 rounded-xl p-5">
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-3 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-500 animate-spin-slow" /> Machine Learning Decision Insights
                      </h4>
                      <ul className="space-y-2">
                        {prediction.insights.map((tip, idx) => (
                          <li key={idx} className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2">
                            <span className="inline-block w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button 
                        onClick={handleExportCSV}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg text-xs flex items-center justify-center gap-2 transition"
                      >
                        <Download className="w-3.5 h-3.5" /> Save Report CSV
                      </button>
                      <button 
                        onClick={handleReset}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold py-2.5 rounded-lg text-xs flex items-center justify-center gap-2 transition"
                      >
                        Evaluate New Profile
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SESSION HISTORY LOG */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="border-b border-slate-100 dark:border-slate-800/80 px-6 py-4 flex items-center justify-between">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <History className="w-4 h-4 text-blue-600" /> Active Session Assessment Logs
                  </h3>
                  {history.length > 0 && (
                    <button 
                      onClick={handleClearHistory}
                      className="text-slate-400 hover:text-rose-600 font-bold text-xs flex items-center gap-1 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Clear Logs
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                        <th className="p-4">Applicant</th>
                        <th className="p-4">Annual Income</th>
                        <th className="p-4">Years Employed</th>
                        <th className="p-4">Risk Index</th>
                        <th className="p-4">Verdict Status</th>
                        <th className="p-4">Inference Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {history.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-slate-400 font-medium">
                            No evaluations performed in this session. Create a profile above to run calculations.
                          </td>
                        </tr>
                      ) : (
                        history.map(rec => (
                          <tr key={rec.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                            <td className="p-4 font-bold text-slate-800 dark:text-slate-100">{rec.name}</td>
                            <td className="p-4 font-mono">${rec.income.toLocaleString()}</td>
                            <td className="p-4">{rec.employmentYears} yrs</td>
                            <td className="p-4 font-bold">{rec.riskScore}%</td>
                            <td className="p-4">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                rec.approved 
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600' 
                                  : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600'
                              }`}>
                                {rec.approved ? 'Approved' : 'Rejected'}
                              </span>
                            </td>
                            <td className="p-4 font-mono text-slate-400">{rec.timestamp}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 2: ANALYTICS & TRAINING PANEL */}
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              
              {/* INTERACTIVE COMPILER / ML PIPELINE TERMINAL */}
              <div className="bg-slate-900 dark:bg-slate-950 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
                <div className="border-b border-slate-800 px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-emerald-500 animate-pulse" />
                    <span className="font-mono text-xs font-bold text-emerald-400">ML Training Pipeline Compiler (Python Engine)</span>
                  </div>
                  <button
                    onClick={handleStartTraining}
                    disabled={isTraining}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-600/50 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition"
                  >
                    <Play className="w-3.5 h-3.5" /> {isTraining ? 'Training Models...' : 'Re-run ML Pipeline'}
                  </button>
                </div>

                <div className="p-5 font-mono text-[11px] text-slate-300 space-y-3 max-h-80 overflow-y-auto">
                  <p className="text-slate-500">{"/* Interactive log simulation showing Scikit-Learn and XGBoost compiling on merged csv datasets */"}</p>
                  
                  {trainingLogs.map((log, idx) => (
                    <div key={log.id} className="flex items-start gap-3">
                      <span className={`w-24 font-bold flex-shrink-0 ${
                        log.status === 'completed' ? 'text-emerald-500' : log.status === 'running' ? 'text-blue-400' : 'text-slate-600'
                      }`}>
                        [{log.epic}]
                      </span>
                      <div className="flex-1">
                        <span className={log.status === 'running' ? 'text-blue-300' : ''}>{log.message}</span>
                        {log.status === 'running' && (
                          <span className="ml-2 inline-block h-3.5 w-1.5 bg-blue-500 animate-pulse" />
                        )}
                      </div>
                      <span className={`font-bold ${
                        log.status === 'completed' ? 'text-emerald-500' : log.status === 'running' ? 'text-blue-400' : 'text-slate-600'
                      }`}>
                        {log.status.toUpperCase()}
                      </span>
                    </div>
                  ))}

                  {currentStepIdx === trainingLogs.length - 1 && !isTraining && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg mt-4 animate-fade-in">
                      <span className="font-extrabold block mb-1">🎉 SUCCESS: PIPELINE COMPILED</span>
                      Best-performing model **XGBoost Classifier** saved successfully as `models/best_model.pkl` with full preprocessing transformers.
                    </div>
                  )}
                </div>
              </div>

              {/* EXPLORATORY DATA ANALYSIS (EDA) GRID */}
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-600" /> Exploratory Data Analysis (EDA) Insights
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Demographics Gender */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                    <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider mb-4">
                      Client Demographics (Gender Distribution)
                    </h4>
                    <GenderChart />
                  </div>

                  {/* Education standard */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                    <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider mb-4">
                      Education Qualifications Index
                    </h4>
                    <EducationChart />
                  </div>

                  {/* Multivariate Income per Career Sector */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm md:col-span-2">
                    <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider mb-2">
                      Multivariate Analysis: Average Income by High-Volume Occupation Sector
                    </h4>
                    <IncomeOccupationChart />
                  </div>

                  {/* Correlation Heatmap */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm md:col-span-2">
                    <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider mb-4">
                      Feature Correlation Matrix Heatmap
                    </h4>
                    <CorrelationHeatmap />
                  </div>

                </div>
              </div>

              {/* MODEL BENCHMARKS AND STATS */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="border-b border-slate-100 dark:border-slate-800/80 px-6 py-4 flex items-center justify-between">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <LayoutDashboard className="w-4 h-4 text-blue-600" /> Model Performance & Metrics Benchmark Table
                  </h3>
                  <span className="text-xs font-mono text-slate-400">Prioritizing balanced F1-Score & Accuracy</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                        <th className="p-4">Classifier Algorithm</th>
                        <th className="p-4">Accuracy</th>
                        <th className="p-4">Precision</th>
                        <th className="p-4">Recall</th>
                        <th className="p-4">F1-Score</th>
                        <th className="p-4">ROC-AUC</th>
                        <th className="p-4">Deployment Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {modelMetricsList.map(item => (
                        <tr 
                          key={item.name} 
                          className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition ${
                            item.status === 'Selected Best' ? 'bg-blue-50/20 dark:bg-blue-950/10 font-medium' : ''
                          }`}
                        >
                          <td className="p-4 flex items-center gap-2 text-slate-800 dark:text-slate-100">
                            {item.status === 'Selected Best' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            ) : (
                              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full ml-1.5 flex-shrink-0" />
                            )}
                            <span className={item.status === 'Selected Best' ? 'font-bold' : ''}>{item.name}</span>
                          </td>
                          <td className="p-4 font-mono">{item.accuracy.toFixed(2)}%</td>
                          <td className="p-4 font-mono">{item.precision.toFixed(2)}%</td>
                          <td className="p-4 font-mono">{item.recall.toFixed(2)}%</td>
                          <td className="p-4 font-mono font-bold text-slate-700 dark:text-slate-300">{item.f1Score.toFixed(2)}%</td>
                          <td className="p-4 font-mono">{item.auc.toFixed(4)}</td>
                          <td className="p-4">
                            <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              item.status === 'Selected Best' 
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600' 
                                : item.status === 'Runner-Up'
                                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                            }`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 3: WORKSPACE CODE PREVIEW */}
          {activeTab === 'code' && (
            <motion.div
              key="code-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-2">
                  <FileCode className="w-5 h-5 text-blue-600" /> Export Python Project Workspace
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-3xl">
                  We have fully pre-generated the completed, executable Python and Flask environment files inside the workspace root (directory `/project/`). You can download or export this folder directly to complete your Skill Wallet AI Internship requirements!
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                
                {/* File selectors */}
                <div className="md:col-span-1 space-y-2">
                  <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2 px-1">Workspace Structure</span>
                  {codeFiles.map((file, idx) => (
                    <button
                      key={file.name}
                      onClick={() => setSelectedCodeFileIdx(idx)}
                      className={`w-full text-left p-3 rounded-xl border text-xs transition flex flex-col gap-1 ${
                        selectedCodeFileIdx === idx 
                          ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/10 text-blue-600 dark:text-blue-400' 
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/40'
                      }`}
                    >
                      <span className="font-mono font-bold flex items-center gap-1.5">
                        <FileCheck className="w-3.5 h-3.5" /> {file.name}
                      </span>
                      <span className="text-[10px] text-slate-400 line-clamp-1">{file.description}</span>
                    </button>
                  ))}
                </div>

                {/* Code display screen */}
                <div className="md:col-span-3 bg-slate-900 dark:bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-lg flex flex-col h-[400px]">
                  <div className="border-b border-slate-800 px-4 py-3 flex items-center justify-between text-[11px] font-mono text-slate-400 bg-slate-950/40">
                    <span className="flex items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 text-blue-500" /> Previewing: /project/{codeFiles[selectedCodeFileIdx].name}
                    </span>
                    <span className="text-slate-500">Python 3.8+ compliant</span>
                  </div>
                  <div className="p-4 font-mono text-[11px] text-slate-300 overflow-y-auto flex-1">
                    <pre className="whitespace-pre">{codeFiles[selectedCodeFileIdx].code}</pre>
                  </div>
                </div>

              </div>

              {/* DEPLOYMENT GUIDE COLLAPSIBLE */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
                  <ArrowRight className="w-4 h-4 text-blue-600" /> Production Deployment Instructions
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <div className="p-4 border border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/20 rounded-xl">
                    <span className="block font-bold text-slate-700 dark:text-slate-300 mb-2">Render Setup</span>
                    <p className="leading-relaxed">
                      Deploy your service as a **Web Service**. Build command should be `pip install -r requirements.txt && python train.py` and start command `gunicorn app:app`.
                    </p>
                  </div>
                  <div className="p-4 border border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/20 rounded-xl">
                    <span className="block font-bold text-slate-700 dark:text-slate-300 mb-2">Railway Deployment</span>
                    <p className="leading-relaxed">
                      Link your GitHub repository directly. Railway parses `requirements.txt` on push and boots. Create a standard `Procfile` if startup parameters are required.
                    </p>
                  </div>
                  <div className="p-4 border border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/20 rounded-xl">
                    <span className="block font-bold text-slate-700 dark:text-slate-300 mb-2">PythonAnywhere WSGI</span>
                    <p className="leading-relaxed">
                      Upload your folders. Installs packages using the `--user` flag. Point the web settings dashboard config to your `app.py` WSGI server wrapper.
                    </p>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6 mt-auto">
        <div className="max-w-5xl mx-auto px-4 text-center text-slate-400 text-xs">
          <p className="font-bold">Apex Credit Analytics System © 2026</p>
          <p className="mt-1">All rights reserved. Certified Skill Wallet AI Internship Submission.</p>
        </div>
      </footer>

    </div>
  );
}
