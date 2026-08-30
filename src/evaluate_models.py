import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go

def get_metrics_df(results_dict):
    """
    Formats model results dictionary into a Pandas DataFrame.
    Columns: Model | MAE | MSE | RMSE | R2
    """
    rows = []
    for model_name, metrics in results_dict.items():
        rows.append({
            'Model': model_name,
            'MAE (₹)': f"₹{metrics['MAE']:,.2f}",
            'MSE': f"{metrics['MSE']:,.2e}",
            'RMSE (₹)': f"₹{metrics['RMSE']:,.2f}",
            'R² Score': f"{metrics['R2']:.4f}",
            'raw_rmse': metrics['RMSE'],
            'raw_r2': metrics['R2'],
            'raw_mae': metrics['MAE']
        })
    df_res = pd.DataFrame(rows)
    return df_res

def plot_model_comparison_chart(results_dict):
    models = list(results_dict.keys())
    r2_scores = [results_dict[m]['R2'] for m in models]
    rmse_scores = [results_dict[m]['RMSE'] for m in models]
    
    fig = go.Figure()
    fig.add_trace(go.Bar(
        x=models, y=r2_scores, name='R² Score (Higher is better)',
        marker_color='#10b981', yaxis='y'
    ))
    fig.add_trace(go.Bar(
        x=models, y=rmse_scores, name='RMSE (₹) (Lower is better)',
        marker_color='#ef4444', yaxis='y2'
    ))
    
    fig.update_layout(
        title="Baseline Models Performance Comparison (R² & RMSE)",
        template="plotly_dark",
        height=450,
        margin=dict(l=20, r=20, t=50, b=20),
        yaxis=dict(title="R² Score", range=[0, 1.0]),
        yaxis2=dict(title="RMSE (₹)", overlaying='y', side='right'),
        barmode='group',
        legend=dict(x=0.01, y=0.99)
    )
    return fig

def plot_actual_vs_predicted(y_true, y_pred, model_name="Best Model"):
    df_plot = pd.DataFrame({'Actual Price (₹)': y_true, 'Predicted Price (₹)': y_pred})
    
    min_val = min(df_plot['Actual Price (₹)'].min(), df_plot['Predicted Price (₹)'].min())
    max_val = max(df_plot['Actual Price (₹)'].max(), df_plot['Predicted Price (₹)'].max())
    
    fig = px.scatter(
        df_plot, x='Actual Price (₹)', y='Predicted Price (₹)',
        opacity=0.7, color_discrete_sequence=['#3b82f6'],
        title=f"Actual vs Predicted House Price ({model_name})"
    )
    
    # 45-degree Perfect Prediction Line
    fig.add_trace(go.Scatter(
        x=[min_val, max_val], y=[min_val, max_val],
        mode='lines', name='Ideal Fit (y = x)',
        line=dict(color='#f59e0b', dash='dash', width=2)
    ))
    
    fig.update_layout(template="plotly_dark", height=450, margin=dict(l=20, r=20, t=50, b=20))
    return fig

def plot_residuals(y_true, y_pred, model_name="Best Model"):
    residuals = y_true - y_pred
    fig = px.histogram(
        residuals, nbins=40, marginal="box",
        title=f"Residual / Error Distribution ({model_name})",
        labels={'value': 'Residual Error (₹)'},
        color_discrete_sequence=['#ec4899']
    )
    fig.update_layout(template="plotly_dark", height=420, margin=dict(l=20, r=20, t=50, b=20))
    return fig

def plot_improvement_comparison(baseline_metrics, improved_metrics):
    categories = ['R² Score', 'RMSE (₹)', 'MAE (₹)']
    base_vals = [baseline_metrics['R2'], baseline_metrics['RMSE'], baseline_metrics['MAE']]
    imp_vals = [improved_metrics['R2'], improved_metrics['RMSE'], improved_metrics['MAE']]
    
    fig = go.Figure()
    fig.add_trace(go.Bar(x=categories, y=base_vals, name='Before Tuning (Baseline RF)', marker_color='#64748b'))
    fig.add_trace(go.Bar(x=categories, y=imp_vals, name='After Tuning (GridSearchCV RF)', marker_color='#8b5cf6'))
    
    fig.update_layout(
        title="Baseline RF vs Improved RF Hyperparameter Tuning Metrics",
        template="plotly_dark", barmode='group', height=450, margin=dict(l=20, r=20, t=50, b=20)
    )
    return fig
