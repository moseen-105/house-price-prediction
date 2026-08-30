import os
import sys
import joblib
import numpy as np
import pandas as pd

# Ensure src path is accessible
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from src.data_preprocessing import prepare_data

def train_and_evaluate_baselines():
    """
    Trains baseline models: Linear Regression, Decision Tree, and Random Forest.
    Calculates MAE, MSE, RMSE, and R2 scores dynamically from test data.
    """
    df, X_train, X_test, y_train, y_test, preprocessor, pipeline_data = prepare_data()
    
    # Preprocess feature sets
    X_train_prep = preprocessor.transform(X_train)
    X_test_prep = preprocessor.transform(X_test)
    
    models = {
        'Linear Regression': LinearRegression(),
        'Decision Tree': DecisionTreeRegressor(random_state=42),
        'Random Forest': RandomForestRegressor(n_estimators=100, random_state=42)
    }
    
    results = {}
    saved_models = {}
    predictions_dict = {}
    
    print("\n--- BASELINE MODEL TRAINING ---")
    for name, model in models.items():
        print(f"Training {name}...")
        model.fit(X_train_prep, y_train)
        preds = model.predict(X_test_prep)
        
        mae = mean_absolute_error(y_test, preds)
        mse = mean_squared_error(y_test, preds)
        rmse = np.sqrt(mse)
        r2 = r2_score(y_test, preds)
        
        results[name] = {
            'MAE': float(mae),
            'MSE': float(mse),
            'RMSE': float(rmse),
            'R2': float(r2)
        }
        saved_models[name] = model
        predictions_dict[name] = preds
        
        print(f"{name} -> MAE: ${mae:,.2f} | RMSE: ${rmse:,.2f} | R2: {r2:.4f}")
        
    # Determine best baseline model based on R2 & RMSE
    best_model_name = max(results.items(), key=lambda x: (x[1]['R2'], -x[1]['RMSE']))[0]
    print(f"\nBest Baseline Model: {best_model_name}")
    
    os.makedirs("models", exist_ok=True)
    baseline_payload = {
        'results': results,
        'models': saved_models,
        'predictions': predictions_dict,
        'y_test': y_test.values,
        'best_model_name': best_model_name
    }
    joblib.dump(baseline_payload, "models/baseline_models.pkl")
    return baseline_payload

if __name__ == "__main__":
    train_and_evaluate_baselines()
