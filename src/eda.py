"""
Exploratory Data Analysis (EDA) Module for House Price Prediction System
Generates statistical summaries, correlation heatmaps, distribution plots,
and price breakdown visualizations.
"""

import os
import sys
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go

# Ensure root workspace path is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.dataset_loader import generate_or_load_dataset

def get_eda_summary(df=None):
    """
    Computes key statistical metrics and distributions for housing dataset.
    """
    if df is None:
        df = generate_or_load_dataset()
        
    stats = {
        'total_properties': len(df),
        'avg_price': df['price'].mean(),
        'median_price': df['price'].median(),
        'min_price': df['price'].min(),
        'max_price': df['price'].max(),
        'avg_sqft': df['sqft_living'].mean(),
        'cities': df['city'].value_counts().to_dict()
    }
    return stats

def plot_price_distribution(df):
    """Histogram of House Prices."""
    fig = px.histogram(
        df, x='price', nbins=40,
        title="Distribution of House Prices (₹)",
        color_discrete_sequence=['#38bdf8'],
        template="plotly_dark"
    )
    fig.update_layout(xaxis_title="Price (₹)", yaxis_title="Number of Properties")
    return fig

def plot_city_price_comparison(df):
    """Boxplot of House Prices across Major Cities."""
    fig = px.box(
        df, x='city', y='price', color='city',
        title="House Price Valuations Across Major Indian Cities",
        template="plotly_dark"
    )
    fig.update_layout(xaxis_title="City", yaxis_title="Price (₹)", showlegend=False)
    return fig

def plot_sqft_vs_price(df):
    """Scatter plot: Living Area vs Price with Trendline."""
    fig = px.scatter(
        df, x='sqft_living', y='price', color='grade',
        title="Living Area (sq. ft) vs Price (₹) by Construction Grade",
        template="plotly_dark",
        hover_data=['city', 'bedrooms', 'bathrooms']
    )
    fig.update_layout(xaxis_title="Living Area (sq. ft)", yaxis_title="Price (₹)")
    return fig

def plot_correlation_heatmap(df):
    """Correlation Heatmap for Numerical Features."""
    num_df = df.select_dtypes(include=[np.number])
    corr = num_df.corr().round(2)
    
    fig = px.imshow(
        corr, text_auto=True, aspect="auto",
        title="Correlation Heatmap (Numerical Housing Features)",
        color_continuous_scale="Viridis",
        template="plotly_dark"
    )
    return fig
