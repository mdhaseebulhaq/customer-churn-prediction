from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pandas as pd
import joblib
import os
from fastapi.middleware.cors import CORSMiddleware



app = FastAPI(
    title="Customer Churn Prediction API",
    description="API for predicting customer churn probability",
    version="1.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Get the current folder path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Load model and reference files
model = joblib.load(
    os.path.join(BASE_DIR, "customer_churn_pipeline.pkl")
)

feature_columns = joblib.load(
    os.path.join(BASE_DIR, "feature_columns.pkl")
)


class CustomerData(BaseModel):
    gender: str
    SeniorCitizen: int
    Partner: str
    Dependents: str
    tenure: int
    PhoneService: str
    MultipleLines: str
    InternetService: str
    OnlineSecurity: str
    OnlineBackup: str
    DeviceProtection: str
    TechSupport: str
    StreamingTV: str
    StreamingMovies: str
    Contract: str
    PaperlessBilling: str
    PaymentMethod: str
    MonthlyCharges: float
    TotalCharges: float


@app.get("/")
def home():
    return {
        "message": "Customer Churn Prediction API is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.post("/predict")
def predict(data: CustomerData):

    try:
        # Convert input to DataFrame
        input_data = pd.DataFrame([data.model_dump()])

        # Create engineered features
        input_data["AvgMonthlySpend"] = (
            input_data["TotalCharges"] / input_data["tenure"]
        )

        if input_data["tenure"].iloc[0] == 0:
            input_data["AvgMonthlySpend"] = input_data["MonthlyCharges"]

        service_features = [
            "OnlineSecurity",
            "OnlineBackup",
            "DeviceProtection",
            "TechSupport",
            "StreamingTV",
            "StreamingMovies"
        ]

        input_data["HasMultipleServices"] = (
            input_data[service_features]
            .apply(lambda row: sum(row == "Yes"), axis=1)
        )

        # Ensure correct column order
        input_data = input_data[feature_columns]

        # Make prediction
        prediction = int(model.predict(input_data)[0])
        probability = float(
            model.predict_proba(input_data)[0][1]
        )

        result = "Likely to Churn" if prediction == 1 else "Not Likely to Churn"

        # Risk level
        if probability >= 0.70:
            risk_level = "High"
        elif probability >= 0.40:
            risk_level = "Medium"
        else:
            risk_level = "Low"

        return {
            "prediction": result,
            "churn_probability": round(probability * 100, 2),
            "risk_level": risk_level
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )