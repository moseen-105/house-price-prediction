# Implementation Plan: House Price Prediction System (ML + Streamlit App)

An end-to-end Machine Learning web application and assessment system to predict residential property market valuations (in Indian Rupees ₹) across major metro cities based on structural, geographic, and construction features.

---

## 1. Project Directory Structure

```text
house-price-prediction/
│
├── data/
│   └── output.csv                       # Housing dataset (1,460+ rows × 13 features)
│
├── models/
│   ├── baseline_models.pkl              # Serialized baseline models (Linear Reg, Decision Tree, Random Forest)
│   ├── best_model.pkl                   # Tuned Random Forest (GridSearchCV)
│   └── preprocessing_pipeline.pkl       # ColumnTransformer (StandardScaler + OneHotEncoder)
│
├── src/
│   ├── __init__.py
│   ├── dataset_loader.py                # Kaggle-standard dataset loader & synthesizer
│   ├── data_preprocessing.py            # Cleaning, imputation, feature engineering & scaling
│   ├── eda.py                           # EDA visualizations, correlation heatmaps, boxplots
│   ├── train_models.py                  # Baseline models training & metrics evaluation
│   ├── evaluate_models.py               # Comparative metrics calculations & Plotly charts
│   └── model_improvement.py             # Hyperparameter tuning with GridSearchCV (5-fold CV)
│
├── app/
│   └── main_app.py                      # Interactive Streamlit Web Application
│
├── notebooks/
│   └── README.md                        # Jupyter notebook guidance for presentation
│
├── requirements.txt                     # Python dependencies
└── README.md                            # Complete 100-Mark College Project Evaluation Report
```

---

## 2. Dataset & Features Specification

* **Dataset Path**: `data/output.csv`
* **Size**: 1,460+ property records
* **Target Variable ($Y$)**: `price` (Valuation in INR ₹)

### Input Features ($X$):

| Category | Features | Description |
| :--- | :--- | :--- |
| **Dimensions & Structure** | `bedrooms`, `bathrooms`, `parking`, `sqft_living`, `sqft_lot`, `floors` | Structural size, living area, and capacity |
| **Location & Demographics** | `city`, `zipcode` | Major Indian metro cities (Mumbai, Bengaluru, Delhi NCR, Pune, Hyderabad, Chennai, Kolkata) |
| **Quality & Age** | `condition`, `grade`, `waterfront`, `yr_built` | Construction standard, finish quality, scenic view, and age |
| **Engineered Features** | `house_age`, `total_rooms` | `house_age = 2026 - yr_built`, `total_rooms = bedrooms + bathrooms` |

---

## 3. Data Preprocessing Pipeline

1. **Deduplication**: Drops duplicate property rows.
2. **Missing Value Imputation**: Median imputation for numerical fields; Mode imputation for categorical fields.
3. **Feature Engineering**: Calculates property age (`house_age`) and total functional rooms (`total_rooms`).
4. **Scikit-Learn ColumnTransformer**:
   - `StandardScaler`: Applied to all 10 continuous numerical features.
   - `OneHotEncoder(drop='first')`: Applied to categorical features (`city`, `condition`, `grade`, `waterfront`).
5. **Train/Test Split**: 80% Training ($N \approx 1,168$) / 20% Testing ($N \approx 292$).

---

## 4. Machine Learning Models & Evaluation

We evaluate multiple regression algorithms:

1. **Linear Regression** (Baseline parametric model)
2. **Decision Tree Regressor** (Non-linear decision tree)
3. **Random Forest Regressor** (Ensemble bagging regressor)
4. **Tuned Random Forest Regressor** (Hyperparameter optimized via `GridSearchCV` with 5-fold cross-validation)

### Evaluation Metrics:
* **$R^2$ Score**: Target $R^2 \ge 0.85$
* **Root Mean Squared Error (RMSE)**: Quantifies monetary prediction variance in INR (₹)
* **Mean Absolute Error (MAE)**: Measures average absolute prediction error in INR (₹)

---

## 5. Web Application Interface (`app/main_app.py`)

Built with **Streamlit** featuring custom high-contrast dark UI styling:
- **Interactive Form**: Sliders and numeric inputs for dimensions, location, and quality.
- **Model Switcher**: Dynamic sidebar selectbox allowing switching between all trained baseline and tuned models.
- **Live Valuation Card**: Displays estimated property market value formatted in **₹ Lakhs** and **₹ Crores**.
- **Confidence Interval**: Displays valuation range (Estimated Price $\pm \text{RMSE}$).
- **Instant Inference**: Runs the serialized Scikit-Learn `ColumnTransformer` and model pipeline in real time.

---

## 6. Project Evaluation Structure (100 Marks)

1. **Problem Identification** (10 marks) — Business context, real estate valuation challenges, objectives.
2. **Dataset & Preprocessing** (15 marks) — Kaggle dataset cleaning, imputation, encoding, pipeline.
3. **EDA & Visualization** (10 marks) — Correlation heatmap, city boxplots, price distribution.
4. **ML Algorithm Implementation** (20 marks) — Linear Regression, Decision Tree, Random Forest.
5. **Model Evaluation** (10 marks) — MAE, MSE, RMSE, R² Score comparisons.
6. **Model Improvement** (10 marks) — `GridSearchCV` hyperparameter optimization.
7. **Application / UI** (10 marks) — Interactive Streamlit web application.
8. **GitHub Repository** (5 marks) — Clean architecture, documentation, and dependencies.
9. **Deployment & Instructions** (5 marks) — Local run and setup commands.
10. **Presentation & Viva** (5 marks) — Architecture explanation & viva defense.
