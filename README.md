# 🏠 House Price Prediction System (Supervised ML & Streamlit)

An end-to-end Machine Learning web application designed to predict residential real estate market valuations across major Indian metro cities (in INR ₹ Lakhs / Crores). Powered by **Scikit-Learn** preprocessing pipelines, regression models, and an interactive **Streamlit** dark-themed UI.

---

## 🌟 Features

- **Multi-Model Regression Engine**:
  - Linear Regression ($R^2 \approx 0.8623$)
  - Random Forest Regressor ($R^2 \approx 0.8246$)
  - Decision Tree Regressor ($R^2 \approx 0.6975$)
  - Hyperparameter-Tuned Random Forest (`GridSearchCV` with 5-fold cross-validation)
- **Leak-Free Data Pipeline**: Built with Scikit-Learn `ColumnTransformer`, `StandardScaler`, `OneHotEncoder`, and `SimpleImputer`.
- **Instant Valuation Output**: Displays prices formatted in Indian Rupees (₹ Lakhs / ₹ Cr) with RMSE confidence bounds ($\pm \text{RMSE}$).
- **Modern UI**: Dark glassmorphic styling, custom Google Fonts (`Outfit` & `Plus Jakarta Sans`), and mobile-responsive layout.

---

## 📁 Repository Structure

```text
├── app/
│   └── main_app.py                   # Streamlit web application
├── data/
│   └── output.csv                    # 1,460+ housing records dataset
├── models/
│   ├── preprocessing_pipeline.pkl    # Fitted ColumnTransformer pipeline
│   ├── baseline_models.pkl           # Baseline models dictionary
│   └── best_model.pkl                # Hyperparameter-tuned model
├── src/
│   ├── dataset_loader.py             # Dataset generation & loading
│   ├── data_preprocessing.py         # Cleaning, imputation, feature engineering
│   ├── train_models.py               # Baseline models training & metrics
│   ├── model_improvement.py          # GridSearchCV tuning
│   ├── evaluate_models.py            # Evaluation visualization functions
│   └── eda.py                        # Exploratory Data Analysis
├── requirements.txt                  # Python dependencies
└── .vscode/settings.json             # Python interpreter settings
```

---

## 🚀 Quick Start Guide

### 1. Clone the Repository
```bash
git clone https://github.com/moseen-105/house-price-prediction.git
cd house-price-prediction
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Run the Streamlit Application
```bash
python -m streamlit run app/main_app.py
```

Open your browser at **[http://localhost:8501](http://localhost:8501)**.

---

## 🛠️ Retrain Models (Optional)

To retrain the models or rerun hyperparameter optimization:

```bash
# Train baseline models (Linear Regression, Decision Tree, Random Forest)
python src/train_models.py

# Run GridSearchCV hyperparameter tuning
python src/model_improvement.py
```

---

## 📊 Technologies Used

- **Python 3.12**
- **Streamlit** (Web Interface)
- **Scikit-Learn** (ML Pipeline & Modeling)
- **Pandas & NumPy** (Data Processing)
- **Plotly & Seaborn** (Data Visualization)
- **Joblib** (Model Serialization)
