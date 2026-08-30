import os
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

def build_preprocessing_pipeline(numerical_cols, categorical_cols):
    """
    Creates a Scikit-Learn ColumnTransformer pipeline for numerical scaling
    and categorical encoding to guarantee no data leakage.
    """
    num_pipeline = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='median')),
        ('scaler', StandardScaler())
    ])
    
    cat_pipeline = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='most_frequent')),
        ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
    ])
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', num_pipeline, numerical_cols),
            ('cat', cat_pipeline, categorical_cols)
        ],
        remainder='drop'
    )
    
    return preprocessor

def prepare_data(filepath="data/output.csv", test_size=0.2, random_state=42):
    """
    Loads raw dataset, cleans duplicates, generates derived features,
    splits X and y, and returns preprocessed train/test sets and fitted pipeline.
    """
    df = pd.read_csv(filepath)
    
    # 1. Deduplicate
    initial_rows = len(df)
    df = df.drop_duplicates().reset_index(drop=True)
    dedup_rows = len(df)
    
    # 2. Feature Engineering
    df['house_age'] = 2026 - df['yr_built']
    df['total_rooms'] = df['bedrooms'] + df['bathrooms']
    
    # 3. Define feature columns
    numerical_cols = ['bedrooms', 'bathrooms', 'parking', 'sqft_living', 'sqft_lot', 'floors', 'yr_built', 'zipcode', 'house_age', 'total_rooms']
    categorical_cols = ['waterfront', 'condition', 'grade', 'city']
    
    X = df[numerical_cols + categorical_cols]
    y = df['price']
    
    # 4. Train-Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state
    )
    
    # 5. Fit Preprocessor on X_train ONLY (No Data Leakage)
    preprocessor = build_preprocessing_pipeline(numerical_cols, categorical_cols)
    preprocessor.fit(X_train)
    
    # 6. Save Pipeline & Meta Info
    os.makedirs("models", exist_ok=True)
    pipeline_data = {
        'preprocessor': preprocessor,
        'numerical_cols': numerical_cols,
        'categorical_cols': categorical_cols,
        'feature_names': list(X.columns),
        'unique_categories': {col: df[col].dropna().unique().tolist() for col in categorical_cols},
        'num_ranges': {col: {'min': float(df[col].min()), 'max': float(df[col].max()), 'mean': float(df[col].mean())} for col in numerical_cols}
    }
    joblib.dump(pipeline_data, "models/preprocessing_pipeline.pkl")
    
    print("Preprocessing completed successfully!")
    print(f"Initial Rows: {initial_rows}, Cleaned Rows: {dedup_rows}")
    print(f"X_train shape: {X_train.shape}, X_test shape: {X_test.shape}")
    
    return df, X_train, X_test, y_train, y_test, preprocessor, pipeline_data

if __name__ == "__main__":
    prepare_data()
