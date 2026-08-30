import os
import sys
import joblib
import numpy as np
import pandas as pd

# Ensure src path is accessible
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import GridSearchCV
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from src.data_preprocessing import prepare_data

def run_model_improvement():
    """
    Performs Hyperparameter Tuning using GridSearchCV on Random Forest Regressor
    with 5-fold cross-validation.
    Compares baseline vs improved metrics and saves the best model.
    """
    df, X_train, X_test, y_train, y_test, preprocessor, pipeline_data = prepare_data()
    
    X_train_prep = preprocessor.transform(X_train)
    X_test_prep = preprocessor.transform(X_test)
    
    # Baseline Random Forest
    baseline_rf = RandomForestRegressor(n_estimators=100, random_state=42)
    baseline_rf.fit(X_train_prep, y_train)
    base_preds = baseline_rf.predict(X_test_prep)
    
    base_mae = mean_absolute_error(y_test, base_preds)
    base_mse = mean_squared_error(y_test, base_preds)
    base_rmse = np.sqrt(base_mse)
    base_r2 = r2_score(y_test, base_preds)
    
    print("\n--- MODEL IMPROVEMENT (GRIDSEARCHCV) ---")
    print(f"Baseline Random Forest -> RMSE: ${base_rmse:,.2f} | R2: {base_r2:.4f}")
    
    # Grid Search Hyperparameter Grid
    param_grid = {
        'n_estimators': [100, 200, 300],
        'max_depth': [10, 20, 30, None],
        'min_samples_split': [2, 5],
        'min_samples_leaf': [1, 2]
    }
    
    rf = RandomForestRegressor(random_state=42)
    grid_search = GridSearchCV(
        estimator=rf,
        param_grid=param_grid,
        cv=5,
        scoring='r2',
        n_jobs=-1,
        verbose=1
    )
    
    grid_search.fit(X_train_prep, y_train)
    
    best_rf = grid_search.best_estimator_
    best_params = grid_search.best_params_
    
    improved_preds = best_rf.predict(X_test_prep)
    
    imp_mae = mean_absolute_error(y_test, improved_preds)
    imp_mse = mean_squared_error(y_test, improved_preds)
    imp_rmse = np.sqrt(imp_mse)
    imp_r2 = r2_score(y_test, improved_preds)
    
    print("\nGrid Search Hyperparameter Tuning Complete!")
    print(f"Best Parameters: {best_params}")
    print(f"Improved Random Forest -> RMSE: ${imp_rmse:,.2f} | R2: {imp_r2:.4f}")
    print(f"R2 Improvement: {((imp_r2 - base_r2) / abs(base_r2)) * 100:+.2f}%")
    print(f"RMSE Reduction: {((base_rmse - imp_rmse) / base_rmse) * 100:+.2f}%")
    
    improvement_payload = {
        'best_model': best_rf,
        'best_params': best_params,
        'baseline_metrics': {
            'MAE': float(base_mae),
            'MSE': float(base_mse),
            'RMSE': float(base_rmse),
            'R2': float(base_r2)
        },
        'improved_metrics': {
            'MAE': float(imp_mae),
            'MSE': float(imp_mse),
            'RMSE': float(imp_rmse),
            'R2': float(imp_r2)
        },
        'improved_preds': improved_preds,
        'y_test': y_test.values
    }
    
    os.makedirs("models", exist_ok=True)
    joblib.dump(improvement_payload, "models/best_model.pkl")
    return improvement_payload

if __name__ == "__main__":
    run_model_improvement()
