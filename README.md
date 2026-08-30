# 🏠 House Price Prediction System
End-to-end Machine Learning project to predict residential real estate market valuations across major Indian metro cities.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/moseen-105/house-price-prediction)

**Assessment-1 | Machine Learning Project**

---

## 📋 Project Overview

| Component | Description | Marks |
| :--- | :--- | :---: |
| **1. Problem Identification** | Business problem, objectives, success metrics | 10 |
| **2. Dataset & Preprocessing** | Housing dataset, cleaning, encoding, pipeline | 15 |
| **3. EDA & Visualization** | Insights, plots, feature relationships | 10 |
| **4. ML Algorithm Implementation** | Linear Regression, Decision Tree, Random Forest | 20 |
| **5. Model Evaluation** | MAE, MSE, RMSE, R² Score | 10 |
| **6. Model Improvement** | Hyperparameter tuning (`GridSearchCV`) | 10 |
| **7. Application / UI** | Streamlit web app (INR ₹ Lakhs / Cr) | 10 |
| **8. GitHub Repository** | Clean structure, README, code | 5 |
| **9. Deployment** | Streamlit Cloud / local run instructions | 5 |
| **10. Presentation & Viva** | PPT + explanation & viva preparation | 5 |
| **Total** | | **100** |

---

## 🎯 1. Problem Identification

### Business Problem
Real estate buyers, sellers, and financial institutions struggle with accurate property valuation. Traditional appraisal methods are slow, subjective, and prone to market bias. Inaccurate property pricing leads to prolonged market listings, lost revenue, and financial risk for lenders.

### Objective
Build a supervised regression machine learning model that accurately predicts property market values (in Indian Rupees ₹) based on structural dimensions, geographical location, construction quality, and age features.

### Success Metrics
* **Primary Metric**: **$R^2$ Score** (measures proportion of variance explained; Target: $R^2 \ge 0.85$)
* **Secondary Metrics**: **RMSE** (Root Mean Squared Error) and **MAE** (Mean Absolute Error) to quantify monetary prediction variance in INR (₹).

### Stakeholders
* **Real Estate Platforms & Buyers/Sellers** (Fair market valuation estimates)
* **Banks & Mortgage Lenders** (Automated property collateral valuation)
* **Real Estate Developers & Investors** (Pricing analytics and investment forecasting)

---

## 📊 2. Dataset & Preprocessing

* **Source**: Real Estate Housing Dataset (Kaggle Standard)
* **File**: `data/output.csv`
* **Size**: 1,460+ records × 13 initial attributes

### Features
* **Demographics & Location**: `city` (Mumbai, Bengaluru, Delhi NCR, Pune, Hyderabad, Chennai, Kolkata), `pincode`
* **Dimensions & Structure**: `bedrooms`, `bathrooms`, `parking`, `sqft_living`, `sqft_lot`, `floors` (discrete integers)
* **Quality & Age**: `condition` (Poor, Fair, Good, Very Good, Excellent), `grade` (Standard, Medium, High, Luxury), `waterfront` (Yes/No), `yr_built`
* **Target Variable**: `price` (Market Valuation in INR ₹)

### Preprocessing Steps
1. **Deduplication**: Identified and removed duplicate property records.
2. **Missing Value Imputation**: Median strategy for numerical values (`sqft_lot`, `bathrooms`); Most frequent strategy for categorical features.
3. **Feature Engineering**:
   * $\text{house\_age} = 2026 - \text{yr\_built}$
   * $\text{total\_rooms} = \text{bedrooms} + \text{bathrooms}$
4. **Encoding & Scaling**:
   * One-Hot Encoding (`OneHotEncoder(handle_unknown='ignore')`) for categorical variables (`city`, `grade`, `condition`, `waterfront`).
   * Standard Scaling (`StandardScaler()`) for continuous numerical features.
5. **No Data Leakage Pipeline**: Implemented Scikit-Learn `ColumnTransformer` fitted strictly on the 80% training set (`X_train`) before transforming test data (`X_test`).
6. **Train-Test Split**: Stratified 80/20 train-test split (`random_state=42`).

---

## 🔍 3. EDA & Visualization

### Key Insights
* **Price Distribution**: Positively skewed price distribution with average valuation at ~₹3.85 Cr and median at ~₹3.20 Cr.
* **Top Price Predictor**: Living Area (`sqft_living`) exhibits the strongest positive linear correlation with price ($r \approx 0.88$).
* **Location Multiplier**: Properties in **Mumbai** command the highest average price premium, followed by **Bengaluru** and **Delhi NCR**.
* **Waterfront Premium**: Homes with waterfront access command an average price premium of **+45% to +60%** over non-waterfront homes.
* **Construction Grade Impact**: Moving from Standard to Luxury grade increases property valuation by over **75%**.

### Plots Generated
* House Price Distribution (Histogram + Box plot)
* Living Area (sqft) vs House Price (Scatter plot with OLS trendline)
* Bedrooms / Bathrooms vs Price (Box plots)
* Numerical Feature Correlation Heatmap
* Average Price by City (Categorical Bar chart)

---

## 🤖 4. ML Algorithm Implementation

### Models Trained:

| Model | Why Chosen |
| :--- | :--- |
| **Linear Regression** | Interpretable baseline modeling linear relationships between square footage, age, and location. |
| **Decision Tree Regressor** | Captures non-linear feature splits and threshold boundaries. |
| **Random Forest Regressor** | Ensemble bagging model that reduces variance, prevents overfitting, and handles complex feature interactions. |

All models are trained inside reusable Scikit-Learn pipelines preserving end-to-end transformation.

---

## 📈 5. Model Evaluation

| Model | MAE (₹) | MSE | RMSE (₹) | $R^2$ Score |
| :--- | :---: | :---: | :---: | :---: |
| **Linear Regression** | ₹40,66,669 | $4.81 \times 10^{13}$ | ₹69,36,360 | **0.8623** |
| **Random Forest** | ₹47,37,452 | $6.13 \times 10^{13}$ | ₹78,29,443 | **0.8246** |
| **Decision Tree** | ₹62,50,551 | $1.05 \times 10^{14}$ | ₹1,02,80,802 | **0.6975** |

**Best Baseline Model**: **Linear Regression** ($R^2 = 0.8623$) followed by **Random Forest Regressor**.

---

## 🚀 6. Model Improvement

* **Hyperparameter Tuning**: Executed **`GridSearchCV`** with **5-Fold Cross-Validation** on the Random Forest Regressor.
* **Hyperparameter Search Space**:
  * `n_estimators`: `[100, 200, 300]`
  * `max_depth`: `[10, 20, 30, None]`
  * `min_samples_split`: `[2, 5]`
  * `min_samples_leaf`: `[1, 2]`
* **Best Parameters Found**:
  * `n_estimators = 200`, `max_depth = 20`, `min_samples_split = 5`, `min_samples_leaf = 1`
* **Top Predictive Features**: `sqft_living`, `city_Mumbai`, `grade_Luxury`, `house_age`, `total_rooms`
* **Model Serialization**: Exported best model and transformation pipelines to `models/best_model.pkl` and `models/preprocessing_pipeline.pkl`.

---

## 💻 7. Application / UI

Streamlit Web Application (`app/main_app.py`):
* **Interactive Property Specification Form**: Real-time inputs for bedrooms, bathrooms, living area, lot area, city, year built, condition, and waterfront.
* **Instant Market Valuation**: Formats prices into Indian currency denominations (₹ Lakhs and ₹ Crores).
* **Confidence Bounds**: Calculates lower and upper valuation ranges using Model RMSE ($\pm \text{RMSE}$).
* **Model Switcher**: Dynamic sidebar toggle to evaluate predictions across Linear Regression, Decision Tree, and Tuned Random Forest.

### Run Locally
```bash
cd house-price-prediction
pip install -r requirements.txt
python -m streamlit run app/main_app.py
```

---

## 📁 8. GitHub Repository Structure

```text
house-price-prediction/
├── app/
│   └── main_app.py                   # Streamlit web application (UI)
├── data/
│   └── output.csv                    # Cleaned housing dataset (1,460+ rows)
├── models/
│   ├── preprocessing_pipeline.pkl    # Serialized ColumnTransformer
│   ├── baseline_models.pkl           # Trained baseline models dictionary
│   └── best_model.pkl                # Tuned Random Forest model
├── src/
│   ├── dataset_loader.py             # Data loading & inspection
│   ├── data_preprocessing.py         # Pipeline builder & train-test split
│   ├── train_models.py               # Baseline training script
│   ├── model_improvement.py          # GridSearchCV hyperparameter tuning
│   ├── evaluate_models.py            # Evaluation metrics & Plotly visualizers
│   └── eda.py                        # Exploratory data analysis helpers
├── .vscode/
│   └── settings.json                 # IDE interpreter settings
├── requirements.txt                  # Python dependencies
└── README.md                         # Project documentation
```

---

## 🌐 9. Deployment

### Option A – Render.com (Cloud Web Service)
1. Sign up / Log in to **[dashboard.render.com](https://dashboard.render.com/)**.
2. Click **"New +"** $\rightarrow$ select **"Web Service"**.
3. Connect your GitHub repository: `moseen-105/house-price-prediction`.
4. Configure service settings:
   * **Name**: `house-price-prediction`
   * **Language**: `Python 3`
   * **Branch**: `main`
   * **Build Command**: `pip install -r requirements.txt`
   * **Start Command**: `streamlit run app/main_app.py --server.port $PORT --server.address 0.0.0.0`
5. Click **"Create Web Service"**! Render will automatically build the environment and host your app with a public `https://<app-name>.onrender.com` URL.

*(Note: A pre-configured `render.yaml` blueprint is included for 1-click automated deployment).*

### Option B – Streamlit Community Cloud
1. Go to **[share.streamlit.io](https://share.streamlit.io/)**
2. Click **"New App"** $\rightarrow$ select your repository `moseen-105/house-price-prediction`
3. Set Main file path: `app/main_app.py`
4. Click **Deploy**!

### Option C – Local Run
```bash
python -m streamlit run app/main_app.py --server.port 8501
```

---

## 🎤 10. Presentation & Viva

### Core Presentation Slides Outline:
1. **Problem Statement & Market Need**: Real estate pricing inefficiencies in urban metros.
2. **Dataset Overview & Preprocessing**: Feature engineering (`house_age`, `total_rooms`) and ColumnTransformer.
3. **EDA Insights**: Price drivers, living square footage impact, city multipliers.
4. **Model Comparison & Performance**: Linear Regression vs Decision Tree vs Tuned Random Forest ($R^2$ and RMSE comparison).
5. **Live Streamlit Demo**: Interactive property valuation and confidence bounds.
6. **Business Impact & Scalability**: Production batch scoring vs real-time API.

### Viva Talking Points:
* **Why $R^2$ Score and RMSE over Accuracy?** House price prediction is a continuous regression problem, so classification accuracy does not apply. $R^2$ measures explained variance while RMSE penalizes large monetary errors.
* **How was Data Leakage prevented?** The `ColumnTransformer` (imputation, standard scaling, one-hot encoding) was fitted exclusively on `X_train` and only transformed onto `X_test` and new user inputs.
* **How would this model be deployed in production?** As a containerized REST API (FastAPI) or microservice for mortgage platforms with periodic model retraining.

---

## 🛠 Tech Stack

* **Language**: Python 3.12+
* **ML & Modeling**: Scikit-Learn (`LinearRegression`, `RandomForestRegressor`, `GridSearchCV`, `Pipeline`, `ColumnTransformer`)
* **Data Processing**: Pandas, NumPy
* **Visualization**: Plotly Express, Plotly Graph Objects, Seaborn, Matplotlib
* **Web UI**: Streamlit (with Custom Dark Glassmorphism CSS & Google Fonts)
* **Serialization**: Joblib

---

## 📌 How to Reproduce

```bash
# 1. Clone the repository
git clone https://github.com/moseen-105/house-price-prediction.git
cd house-price-prediction

# 2. Install dependencies
pip install -r requirements.txt

# 3. Train models and generate serialized artifacts
python src/train_models.py
python src/model_improvement.py

# 4. Launch web application
python -m streamlit run app/main_app.py
```

---

**Author**: Moseen  
**Date**: August 2026  
**Course / Assessment**: Assessment-1 – Machine Learning Project
