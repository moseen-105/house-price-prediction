"""
Data Preprocessing Module for House Price Prediction System
Handles dataset loading, missing value imputation, feature engineering,
categorical one-hot encoding, feature scaling, and train-test splitting.
"""

import os
import sys
import numpy as np
import pandas as pd

# Ensure root workspace path is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
import joblib

from src.dataset_loader import generate_or_load_dataset

# Column specifications (Standard Indian Pincode & integer metrics)
NUMERICAL_COLS = [
    'bedrooms', 'bathrooms', 'parking', 'sqft_living', 'sqft_lot',
    'floors', 'yr_built', 'pincode', 'house_age', 'total_rooms'
]

CATEGORICAL_COLS = [
    'waterfront', 'condition', 'grade', 'city'
]

TARGET_COL = 'price'

def clean_and_engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Cleans raw housing data and performs feature engineering.
    """
    df_clean = df.copy()
    
    # Backward compatibility: Rename zipcode to pincode if present
    if 'zipcode' in df_clean.columns and 'pincode' not in df_clean.columns:
        df_clean = df_clean.rename(columns={'zipcode': 'pincode'})
    
    # 1. Drop duplicates
    df_clean = df_clean.drop_duplicates()
    
    # 2. Impute missing numerical columns with median
    for col in ['sqft_lot', 'bathrooms', 'parking', 'sqft_living', 'floors', 'yr_built', 'pincode']:
        if col in df_clean.columns and df_clean[col].isnull().sum() > 0:
            df_clean[col] = df_clean[col].fillna(df_clean[col].median())
            
    # 3. Impute missing categorical columns with mode
    for col in ['waterfront', 'condition', 'grade', 'city']:
        if col in df_clean.columns and df_clean[col].isnull().sum() > 0:
            df_clean[col] = df_clean[col].fillna(df_clean[col].mode()[0])
            
    # 4. Feature Engineering
    if 'yr_built' in df_clean.columns:
        df_clean['house_age'] = 2026 - df_clean['yr_built']
    else:
        df_clean['house_age'] = 25
        
    df_clean['total_rooms'] = df_clean['bedrooms'] + df_clean['bathrooms']
    
    return df_clean

def prepare_data(filepath="data/output.csv", test_size=0.2, random_state=42, force_regenerate=False):
    """
    Loads dataset, cleans, engineers features, fits ColumnTransformer,
    and returns train/test splits along with the preprocessor pipeline.
    """
    df_raw = generate_or_load_dataset(filepath, force_regenerate=force_regenerate)
    df = clean_and_engineer_features(df_raw)
    
    X = df[NUMERICAL_COLS + CATEGORICAL_COLS]
    y = df[TARGET_COL]
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state
    )
    
    # Preprocessing ColumnTransformer
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), NUMERICAL_COLS),
            ('cat', OneHotEncoder(drop='first', sparse_output=False, handle_unknown='ignore'), CATEGORICAL_COLS)
        ],
        remainder='drop'
    )
    
    # Fit preprocessor on training data
    preprocessor.fit(X_train)
    
    unique_categories = {
        'city': sorted(df['city'].dropna().unique().tolist()),
        'condition': ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'],
        'grade': ['Standard', 'Medium', 'High', 'Luxury'],
        'waterfront': ['No', 'Yes']
    }
    
    pipeline_data = {
        'preprocessor': preprocessor,
        'unique_categories': unique_categories,
        'numerical_cols': NUMERICAL_COLS,
        'categorical_cols': CATEGORICAL_COLS,
        'target_col': TARGET_COL
    }
    
    # Save preprocessor artifact to models/
    models_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'models')
    os.makedirs(models_dir, exist_ok=True)
    joblib.dump(pipeline_data, os.path.join(models_dir, 'preprocessing_pipeline.pkl'))
    
    return df, X_train, X_test, y_train, y_test, preprocessor, pipeline_data

if __name__ == '__main__':
    df, X_train, X_test, y_train, y_test, preprocessor, pipeline_data = prepare_data(force_regenerate=True)
    print("--- DATA PREPROCESSING SUMMARY ---")
    print(f"Cleaned DataFrame Shape: {df.shape}")
    print(f"X_train Shape: {X_train.shape}, X_test Shape: {X_test.shape}")
    print(f"Preprocessed Feature Count: {preprocessor.transform(X_train).shape[1]}")
    print("Preprocessing Pipeline successfully saved to 'models/preprocessing_pipeline.pkl'.")
