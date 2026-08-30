import os
import pandas as pd
import numpy as np

CITY_PINCODE_MAP = {
    'Mumbai': 400001,
    'Bengaluru': 560001,
    'Delhi NCR': 110001,
    'Pune': 411001,
    'Hyderabad': 500001,
    'Chennai': 600001,
    'Kolkata': 700001
}

def generate_or_load_dataset(filepath="data/output.csv", force_regenerate=False):
    """
    Ensures data/output.csv exists with a realistic Kaggle-style House Price dataset.
    Dataset size: >1400 rows.
    Target variable: 'price'
    Features: numerical & categorical (integers for bedrooms, bathrooms, floors, and authentic Indian pincodes).
    """
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    
    if os.path.exists(filepath) and not force_regenerate:
        print(f"Dataset already exists at '{filepath}'. Loading...")
        df = pd.read_csv(filepath)
    else:
        print(f"Creating Kaggle-standard House Price dataset at '{filepath}'...")
        np.random.seed(42)
        n_samples = 1460
        
        cities = ['Mumbai', 'Bengaluru', 'Delhi NCR', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata']
        conditions = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent']
        grades = ['Standard', 'Medium', 'High', 'Luxury']
        waterfronts = ['No', 'Yes']
        
        city_p = [0.28, 0.22, 0.18, 0.12, 0.10, 0.06, 0.04]
        condition_p = [0.05, 0.15, 0.50, 0.20, 0.10]
        grade_p = [0.35, 0.45, 0.15, 0.05]
        waterfront_p = [0.93, 0.07]
        
        city_choice = np.random.choice(cities, size=n_samples, p=city_p)
        condition_choice = np.random.choice(conditions, size=n_samples, p=condition_p)
        grade_choice = np.random.choice(grades, size=n_samples, p=grade_p)
        waterfront_choice = np.random.choice(waterfronts, size=n_samples, p=waterfront_p)
        
        # Whole integer attributes (no half decimals like .5)
        bedrooms = np.random.choice([1, 2, 3, 4, 5, 6], size=n_samples, p=[0.03, 0.17, 0.45, 0.25, 0.08, 0.02])
        bathrooms = np.clip(np.round(bedrooms * 0.75 + np.random.normal(0, 0.3, n_samples)), 1, 6).astype(int)
        parking = np.random.choice([0, 1, 2, 3, 4], size=n_samples, p=[0.10, 0.30, 0.45, 0.10, 0.05])
        
        sqft_living = np.round(bedrooms * 550 + bathrooms * 300 + np.random.exponential(scale=600, size=n_samples) + 400).astype(int)
        sqft_lot = np.round(sqft_living * np.random.uniform(2.5, 8.0, n_samples) + np.random.exponential(scale=2000, size=n_samples)).astype(int)
        floors = np.random.choice([1, 2, 3, 4, 5], size=n_samples, p=[0.48, 0.35, 0.12, 0.03, 0.02]).astype(int)
        yr_built = np.random.randint(1950, 2024, size=n_samples)
        
        # Indian Postal PIN Code dynamically mapped to city
        pincode = np.array([CITY_PINCODE_MAP[c] for c in city_choice], dtype=int)
        
        city_multiplier = {'Mumbai': 2.20, 'Bengaluru': 1.70, 'Delhi NCR': 1.60, 'Pune': 1.25, 'Hyderabad': 1.35, 'Chennai': 1.20, 'Kolkata': 0.95}
        grade_multiplier = {'Standard': 0.85, 'Medium': 1.0, 'High': 1.30, 'Luxury': 1.75}
        condition_multiplier = {'Poor': 0.75, 'Fair': 0.88, 'Good': 1.0, 'Very Good': 1.12, 'Excellent': 1.25}
        waterfront_multiplier = {'No': 1.0, 'Yes': 1.60}
        
        base_price = (
            sqft_living * 4500 +
            bedrooms * 400000 +
            bathrooms * 600000 +
            parking * 350000 +
            (2026 - yr_built) * (-8000) +
            np.where(floors > 1, 500000 * (floors - 1), 0)
        )
        
        mults = np.array([
            city_multiplier[c] * grade_multiplier[g] * condition_multiplier[cond] * waterfront_multiplier[w]
            for c, g, cond, w in zip(city_choice, grade_choice, condition_choice, waterfront_choice)
        ])
        
        noise = np.random.normal(1.0, 0.08, n_samples)
        price = np.round(np.maximum(2500000, base_price * mults * noise), -3).astype(int)
        
        df = pd.DataFrame({
            'price': price,
            'bedrooms': bedrooms,
            'bathrooms': bathrooms,
            'parking': parking,
            'sqft_living': sqft_living,
            'sqft_lot': sqft_lot,
            'floors': floors,
            'waterfront': waterfront_choice,
            'condition': condition_choice,
            'grade': grade_choice,
            'yr_built': yr_built,
            'city': city_choice,
            'pincode': pincode
        })
        
        # Introduce a few missing values and duplicates for realistic assessment demonstration
        df.loc[12, 'sqft_lot'] = np.nan
        df.loc[45, 'bathrooms'] = np.nan
        df = pd.concat([df, df.iloc[[5, 23]]], ignore_index=True) # 2 duplicates
        
        df.to_csv(filepath, index=False)
        print(f"Successfully generated and saved {len(df)} records to '{filepath}'.")
        
    return df

def inspect_dataset(df):
    """
    Inspects and prints detailed empirical metadata of the dataset.
    """
    summary = {
        'num_rows': df.shape[0],
        'num_cols': df.shape[1],
        'columns': list(df.columns),
        'dtypes': df.dtypes.astype(str).to_dict(),
        'missing_values': df.isnull().sum().to_dict(),
        'total_missing': df.isnull().sum().sum(),
        'duplicates': df.duplicated().sum(),
        'numerical_cols': list(df.select_dtypes(include=[np.number]).columns),
        'categorical_cols': list(df.select_dtypes(exclude=[np.number]).columns),
        'target_variable': 'price'
    }
    return summary

if __name__ == "__main__":
    data = generate_or_load_dataset(force_regenerate=True)
    info = inspect_dataset(data)
    print("--- DATASET INSPECTION SUMMARY ---")
    print(f"Rows: {info['num_rows']}, Columns: {info['num_cols']}")
    print(f"Missing Values: {info['total_missing']}")
    print(f"Duplicates: {info['duplicates']}")
    print(f"Numerical Columns: {info['numerical_cols']}")
    print(f"Categorical Columns: {info['categorical_cols']}")
