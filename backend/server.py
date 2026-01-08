from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ===== MODELS =====

class Company(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    ticker: str
    revenue: float  # in millions
    profit: float  # in millions
    debt: float  # in millions
    equity: float  # in millions
    cash_flow: float  # in millions
    growth_rate: float  # percentage
    sector: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CompanyCreate(BaseModel):
    name: str
    ticker: str
    revenue: float
    profit: float
    debt: float
    equity: float
    cash_flow: float
    growth_rate: float
    sector: str

class RiskMetrics(BaseModel):
    debt_to_equity: float
    profit_margin: float
    roe: float  # Return on Equity
    current_ratio: float
    debt_to_revenue: float

class RiskFlag(BaseModel):
    severity: str  # 'critical', 'warning', 'info'
    message: str

class RiskAssessment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_id: str
    risk_score: float  # 0-100, higher is better (lower risk)
    risk_category: str  # 'Low', 'Medium', 'High'
    health_score: float  # 0-100
    metrics: RiskMetrics
    insights: List[str]
    flags: List[RiskFlag]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DashboardOverview(BaseModel):
    total_companies: int
    risk_distribution: Dict[str, int]
    average_health_score: float
    total_portfolio_value: float
    high_risk_companies: List[Dict[str, Any]]
    recent_companies: List[Dict[str, Any]]

# ===== RISK ENGINE =====

def calculate_risk_metrics(company: Company) -> RiskMetrics:
    """Calculate financial ratios for risk assessment"""
    debt_to_equity = company.debt / company.equity if company.equity > 0 else 999
    profit_margin = (company.profit / company.revenue * 100) if company.revenue > 0 else 0
    roe = (company.profit / company.equity * 100) if company.equity > 0 else 0
    # Simplified current ratio (cash flow as proxy for current assets)
    current_ratio = company.cash_flow / (company.debt * 0.3) if company.debt > 0 else 5
    debt_to_revenue = (company.debt / company.revenue) if company.revenue > 0 else 999
    
    return RiskMetrics(
        debt_to_equity=round(debt_to_equity, 2),
        profit_margin=round(profit_margin, 2),
        roe=round(roe, 2),
        current_ratio=round(current_ratio, 2),
        debt_to_revenue=round(debt_to_revenue, 2)
    )

def calculate_risk_score(company: Company, metrics: RiskMetrics) -> float:
    """Calculate weighted risk score (0-100, higher is better)"""
    score = 100.0
    
    # Debt to Equity (weight: 25%)
    if metrics.debt_to_equity > 2:
        score -= 25
    elif metrics.debt_to_equity > 1:
        score -= 15
    elif metrics.debt_to_equity > 0.5:
        score -= 5
    
    # Profit Margin (weight: 25%)
    if metrics.profit_margin < 0:
        score -= 25
    elif metrics.profit_margin < 5:
        score -= 15
    elif metrics.profit_margin < 10:
        score -= 10
    elif metrics.profit_margin < 15:
        score -= 5
    
    # ROE (weight: 20%)
    if metrics.roe < 0:
        score -= 20
    elif metrics.roe < 10:
        score -= 15
    elif metrics.roe < 15:
        score -= 10
    elif metrics.roe < 20:
        score -= 5
    
    # Current Ratio (weight: 15%)
    if metrics.current_ratio < 1:
        score -= 15
    elif metrics.current_ratio < 1.5:
        score -= 10
    elif metrics.current_ratio < 2:
        score -= 5
    
    # Growth Rate (weight: 15%)
    if company.growth_rate < 0:
        score -= 15
    elif company.growth_rate < 3:
        score -= 10
    elif company.growth_rate < 5:
        score -= 5
    
    return max(0, min(100, round(score, 2)))

def get_risk_category(risk_score: float) -> str:
    """Classify risk based on score"""
    if risk_score >= 71:
        return "Low"
    elif risk_score >= 41:
        return "Medium"
    else:
        return "High"

def generate_insights(company: Company, metrics: RiskMetrics, risk_score: float) -> List[str]:
    """Generate human-readable insights"""
    insights = []
    
    if risk_score >= 71:
        insights.append(f"{company.name} demonstrates strong financial health with minimal risk exposure.")
    elif risk_score >= 41:
        insights.append(f"{company.name} shows moderate risk levels requiring careful monitoring.")
    else:
        insights.append(f"{company.name} exhibits high risk characteristics demanding immediate attention.")
    
    if metrics.profit_margin > 15:
        insights.append(f"Excellent profit margin of {metrics.profit_margin}% indicates strong operational efficiency.")
    elif metrics.profit_margin < 5:
        insights.append(f"Low profit margin of {metrics.profit_margin}% suggests pricing pressure or high operational costs.")
    
    if metrics.debt_to_equity < 0.5:
        insights.append("Conservative debt levels provide financial flexibility.")
    elif metrics.debt_to_equity > 2:
        insights.append("High leverage increases financial risk and interest burden.")
    
    if company.growth_rate > 10:
        insights.append(f"Strong growth rate of {company.growth_rate}% demonstrates market competitiveness.")
    elif company.growth_rate < 0:
        insights.append(f"Negative growth of {company.growth_rate}% raises concerns about market position.")
    
    return insights

def generate_flags(company: Company, metrics: RiskMetrics) -> List[RiskFlag]:
    """Generate risk flags"""
    flags = []
    
    if metrics.profit_margin < 0:
        flags.append(RiskFlag(severity="critical", message="Company is operating at a loss"))
    
    if metrics.debt_to_equity > 3:
        flags.append(RiskFlag(severity="critical", message="Extremely high debt levels"))
    elif metrics.debt_to_equity > 2:
        flags.append(RiskFlag(severity="warning", message="High debt-to-equity ratio"))
    
    if company.growth_rate < -5:
        flags.append(RiskFlag(severity="critical", message="Significant revenue decline"))
    elif company.growth_rate < 0:
        flags.append(RiskFlag(severity="warning", message="Negative growth trend"))
    
    if metrics.current_ratio < 1:
        flags.append(RiskFlag(severity="warning", message="Potential liquidity concerns"))
    
    if metrics.roe < 5:
        flags.append(RiskFlag(severity="warning", message="Low return on equity"))
    
    if not flags:
        flags.append(RiskFlag(severity="info", message="No significant risk flags detected"))
    
    return flags

def analyze_company(company: Company) -> RiskAssessment:
    """Perform complete risk analysis"""
    metrics = calculate_risk_metrics(company)
    risk_score = calculate_risk_score(company, metrics)
    risk_category = get_risk_category(risk_score)
    insights = generate_insights(company, metrics, risk_score)
    flags = generate_flags(company, metrics)
    
    health_score = risk_score  # For simplicity, health score = risk score
    
    return RiskAssessment(
        company_id=company.id,
        risk_score=risk_score,
        risk_category=risk_category,
        health_score=health_score,
        metrics=metrics,
        insights=insights,
        flags=flags
    )

# ===== API ROUTES =====

@api_router.get("/")
async def root():
    return {"message": "Smart Financial Risk Assessment API", "version": "1.0"}

@api_router.post("/companies", response_model=Company)
async def create_company(input: CompanyCreate):
    """Add a new company to the portfolio"""
    company = Company(**input.model_dump())
    
    # Convert to dict for MongoDB
    doc = company.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    await db.companies.insert_one(doc)
    
    # Automatically perform risk analysis
    risk_assessment = analyze_company(company)
    risk_doc = risk_assessment.model_dump()
    risk_doc['timestamp'] = risk_doc['timestamp'].isoformat()
    await db.risk_assessments.insert_one(risk_doc)
    
    return company

@api_router.get("/companies", response_model=List[Company])
async def get_companies():
    """Get all companies"""
    companies = await db.companies.find({}, {"_id": 0}).to_list(1000)
    
    for company in companies:
        if isinstance(company['timestamp'], str):
            company['timestamp'] = datetime.fromisoformat(company['timestamp'])
    
    return companies

@api_router.get("/companies/{company_id}", response_model=Company)
async def get_company(company_id: str):
    """Get company by ID"""
    company = await db.companies.find_one({"id": company_id}, {"_id": 0})
    
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    if isinstance(company['timestamp'], str):
        company['timestamp'] = datetime.fromisoformat(company['timestamp'])
    
    return company

@api_router.delete("/companies/{company_id}")
async def delete_company(company_id: str):
    """Delete a company"""
    result = await db.companies.delete_one({"id": company_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Company not found")
    
    # Also delete risk assessments
    await db.risk_assessments.delete_many({"company_id": company_id})
    
    return {"message": "Company deleted successfully"}

@api_router.post("/risk-analysis/{company_id}", response_model=RiskAssessment)
async def analyze_company_risk(company_id: str):
    """Perform risk analysis on a company"""
    company_doc = await db.companies.find_one({"id": company_id}, {"_id": 0})
    
    if not company_doc:
        raise HTTPException(status_code=404, detail="Company not found")
    
    if isinstance(company_doc['timestamp'], str):
        company_doc['timestamp'] = datetime.fromisoformat(company_doc['timestamp'])
    
    company = Company(**company_doc)
    risk_assessment = analyze_company(company)
    
    # Save to database
    risk_doc = risk_assessment.model_dump()
    risk_doc['timestamp'] = risk_doc['timestamp'].isoformat()
    
    # Update existing or insert new
    await db.risk_assessments.replace_one(
        {"company_id": company_id},
        risk_doc,
        upsert=True
    )
    
    return risk_assessment

@api_router.get("/risk-analysis/{company_id}", response_model=RiskAssessment)
async def get_risk_analysis(company_id: str):
    """Get risk analysis for a company"""
    risk_doc = await db.risk_assessments.find_one({"company_id": company_id}, {"_id": 0})
    
    if not risk_doc:
        raise HTTPException(status_code=404, detail="Risk analysis not found")
    
    if isinstance(risk_doc['timestamp'], str):
        risk_doc['timestamp'] = datetime.fromisoformat(risk_doc['timestamp'])
    
    return risk_doc

@api_router.get("/dashboard/overview", response_model=DashboardOverview)
async def get_dashboard_overview():
    """Get portfolio overview statistics"""
    companies = await db.companies.find({}, {"_id": 0}).to_list(1000)
    risk_assessments = await db.risk_assessments.find({}, {"_id": 0}).to_list(1000)
    
    if not companies:
        return DashboardOverview(
            total_companies=0,
            risk_distribution={"Low": 0, "Medium": 0, "High": 0},
            average_health_score=0,
            total_portfolio_value=0,
            high_risk_companies=[],
            recent_companies=[]
        )
    
    # Create risk assessment map
    risk_map = {r['company_id']: r for r in risk_assessments}
    
    # Calculate statistics
    total_companies = len(companies)
    risk_distribution = {"Low": 0, "Medium": 0, "High": 0}
    health_scores = []
    total_value = sum(c['revenue'] for c in companies)
    
    high_risk_list = []
    
    for company in companies:
        risk = risk_map.get(company['id'])
        if risk:
            risk_distribution[risk['risk_category']] += 1
            health_scores.append(risk['health_score'])
            
            if risk['risk_category'] == "High":
                high_risk_list.append({
                    "id": company['id'],
                    "name": company['name'],
                    "ticker": company['ticker'],
                    "risk_score": risk['risk_score'],
                    "sector": company['sector']
                })
    
    avg_health = sum(health_scores) / len(health_scores) if health_scores else 0
    
    # Get 5 most recent companies
    sorted_companies = sorted(companies, key=lambda x: x['timestamp'], reverse=True)
    recent_companies = []
    for c in sorted_companies[:5]:
        risk = risk_map.get(c['id'])
        recent_companies.append({
            "id": c['id'],
            "name": c['name'],
            "ticker": c['ticker'],
            "risk_category": risk['risk_category'] if risk else "Unknown",
            "risk_score": risk['risk_score'] if risk else 0,
            "sector": c['sector']
        })
    
    return DashboardOverview(
        total_companies=total_companies,
        risk_distribution=risk_distribution,
        average_health_score=round(avg_health, 2),
        total_portfolio_value=round(total_value, 2),
        high_risk_companies=high_risk_list[:5],
        recent_companies=recent_companies
    )

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()