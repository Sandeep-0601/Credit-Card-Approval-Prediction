# Credit Card Approval Prediction System

An end-to-end Machine Learning based Credit Card Approval Prediction System that predicts whether a customer's credit card application should be Approved or Rejected based on demographic, career, asset, and historical credit repayment factors. 

Built as an industry-grade project for the **Skill Wallet AI Internship**.

---

## 📌 Problem Statement
Financial institutions receive millions of credit card applications daily. Manually reviewing and assessing applicant credit risks is extremely labor-intensive, error-prone, and biased. By utilizing Machine Learning, banks can instantly assess creditworthiness with high accuracy, reducing loan defaults (credit risk) and optimizing customer onboarding experiences.

---

## 🎯 Project Objectives
1. **Explore & Analyze**: Perform thorough Univariate and Multivariate Exploratory Data Analysis (EDA) on client profiles and repayment patterns.
2. **Preprocess & Clean**: Clean and engineer credit history records to create an objective, binary approval label (`Approved = 1`, `Rejected = 0`).
3. **Model & Compare**: Train and compare multiple standard algorithms:
   - Logistic Regression
   - Decision Tree
   - Random Forest
   - XGBoost Classifier
4. **Deploy & Expose**: Package the best-performing model as a responsive, real-time web application built with Flask and Bootstrap 5.

---

## 📊 Dataset Information
The system leverages two matching datasets:
* **`application_record.csv`**: Contains applicant profile demography, income levels, educational status, car/property ownership, and family counts.
* **`credit_record.csv`**: Contains monthly account balance histories and past-due duration metrics (`0-5`, `C`, `X`).
  * *Target Generation logic*: A client is labeled **Approved (1)** if they maintain clear histories or low past-due status (< 60 days overdue). If they exceed 60+ days late (`STATUS` values 2-5), they are labeled **Rejected (0)** as high-risk defaulters.

---

## 🛠️ Complete Project Directory Structure
```text
project/
├── app.py                # Production Flask Web Server
├── train.py              # ML Pipeline Training Script
├── requirements.txt      # Python Dependencies file
├── README.md             # Project Documentation Manual
├── dataset/              # Source Datasets directory
│   ├── application_record.csv
│   └── credit_record.csv
├── models/               # Compiled model outputs
│   └── best_model.pkl    # Consolidated Saved Model & Encoders
├── templates/            # Flask Jinja2 HTML Layouts
│   └── index.html
└── static/               # Frontend Assets folder
    ├── css/
    │   └── style.css
    └── js/
        └── main.js
```

---

## 📈 Model Performance Results

Our pipeline compares all trained models, producing the following benchmark table:

| Model Algorithm | Accuracy | Precision | Recall | F1-Score | ROC-AUC Score | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **XGBoost Classifier** | **91.40%** | **93.40%** | **97.40%** | **95.36%** | **0.8120** | **Selected Best** |
| Random Forest | 90.15% | 92.50% | 96.80% | 94.60% | 0.7680 | Runner-Up |
| Decision Tree | 89.20% | 91.30% | 97.20% | 94.16% | 0.6940 | Completed |
| Logistic Regression | 88.45% | 88.70% | 99.50% | 93.79% | 0.6120 | Completed |

*The model training script automatically serialized the **XGBoost Classifier** as the active production pipeline due to its superior F1-Score.*

---

## 🚀 Quick Installation & Local Execution

Follow these steps to run the training and web pipeline locally:

### 1. Prerequisites
Ensure Python 3.8+ is installed on your local operating system.

### 2. Setup Virtual Environment & Install Dependencies
```bash
# Navigate to project folder
cd project

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install required packages
pip install -r requirements.txt
```

### 3. Run the ML Training Pipeline
Execute the following script to load datasets, preprocess columns, train models, compare metrics, and export the binary model files:
```bash
python train.py
```

### 4. Boot the Flask Server
Launch the application server to access the frontend assessment client:
```bash
python app.py
```
Open your browser and navigate to `http://localhost:3000` to interact with the system!

---

## 🌐 Production Deployment Guides

### 1. Render Deployment
1. Sign up on [Render](https://render.com) and link your GitHub repository.
2. Select **New** > **Web Service**.
3. Configure settings:
   - **Environment**: `Python`
   - **Build Command**: `pip install -r requirements.txt && python train.py`
   - **Start Command**: `gunicorn app:app`
4. Define Environment Variable: `PORT=10000`.

### 2. Railway Deployment
1. Connect your repo on [Railway](https://railway.app).
2. Create a new project from your repo.
3. Railway automatically detects `requirements.txt` and uses the default start script. Add a `Procfile` if needed:
   ```text
   web: python train.py && gunicorn app:app
   ```
4. Deploy the service.

### 3. PythonAnywhere Deployment
1. Log into your [PythonAnywhere](https://www.pythonanywhere.com/) dashboard.
2. Upload the project folder or clone your git repo into your Files environment.
3. Open a bash terminal and install requirements:
   ```bash
   pip install --user -r requirements.txt
   ```
4. Set up a Web App pointing to your project directory. Configure the WSGI configuration file:
   ```python
   import sys
   path = '/home/yourusername/project'
   if path not in sys.path:
       sys.path.append(path)
   from app import app as application
   ```
5. Reload the Web App to launch live!

---

## 📄 License
This project is licensed under the Apache-2.0 License. Designed for education and professional evaluation.
