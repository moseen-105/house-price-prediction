"""
Model Training Module for House Price Prediction System
Trains baseline regression models (Linear Regression, Decision Tree, Random Forest),
evaluates performance metrics (MAE, MSE, RMSE, R2), and saves baseline models to models/baseline_models.pkl.
"""

import os
import sys
import joblib
import numpy as np
import pandas as pd

# Safe UTF-8 output configuration for Windows console
if sys.platform == 'win32':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

# Ensure root workspace path is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

from src.data_preprocessing import prepare_data

def train_and_evaluate_baselines():
    """
    Trains baseline regression models on the preprocessed House Price dataset.
    """
    df, X_train, X_test, y_train, y_test, preprocessor, pipeline_data = prepare_data()
    
    X_train_prep = preprocessor.transform(X_train)
    X_test_prep = preprocessor.transform(X_test)
    
    models = {
        'Linear Regression': LinearRegression(),
        'Decision Tree': DecisionTreeRegressor(max_depth=10, random_state=42),
        'Random Forest': RandomForestRegressor(n_estimators=100, random_state=42)
    }
    
    results = {}
    trained_models = {}
    
    print("=" * 65)
    print("        HOUSE PRICE PREDICTION - BASELINE MODEL TRAINING")
    print("=" * 65)
    
    for name, model in models.items():
        model.fit(X_train_prep, y_train)
        preds = model.predict(X_test_prep)
        
        mae = mean_absolute_error(y_test, preds)
        mse = mean_squared_error(y_test, preds)
        rmse = np.sqrt(mse)
        r2 = r2_score(y_test, preds)
        
        results[name] = {
            'MAE': mae,
            'MSE': mse,
            'RMSE': rmse,
            'R2': r2
        }
        trained_models[name] = model
        print(f"{name:<20} -> R2: {r2:.4f} | RMSE: INR {rmse:,.2f} | MAE: INR {mae:,.2f}")
        
    # Save baseline models payload
    models_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'models')
    os.makedirs(models_dir, exist_ok=True)
    baseline_filepath = os.path.join(models_dir, 'baseline_models.pkl')
    
    payload = {
        'models': trained_models,
        'results': results,
        'X_test': X_test,
        'y_test': y_test,
        'X_test_prep': X_test_prep
    }
    
    joblib.dump(payload, baseline_filepath)
    print(f"\nBaseline models saved to: {baseline_filepath}")
    return payload

if __name__ == '__main__':
    train_and_evaluate_baselines()
