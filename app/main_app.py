import os
import sys
# pyrefly: ignore [missing-import]
import joblib
import pandas as pd
# pyrefly: ignore [missing-import]
import numpy as np
import streamlit as st

# Ensure root workspace path is accessible
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.dataset_loader import generate_or_load_dataset
from src.data_preprocessing import prepare_data

# Page Setup
st.set_page_config(
    page_title="House Price Prediction System",
    page_icon="🏠",
    layout="wide",
    initial_sidebar_state="expanded"
)

# ---------------------------------------------------------
# CUSTOM HIGH-VISIBILITY STYLING
# ---------------------------------------------------------
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    
    /* Base Page Styling */
    html, body, [class*="css"], .stApp {
        background: linear-gradient(145deg, #0b0f19 0%, #111827 50%, #1e293b 100%) !important;
        font-family: 'Plus Jakarta Sans', sans-serif !important;
        color: #f1f5f9 !important;
    }
    
    /* Global Typography & Headers */
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Outfit', sans-serif !important;
        color: #ffffff !important;
        font-weight: 700 !important;
        letter-spacing: -0.02em;
    }

    p, span, div {
        color: #e2e8f0;
    }

    /* Main Hero Header Card */
    .main-header {
        background: linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%);
        backdrop-filter: blur(16px);
        padding: 30px;
        border-radius: 20px;
        border: 1px solid rgba(255, 255, 255, 0.15);
        margin-bottom: 24px;
        box-shadow: 0 12px 35px rgba(0, 0, 0, 0.45);
    }

    .main-header h1 {
        font-size: 2.4rem !important;
        color: #ffffff !important;
        font-weight: 800 !important;
        margin-bottom: 8px !important;
    }

    .main-header p {
        color: #cbd5e1 !important;
        font-size: 1.1rem !important;
        margin: 0 !important;
    }
    
    /* Form Container */
    div[data-testid="stForm"] {
        background: rgba(22, 30, 49, 0.85) !important;
        backdrop-filter: blur(12px) !important;
        border: 1.5px solid rgba(255, 255, 255, 0.14) !important;
        border-radius: 20px !important;
        padding: 30px !important;
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.4) !important;
    }

    /* Section Subheadings */
    .section-title {
        font-size: 1.18rem !important;
        font-weight: 700 !important;
        color: #38bdf8 !important;
        padding-bottom: 6px;
        margin-bottom: 14px;
        border-bottom: 2px solid rgba(56, 189, 248, 0.3);
    }

    /* All Widget Labels (High Visibility & Bold Contrast) */
    label, 
    label[data-testid="stWidgetLabel"] p,
    label[data-testid="stWidgetLabel"] span,
    .stWidgetLabel p,
    .stWidgetLabel span {
        color: #f8fafc !important;
        font-size: 1rem !important;
        font-weight: 700 !important;
        margin-bottom: 6px !important;
    }

    /* Text & Number Inputs */
    div[data-baseweb="input"],
    input[type="number"],
    input[type="text"] {
        background-color: #0f172a !important;
        color: #ffffff !important;
        border: 1.5px solid #475569 !important;
        border-radius: 10px !important;
        font-weight: 600 !important;
        font-size: 1.05rem !important;
    }

    input[type="number"]:focus,
    div[data-baseweb="input"]:focus-within {
        border-color: #38bdf8 !important;
        box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.35) !important;
    }

    /* Selectboxes and Dropdowns */
    div[data-baseweb="select"] > div {
        background-color: #0f172a !important;
        color: #ffffff !important;
        border: 1.5px solid #475569 !important;
        border-radius: 10px !important;
        font-weight: 600 !important;
        font-size: 1.05rem !important;
    }

    div[data-baseweb="select"] span {
        color: #ffffff !important;
        font-weight: 600 !important;
    }

    ul[role="listbox"] {
        background-color: #1e293b !important;
        border: 1px solid #475569 !important;
    }

    li[role="option"] {
        color: #f8fafc !important;
        font-size: 1rem !important;
        padding: 10px 14px !important;
    }

    li[role="option"]:hover, li[aria-selected="true"] {
        background-color: #2563eb !important;
        color: #ffffff !important;
        font-weight: 700 !important;
    }

    /* Slider styling */
    div[data-testid="stSlider"] div,
    div[data-testid="stSlider"] span,
    div[data-testid="stSlider"] p {
        color: #f8fafc !important;
        font-weight: 600 !important;
    }

    /* Radio button options */
    div[data-testid="stRadio"] label span,
    div[data-testid="stRadio"] label p {
        color: #f8fafc !important;
        font-weight: 600 !important;
        font-size: 1rem !important;
    }

    /* Primary Submit Button */
    button[kind="primaryFormSubmit"],
    div[data-testid="stFormSubmitButton"] button {
        background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 50%, #1e40af 100%) !important;
        color: #ffffff !important;
        font-size: 1.25rem !important;
        font-weight: 800 !important;
        letter-spacing: 0.5px !important;
        padding: 16px 28px !important;
        border-radius: 14px !important;
        border: 1px solid rgba(255, 255, 255, 0.3) !important;
        box-shadow: 0 8px 25px rgba(37, 99, 235, 0.5) !important;
        transition: all 0.25s ease-in-out !important;
        width: 100% !important;
        cursor: pointer !important;
        margin-top: 12px !important;
    }

    div[data-testid="stFormSubmitButton"] button:hover {
        transform: translateY(-2px) !important;
        box-shadow: 0 12px 32px rgba(37, 99, 235, 0.7) !important;
        background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%) !important;
    }

    /* Prediction Result Card */
    .prediction-card {
        background: linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 50%, #2563eb 100%);
        padding: 38px 24px;
        border-radius: 22px;
        color: white;
        text-align: center;
        box-shadow: 0 16px 40px rgba(37, 99, 235, 0.45);
        margin-top: 28px;
        border: 1.5px solid rgba(255, 255, 255, 0.3);
    }

    .prediction-card h1 {
        font-size: 3.8rem !important;
        font-weight: 900 !important;
        color: #ffffff !important;
        text-shadow: 0 4px 18px rgba(0, 0, 0, 0.35);
        margin: 14px 0 !important;
    }

    .metric-pill {
        background: rgba(255, 255, 255, 0.18);
        padding: 10px 18px;
        border-radius: 24px;
        font-size: 0.98rem;
        font-weight: 700;
        color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.28);
        display: inline-flex;
        align-items: center;
        gap: 6px;
    }

    /* Sidebar Styling */
    section[data-testid="stSidebar"] {
        background: #090d16 !important;
        border-right: 1px solid rgba(255, 255, 255, 0.1) !important;
    }

    section[data-testid="stSidebar"] h1,
    section[data-testid="stSidebar"] h2,
    section[data-testid="stSidebar"] h3 {
        color: #ffffff !important;
    }

    section[data-testid="stSidebar"] p,
    section[data-testid="stSidebar"] span,
    section[data-testid="stSidebar"] label {
        color: #cbd5e1 !important;
    }

    div[data-testid="stMetricValue"] {
        color: #38bdf8 !important;
        font-size: 1.6rem !important;
        font-weight: 800 !important;
    }

    div[data-testid="stMetricLabel"] {
        color: #94a3b8 !important;
        font-weight: 700 !important;
        font-size: 0.95rem !important;
    }

    .backend-badge {
        background-color: #10b981;
        color: white;
        padding: 4px 10px;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: 700;
        display: inline-block;
    }

    /* Alert / Callout boxes */
    div[data-testid="stAlert"] {
        background: rgba(15, 23, 42, 0.9) !important;
        border: 1.5px solid rgba(255, 255, 255, 0.18) !important;
        border-radius: 16px !important;
        color: #f1f5f9 !important;
        padding: 18px !important;
    }
    
    div[data-testid="stAlert"] p,
    div[data-testid="stAlert"] li,
    div[data-testid="stAlert"] strong {
        color: #f8fafc !important;
        font-size: 1.02rem !important;
    }
</style>
""", unsafe_allow_html=True)

# ---------------------------------------------------------
# BACKEND AUTOMATIC MODEL & PIPELINE MANAGER
# ---------------------------------------------------------
@st.cache_data
def get_cached_dataset():
    return generate_or_load_dataset("data/output.csv")

def ensure_backend_models():
    base_file = "models/baseline_models.pkl"
    best_file = "models/best_model.pkl"
    prep_file = "models/preprocessing_pipeline.pkl"
    
    # Train automatically if missing
    if not os.path.exists(base_file) or not os.path.exists(prep_file):
        from src.train_models import train_and_evaluate_baselines
        train_and_evaluate_baselines()
        
    if not os.path.exists(best_file):
        from src.model_improvement import run_model_improvement
        run_model_improvement()
        
    baseline_payload = joblib.load(base_file)
    improvement_payload = joblib.load(best_file)
    pipeline_payload = joblib.load(prep_file)
    
    return baseline_payload, improvement_payload, pipeline_payload

# Load dataset and backend models silently
df = get_cached_dataset()
baseline_payload, improvement_payload, pipeline_payload = ensure_backend_models()

preprocessor = pipeline_payload['preprocessor']
cats = pipeline_payload['unique_categories']

# Build available backend models list for selection
available_models = {}

if baseline_payload is not None:
    results = baseline_payload['results']
    models_dict = baseline_payload['models']
    for name, model_obj in models_dict.items():
        label = f"{name} (Baseline)"
        available_models[label] = {
            'model': model_obj,
            'r2': results[name]['R2'],
            'rmse': results[name]['RMSE'],
            'mae': results[name]['MAE']
        }

if improvement_payload is not None:
    imp_model = improvement_payload['best_model']
    imp_metrics = improvement_payload['improved_metrics']
    available_models["Tuned Random Forest (GridSearchCV)"] = {
        'model': imp_model,
        'r2': imp_metrics['R2'],
        'rmse': imp_metrics['RMSE'],
        'mae': imp_metrics['MAE']
    }

# Identify default best model
default_best_key = "Linear Regression (Baseline)"
if default_best_key not in available_models and len(available_models) > 0:
    default_best_key = list(available_models.keys())[0]

# ---------------------------------------------------------
# SIDEBAR: BACKEND STATUS & MODEL CONFIGURATION
# ---------------------------------------------------------
st.sidebar.image("https://img.icons8.com/isometric-line/100/domain.png", width=70)
st.sidebar.title("House Price ML System")
st.sidebar.caption("Kaggle Supervised Machine Learning Model")

st.sidebar.markdown("---")
st.sidebar.markdown("### ⚙️ Backend ML Status")
st.sidebar.markdown("<span class='backend-badge'>ONLINE</span> **Scikit-Learn Pipeline Active**", unsafe_allow_html=True)
st.sidebar.caption(f"Trained Dataset: `{len(df):,}` rows | `data/output.csv`")

st.sidebar.markdown("---")
st.sidebar.markdown("### 🤖 Backend Model Selection")
selected_model_key = st.sidebar.selectbox(
    "Select Model for Inference:",
    options=list(available_models.keys()),
    index=list(available_models.keys()).index(default_best_key) if default_best_key in available_models else 0
)

active_info = available_models[selected_model_key]
active_model = active_info['model']
active_r2 = active_info['r2']
active_rmse = active_info['rmse']
active_mae = active_info['mae']

# Helper function for Indian Rupee (INR) formatting
def format_inr(number):
    if number >= 10000000:
        return f"₹{number / 10000000:.2f} Cr"
    elif number >= 100000:
        return f"₹{number / 100000:.2f} Lakhs"
    else:
        return f"₹{number:,.2f}"

st.sidebar.markdown("#### 📊 Selected Model Metrics")
st.sidebar.metric("R² Score (Accuracy)", f"{active_r2:.4f}")
st.sidebar.metric("RMSE Error", format_inr(active_rmse))
st.sidebar.metric("MAE Error", format_inr(active_mae))

st.sidebar.markdown("---")
st.sidebar.caption("All training, evaluation, cross-validation & feature scaling pipelines run seamlessly in the backend.")

# ---------------------------------------------------------
# MAIN INTERFACE: PREDICTION SYSTEM
# ---------------------------------------------------------
st.markdown("""
<div class="main-header">
    <h1>🏠 House Price Prediction System (INR ₹)</h1>
    <p>
        Provide property specifications below to generate instant market valuations in Indian Rupees (₹) powered by backend Kaggle Machine Learning models.
    </p>
</div>
""", unsafe_allow_html=True)

with st.form(key="prediction_form"):
    st.subheader("🏡 Property Specifications")
    
    col1, col2, col3 = st.columns(3)
    
    with col1:
        st.markdown('<div class="section-title">📐 Dimensions & Structure</div>', unsafe_allow_html=True)
        bedrooms = st.number_input("🛏️ Bedrooms", min_value=1, max_value=10, value=3, step=1)
        bathrooms = st.number_input("🚿 Bathrooms", min_value=1, max_value=8, value=2, step=1)
        parking = st.number_input("🚗 Parking / Garage Spaces", min_value=0, max_value=6, value=2, step=1)
        sqft_living = st.number_input("📐 Living Area (sq. ft)", min_value=300, max_value=10000, value=2000, step=50)
        sqft_lot = st.number_input("📐 Lot Area (sq. ft)", min_value=500, max_value=50000, value=6000, step=100)
        floors = st.selectbox("🏠 Floors / Stories", options=[1, 2, 3, 4, 5], index=1)

    with col2:
        st.markdown('<div class="section-title">📍 Location & Construction Age</div>', unsafe_allow_html=True)
        city_options = cats.get('city', ['Mumbai', 'Bengaluru', 'Delhi NCR', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata'])
        city = st.selectbox("📍 City", options=city_options, index=0)
        
        city_pin_defaults = {
            'Mumbai': 400001,
            'Bengaluru': 560001,
            'Delhi NCR': 110001,
            'Pune': 411001,
            'Hyderabad': 500001,
            'Chennai': 600001,
            'Kolkata': 700001
        }
        all_pincodes = [400001, 560001, 110001, 411001, 500001, 600001, 700001]
        pincode = st.selectbox(
            "📍 PIN Code (City Area)",
            options=all_pincodes,
            format_func=lambda x: f"{x} ({next((k for k, v in city_pin_defaults.items() if v == x), 'City')})",
            index=0
        )
        yr_built = st.slider("🏗️ Year Built", min_value=1950, max_value=2024, value=1995)

    with col3:
        st.markdown('<div class="section-title">🌟 Quality & View Features</div>', unsafe_allow_html=True)
        condition = st.selectbox("🛠️ Property Condition", options=cats.get('condition', ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent']), index=2)
        grade = st.selectbox("🧱 Construction Grade", options=cats.get('grade', ['Standard', 'Medium', 'High', 'Luxury']), index=1)
        waterfront = st.radio("🌊 Waterfront View", options=['No', 'Yes'], horizontal=True)

    submit_button = st.form_submit_button("PREDICT HOUSE PRICE 🚀", use_container_width=True)

# ---------------------------------------------------------
# INFERENCE & VALUATION RESULT
# ---------------------------------------------------------
if submit_button:
    # Feature Engineering (Backend consistent)
    house_age = 2026 - yr_built
    total_rooms = bedrooms + bathrooms
    
    input_df = pd.DataFrame([{
        'bedrooms': int(bedrooms),
        'bathrooms': int(bathrooms),
        'parking': int(parking),
        'sqft_living': int(sqft_living),
        'sqft_lot': int(sqft_lot),
        'floors': int(floors),
        'yr_built': int(yr_built),
        'pincode': int(pincode),
        'house_age': house_age,
        'total_rooms': total_rooms,
        'waterfront': waterfront,
        'condition': condition,
        'grade': grade,
        'city': city
    }])
    
    try:
        # Transform features using pre-fitted Scikit-Learn ColumnTransformer pipeline
        input_prep = preprocessor.transform(input_df)
        predicted_price = float(active_model.predict(input_prep)[0])
        
        val_low = max(0, predicted_price - active_rmse)
        val_high = predicted_price + active_rmse

        formatted_price = format_inr(predicted_price)
        raw_price_str = f"₹{predicted_price:,.0f}"

        st.markdown(f"""
        <div class="prediction-card">
            <h3 style="margin: 0; font-size: 1.4rem; color: #e2e8f0; font-weight: 600;">🏠 Estimated Property Market Valuation</h3>
            <h1 style="font-size: 3.8rem; font-weight: 900; margin: 14px 0; color: #ffffff;">{formatted_price}</h1>
            <p style="font-size: 1.15rem; color: #e2e8f0; margin-bottom: 20px;">Exact Valuation: <b style="color: #ffffff;">{raw_price_str}</b></p>
            <div style="display: flex; justify-content: center; gap: 12px; margin-top: 14px; flex-wrap: wrap;">
                <span class="metric-pill">🛏️ {bedrooms} Beds</span>
                <span class="metric-pill">🚿 {bathrooms} Baths</span>
                <span class="metric-pill">🚗 {parking} Parking</span>
                <span class="metric-pill">🏠 {floors} Floors</span>
                <span class="metric-pill">📐 {sqft_living:,} sqft</span>
                <span class="metric-pill">📍 {city} ({pincode})</span>
                <span class="metric-pill">🏗️ Built {yr_built}</span>
            </div>
        </div>
        """, unsafe_allow_html=True)
        
        st.markdown("<br>", unsafe_allow_html=True)
        
        col_res1, col_res2 = st.columns(2)
        with col_res1:
            st.info(f"""
            **🤖 Active Backend Model Details**:
            - **Algorithm**: `{selected_model_key}`
            - **Model R² Score**: `{active_r2:.4f}`
            - **Root Mean Squared Error (RMSE)**: `{format_inr(active_rmse)}`
            """)
        with col_res2:
            st.success(rf"""
            **📊 Estimated Valuation Range (± RMSE)**:
            - **Lower Bound Estimate**: `{format_inr(val_low)}`
            - **Upper Bound Estimate**: `{format_inr(val_high)}`
            """)

    except Exception as e:
        st.error(f"❌ Prediction Error: {e}")
