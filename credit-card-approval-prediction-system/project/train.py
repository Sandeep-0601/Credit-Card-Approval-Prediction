#!/usr/bin/env python
"""
Credit Card Approval Prediction - Model Training Pipeline
Author: AI Software Architect & Senior ML Engineer
Designed for: Skill Wallet AI Internship

This script implements the full Machine Learning pipeline:
1. Data Collection & Loading
2. Data Preprocessing & Cleaning
3. Feature Engineering
4. Encoding & Normalization
5. Model Training (Logistic Regression, Decision Tree, Random Forest, XGBoost)
6. Model Evaluation (Accuracy, Precision, Recall, F1-Score, ROC-AUC, Confusion Matrix)
7. Model Comparison & Best Model Export
"""

import os
import sys
from typing import Dict, Tuple, Any, List

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import joblib

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, classification_report, roc_curve
)
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier

# Set random seed for reproducibility
RANDOM_STATE = 42
np.random.seed(RANDOM_STATE)


class CreditCardApprovalTrainer:
    """
    Object-Oriented Pipeline to train, evaluate, and save credit approval prediction models.
    """

    def __init__(self, data_dir: str = "dataset", models_dir: str = "models") -> None:
        """
        Initializes the trainer with directory paths.
        """
        self.data_dir = data_dir
        self.models_dir = models_dir
        self.app_record_path = os.path.join(data_dir, "application_record.csv")
        self.credit_record_path = os.path.join(data_dir, "credit_record.csv")
        
        # Ensure directories exist
        os.makedirs(models_dir, exist_ok=True)
        
        # Preprocessing objects to persist
        self.label_encoders: Dict[str, LabelEncoder] = {}
        self.scaler = StandardScaler()
        self.best_model: Any = None
        self.best_model_name: str = ""
        self.best_score: float = 0.0

    def load_and_merge_data(self) -> pd.DataFrame:
        """
        Loads the application and credit history datasets and merges them correctly.
        Creates the target variable 'target' based on credit repayment status:
        Approved = 1 (Good client: No payments overdue by more than 59 days)
        Rejected = 0 (Bad client: Payments overdue by 60+ days)
        """
        print("\n--- Epic 1 & 3: Loading & Merging Datasets ---")
        if not os.path.exists(self.app_record_path) or not os.path.exists(self.credit_record_path):
            print(f"Error: Datasets not found in {self.data_dir} directory.")
            print("Please run data collection first or ensure files exist.")
            sys.exit(1)

        app_df = pd.read_csv(self.app_record_path)
        credit_df = pd.read_csv(self.credit_record_path)

        print(f"Application records shape: {app_df.shape}")
        print(f"Credit records shape: {credit_df.shape}")

        # Label generation: is_bad = 1 if status is 2, 3, 4, 5 (overdue by 60+ days)
        # 2: 60-89 days, 3: 90-119 days, 4: 120-149 days, 5: 150+ days overdue
        credit_df['is_bad'] = credit_df['STATUS'].isin(['2', '3', '4', '5']).astype(int)
        
        # Aggregate by client ID (if any month was bad, client is classified as bad)
        client_risk = credit_df.groupby('ID')['is_bad'].max().reset_index()
        
        # Map target: 1 = Approved (Good, is_bad=0), 0 = Rejected (Bad, is_bad=1)
        client_risk['target'] = client_risk['is_bad'].apply(lambda x: 0 if x == 1 else 1)
        client_risk.drop(columns=['is_bad'], inplace=True)

        # Merge datasets on 'ID'
        merged_df = pd.merge(app_df, client_risk, on='ID', how='inner')
        print(f"Merged dataset shape (only clients with records): {merged_df.shape}")
        
        return merged_df

    def preprocess_and_feature_engineering(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Cleans data, performs feature engineering, and handles missing values.
        """
        print("\n--- Epic 3: Preprocessing & Feature Engineering ---")
        
        # Remove duplicates
        initial_rows = len(df)
        df = df.drop_duplicates(subset=['ID'], keep='first')
        print(f"Removed {initial_rows - len(df)} duplicate IDs. New shape: {df.shape}")

        # Handle missing values in Occupation Type
        missing_occ = df['OCCUPATION_TYPE'].isnull().sum()
        print(f"Missing values in OCCUPATION_TYPE: {missing_occ} (Filling with 'Unknown')")
        df['OCCUPATION_TYPE'] = df['OCCUPATION_TYPE'].fillna('Unknown')

        # Feature Engineering: Age from DAYS_BIRTH
        df['Age'] = (df['DAYS_BIRTH'].abs() / 365).astype(int)
        
        # Feature Engineering: Employment Years from DAYS_EMPLOYED
        # Note: Positive DAYS_EMPLOYED means unemployed (pensioners/etc.)
        df['EmploymentYears'] = df['DAYS_EMPLOYED'].apply(lambda x: 0 if x > 0 else abs(x) / 365)
        df['EmploymentYears'] = df['EmploymentYears'].round(1)

        # Drop raw unneeded date columns and high cardinality ID
        df_cleaned = df.drop(columns=['ID', 'DAYS_BIRTH', 'DAYS_EMPLOYED', 'FLAG_MOBIL'], errors='ignore')
        
        print(f"Feature engineering complete. Columns: {list(df_cleaned.columns)}")
        return df_cleaned

    def encode_and_scale(self, df: pd.DataFrame) -> Tuple[np.ndarray, np.ndarray, List[str]]:
        """
        Encodes categorical variables and normalizes numerical attributes.
        """
        print("\n--- Epic 3: Encoding & Scaling Features ---")
        
        categorical_cols = [
            'CODE_GENDER', 'FLAG_OWN_CAR', 'FLAG_OWN_REALTY', 
            'NAME_INCOME_TYPE', 'NAME_EDUCATION_TYPE', 
            'NAME_FAMILY_STATUS', 'NAME_HOUSING_TYPE', 'OCCUPATION_TYPE'
        ]
        
        numerical_cols = [
            'CNT_CHILDREN', 'AMT_INCOME_TOTAL', 'Age', 
            'EmploymentYears', 'CNT_FAM_MEMBERS', 'FLAG_WORK_PHONE', 
            'FLAG_PHONE', 'FLAG_EMAIL'
        ]

        df_processed = df.copy()

        # Label encoding for categorical columns
        for col in categorical_cols:
            if col in df_processed.columns:
                le = LabelEncoder()
                df_processed[col] = le.fit_transform(df_processed[col].astype(str))
                self.label_encoders[col] = le
                print(f"Encoded {col}: {le.classes_}")

        # Split features and target
        X = df_processed.drop(columns=['target'])
        y = df_processed['target'].values
        feature_names = list(X.columns)

        # Scale numerical columns
        X_scaled = X.copy()
        X_scaled[numerical_cols] = self.scaler.fit_transform(X_scaled[numerical_cols])
        
        print("Data scaling complete using StandardScaler.")
        return X_scaled.values, y, feature_names

    def train_and_compare_models(self, X: np.ndarray, y: np.ndarray, feature_names: List[str]) -> Dict[str, Dict[str, Any]]:
        """
        Trains and compares Logistic Regression, Decision Tree, Random Forest, and XGBoost.
        """
        print("\n--- Epic 4: Model Building & Comparison ---")
        
        # Split into Train and Test sets
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y
        )
        print(f"Train size: {X_train.shape}, Test size: {X_test.shape}")

        models = {
            "Logistic Regression": LogisticRegression(random_state=RANDOM_STATE, max_iter=1000),
            "Decision Tree": DecisionTreeClassifier(random_state=RANDOM_STATE, max_depth=8),
            "Random Forest": RandomForestClassifier(random_state=RANDOM_STATE, n_estimators=100, max_depth=10),
            "XGBoost": XGBClassifier(random_state=RANDOM_STATE, eval_metric='logloss', use_label_encoder=False)
        }

        comparison_metrics: Dict[str, Dict[str, Any]] = {}

        for name, model in models.items():
            print(f"\nTraining Model: {name}...")
            model.fit(X_train, y_train)
            
            # Predict
            y_pred = model.predict(X_test)
            
            # Predict probabilities for ROC-AUC
            if hasattr(model, "predict_proba"):
                y_prob = model.predict_proba(X_test)[:, 1]
            else:
                y_prob = y_pred

            # Calculate Evaluation Metrics
            acc = accuracy_score(y_test, y_pred)
            prec = precision_score(y_test, y_pred, zero_division=0)
            rec = recall_score(y_test, y_pred, zero_division=0)
            f1 = f1_score(y_test, y_pred, zero_division=0)
            
            try:
                auc = roc_auc_score(y_test, y_prob)
            except ValueError:
                auc = 0.5

            cm = confusion_matrix(y_test, y_pred)
            report = classification_report(y_test, y_pred, output_dict=True, zero_division=0)

            print(f"{name} Results - Accuracy: {acc:.4f} | F1-Score: {f1:.4f} | ROC AUC: {auc:.4f}")

            comparison_metrics[name] = {
                "model": model,
                "accuracy": acc,
                "precision": prec,
                "recall": rec,
                "f1_score": f1,
                "roc_auc": auc,
                "confusion_matrix": cm.tolist(),
                "classification_report": report
            }

            # Update best model based on F1 Score or ROC AUC
            # Since F1/AUC are balanced, we prioritize F1-Score then Accuracy
            score = f1
            if score > self.best_score:
                self.best_score = score
                self.best_model = model
                self.best_model_name = name

        # Print final comparison table
        print("\n" + "="*80)
        print("MODEL COMPARISON TABLE")
        print("="*80)
        print(f"{'Model Name':<25} | {'Accuracy':<10} | {'Precision':<10} | {'Recall':<10} | {'F1-Score':<10} | {'ROC AUC':<10}")
        print("-"*80)
        for name, metrics in comparison_metrics.items():
            print(f"{name:<25} | {metrics['accuracy']:.4f:<10} | {metrics['precision']:.4f:<10} | {metrics['recall']:.4f:<10} | {metrics['f1_score']:.4f:<10} | {metrics['roc_auc']:.4f:<10}")
        print("="*80)
        print(f"Best Performing Model: {self.best_model_name} with F1-Score: {self.best_score:.4f}")
        
        return comparison_metrics

    def save_pipeline(self, feature_names: List[str]) -> None:
        """
        Saves the best model, label encoders, scaler, and metadata as a consolidated package.
        """
        print("\n--- Saving Production Assets ---")
        
        pipeline_data = {
            "best_model_name": self.best_model_name,
            "best_model": self.best_model,
            "label_encoders": self.label_encoders,
            "scaler": self.scaler,
            "feature_names": feature_names
        }

        best_model_path = os.path.join(self.models_dir, "best_model.pkl")
        joblib.dump(pipeline_data, best_model_path)
        
        print(f"Successfully saved consolidated best model and encoders package to: {best_model_path}")

    def execute_pipeline(self) -> None:
        """
        Executes the end-to-end ML workflow.
        """
        # Step 1: Merge
        df = self.load_and_merge_data()
        
        # Step 2: Clean & Feature Engineer
        df_cleaned = self.preprocess_and_feature_engineering(df)
        
        # Step 3: Scale & Encode
        X, y, feature_names = self.encode_and_scale(df_cleaned)
        
        # Step 4: Train & Compare
        self.train_and_compare_models(X, y, feature_names)
        
        # Step 5: Save
        self.save_pipeline(feature_names)
        print("\n--- Credit Card Approval Prediction System Pipeline Executed Successfully! ---")


if __name__ == "__main__":
    # Standard runtime configuration
    trainer = CreditCardApprovalTrainer()
    trainer.execute_pipeline()
