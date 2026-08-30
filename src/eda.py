import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go

def get_key_insights(df):
    """
    Computes empirical insights from actual dataset statistics.
    No hardcoded values.
    """
    avg_price = df['price'].mean()
    median_price = df['price'].median()
    max_price = df['price'].max()
    min_price = df['price'].min()
    
    num_cols = df.select_dtypes(include=[np.number]).columns
    corr = df[num_cols].corr()['price'].drop('price').abs().sort_values(ascending=False)
    top_corr_feature = corr.index[0]
    top_corr_val = corr.iloc[0]
    
    city_avg = df.groupby('city')['price'].mean().sort_values(ascending=False)
    highest_city = city_avg.index[0]
    highest_city_price = city_avg.iloc[0]
    
    waterfront_avg = df.groupby('waterfront')['price'].mean()
    wf_premium = ((waterfront_avg.get('Yes', 0) - waterfront_avg.get('No', 0)) / waterfront_avg.get('No', 1)) * 100
    
    insights = [
        f"**Average Selling Price**: ${avg_price:,.2f} (Median: ${median_price:,.2f}, Range: ${min_price:,.2f} - ${max_price:,.2f}).",
        f"**Strongest Price Predictor**: `{top_corr_feature}` has the highest linear correlation with price ($r = {top_corr_val:.3f}$).",
        f"**Most Expensive Location**: Properties in `{highest_city}` command the highest average price at ${highest_city_price:,.2f}.",
        f"**Waterfront Premium**: Homes with waterfront access command an average price premium of {wf_premium:+.1f}% compared to non-waterfront homes.",
        f"**Space vs Price**: Average living area is {df['sqft_living'].mean():.0f} sqft, strongly driving valuation increases across all cities."
    ]
    return insights

def plot_price_distribution(df):
    fig = px.histogram(
        df, x='price', nbins=50, marginal='box',
        title="House Price Distribution",
        labels={'price': 'House Price ($)'},
        color_discrete_sequence=['#4f46e5']
    )
    fig.update_layout(template="plotly_dark", height=420, margin=dict(l=20, r=20, t=50, b=20))
    return fig

def plot_scatter_living_vs_price(df):
    fig = px.scatter(
        df, x='sqft_living', y='price', color='city', hover_data=['bedrooms', 'bathrooms', 'yr_built'],
        trendline="ols", title="Living Area (sqft) vs House Price",
        labels={'sqft_living': 'Living Area (sqft)', 'price': 'Price ($)', 'city': 'City'}
    )
    fig.update_layout(template="plotly_dark", height=450, margin=dict(l=20, r=20, t=50, b=20))
    return fig

def plot_bedrooms_vs_price(df):
    fig = px.box(
        df, x='bedrooms', y='price', color='bedrooms',
        title="Bedrooms vs House Price",
        labels={'bedrooms': 'Number of Bedrooms', 'price': 'Price ($)'}
    )
    fig.update_layout(template="plotly_dark", height=420, margin=dict(l=20, r=20, t=50, b=20), showlegend=False)
    return fig

def plot_bathrooms_vs_price(df):
    fig = px.box(
        df, x='bathrooms', y='price', color='bathrooms',
        title="Bathrooms vs House Price",
        labels={'bathrooms': 'Number of Bathrooms', 'price': 'Price ($)'}
    )
    fig.update_layout(template="plotly_dark", height=420, margin=dict(l=20, r=20, t=50, b=20), showlegend=False)
    return fig

def plot_correlation_heatmap(df):
    num_df = df.select_dtypes(include=[np.number])
    corr = num_df.corr().round(2)
    fig = px.imshow(
        corr, text_auto=True, color_continuous_scale='Viridis',
        title="Numerical Features Correlation Heatmap",
        aspect="auto"
    )
    fig.update_layout(template="plotly_dark", height=480, margin=dict(l=20, r=20, t=50, b=20))
    return fig

def plot_outliers(df):
    fig = go.Figure()
    features = ['sqft_living', 'sqft_lot', 'house_age'] if 'house_age' in df.columns else ['sqft_living', 'sqft_lot']
    for feat in features:
        fig.add_trace(go.Box(y=df[feat], name=feat))
    fig.update_layout(
        title="Boxplot for Outlier Detection (Property Features)",
        template="plotly_dark", height=420, margin=dict(l=20, r=20, t=50, b=20)
    )
    return fig

def plot_categorical_vs_price(df, col='city'):
    avg_df = df.groupby(col)['price'].mean().reset_index().sort_values(by='price', ascending=False)
    fig = px.bar(
        avg_df, x=col, y='price', color='price',
        color_continuous_scale='Tealgrn', title=f"Average House Price by {col.capitalize()}",
        labels={col: col.capitalize(), 'price': 'Average Price ($)'}
    )
    fig.update_layout(template="plotly_dark", height=420, margin=dict(l=20, r=20, t=50, b=20))
    return fig
