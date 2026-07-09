/**
 * Shared Type Definitions for Credit Card Approval Prediction System
 */

export interface PredictionPayload {
  name: string;
  gender: 'M' | 'F';
  age: number;
  maritalStatus: string;
  familyMembers: number;
  children: number;
  ownCar: 'Y' | 'N';
  ownHouse: 'Y' | 'N';
  income: number;
  incomeType: string;
  employmentYears: number;
  education: string;
  occupation: string;
  housingType: string;
}

export interface PredictionResult {
  applicantName: string;
  approved: boolean;
  probability: number;
  riskScore: number;
  confidenceScore: number;
  modelUsed: string;
  insights: string[];
}

export interface HistoryRecord {
  id: string;
  name: string;
  income: number;
  employmentYears: number;
  riskScore: number;
  approved: boolean;
  timestamp: string;
}

export interface ModelMetrics {
  name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  auc: number;
  status: 'Selected Best' | 'Runner-Up' | 'Completed';
}

export interface TrainingStep {
  id: number;
  epic: string;
  message: string;
  status: 'pending' | 'running' | 'completed';
}
