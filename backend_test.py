import requests
import sys
import json
from datetime import datetime

class FinancialRiskAPITester:
    def __init__(self, base_url="https://risk-analyzer-23.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.created_companies = []

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}" if endpoint else self.base_url
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if method == 'GET' and 'companies' in endpoint:
                        print(f"   Response: Found {len(response_data) if isinstance(response_data, list) else 1} companies")
                    elif 'dashboard' in endpoint:
                        print(f"   Dashboard data: {json.dumps(response_data, indent=2)}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_create_low_risk_company(self):
        """Create a low-risk company"""
        company_data = {
            "name": "Safe Corp",
            "ticker": "SAFE",
            "revenue": 1000,
            "profit": 200,
            "debt": 300,
            "equity": 1000,
            "cash_flow": 250,
            "growth_rate": 10,
            "sector": "Technology"
        }
        
        success, response = self.run_test(
            "Create Low Risk Company",
            "POST",
            "companies",
            200,
            data=company_data
        )
        
        if success and 'id' in response:
            self.created_companies.append(response['id'])
            print(f"   Created company ID: {response['id']}")
            return response['id']
        return None

    def test_create_high_risk_company(self):
        """Create a high-risk company"""
        company_data = {
            "name": "Risky Inc",
            "ticker": "RISK",
            "revenue": 500,
            "profit": -50,
            "debt": 2000,
            "equity": 200,
            "cash_flow": 50,
            "growth_rate": -8,
            "sector": "Retail"
        }
        
        success, response = self.run_test(
            "Create High Risk Company",
            "POST",
            "companies",
            200,
            data=company_data
        )
        
        if success and 'id' in response:
            self.created_companies.append(response['id'])
            print(f"   Created company ID: {response['id']}")
            return response['id']
        return None

    def test_create_medium_risk_company(self):
        """Create a medium-risk company"""
        company_data = {
            "name": "Moderate Corp",
            "ticker": "MOD",
            "revenue": 800,
            "profit": 60,
            "debt": 600,
            "equity": 500,
            "cash_flow": 100,
            "growth_rate": 3,
            "sector": "Manufacturing"
        }
        
        success, response = self.run_test(
            "Create Medium Risk Company",
            "POST",
            "companies",
            200,
            data=company_data
        )
        
        if success and 'id' in response:
            self.created_companies.append(response['id'])
            print(f"   Created company ID: {response['id']}")
            return response['id']
        return None

    def test_get_all_companies(self):
        """Get all companies"""
        return self.run_test("Get All Companies", "GET", "companies", 200)

    def test_get_company_by_id(self, company_id):
        """Get company by ID"""
        if not company_id:
            print("❌ Skipping - No company ID provided")
            return False, {}
        
        return self.run_test(
            f"Get Company {company_id}",
            "GET",
            f"companies/{company_id}",
            200
        )

    def test_get_risk_analysis(self, company_id):
        """Get risk analysis for company"""
        if not company_id:
            print("❌ Skipping - No company ID provided")
            return False, {}
        
        success, response = self.run_test(
            f"Get Risk Analysis {company_id}",
            "GET",
            f"risk-analysis/{company_id}",
            200
        )
        
        if success and response:
            print(f"   Risk Score: {response.get('risk_score')}")
            print(f"   Risk Category: {response.get('risk_category')}")
            print(f"   Health Score: {response.get('health_score')}")
            
            # Validate risk score calculation
            metrics = response.get('metrics', {})
            print(f"   Metrics: D/E={metrics.get('debt_to_equity')}, PM={metrics.get('profit_margin')}%, ROE={metrics.get('roe')}%")
            
        return success, response

    def test_dashboard_overview(self):
        """Test dashboard overview"""
        success, response = self.run_test(
            "Dashboard Overview",
            "GET",
            "dashboard/overview",
            200
        )
        
        if success and response:
            print(f"   Total Companies: {response.get('total_companies')}")
            print(f"   Risk Distribution: {response.get('risk_distribution')}")
            print(f"   Average Health Score: {response.get('average_health_score')}")
            print(f"   Portfolio Value: ${response.get('total_portfolio_value')}M")
            print(f"   High Risk Companies: {len(response.get('high_risk_companies', []))}")
            
        return success, response

    def test_delete_company(self, company_id):
        """Delete a company"""
        if not company_id:
            print("❌ Skipping - No company ID provided")
            return False, {}
        
        return self.run_test(
            f"Delete Company {company_id}",
            "DELETE",
            f"companies/{company_id}",
            200
        )

    def validate_risk_calculations(self, company_data, risk_analysis):
        """Validate risk score calculations"""
        print(f"\n🧮 Validating Risk Calculations for {company_data.get('name', 'Unknown')}...")
        
        if not risk_analysis:
            print("❌ No risk analysis data to validate")
            return False
        
        metrics = risk_analysis.get('metrics', {})
        risk_score = risk_analysis.get('risk_score', 0)
        risk_category = risk_analysis.get('risk_category', '')
        
        # Manual calculation validation
        expected_debt_to_equity = company_data['debt'] / company_data['equity'] if company_data['equity'] > 0 else 999
        expected_profit_margin = (company_data['profit'] / company_data['revenue'] * 100) if company_data['revenue'] > 0 else 0
        expected_roe = (company_data['profit'] / company_data['equity'] * 100) if company_data['equity'] > 0 else 0
        
        print(f"   Expected D/E: {expected_debt_to_equity:.2f}, Got: {metrics.get('debt_to_equity')}")
        print(f"   Expected PM: {expected_profit_margin:.2f}%, Got: {metrics.get('profit_margin')}%")
        print(f"   Expected ROE: {expected_roe:.2f}%, Got: {metrics.get('roe')}%")
        
        # Validate risk category
        if risk_score >= 71:
            expected_category = "Low"
        elif risk_score >= 41:
            expected_category = "Medium"
        else:
            expected_category = "High"
        
        category_correct = risk_category == expected_category
        print(f"   Risk Score: {risk_score}, Category: {risk_category} (Expected: {expected_category}) {'✅' if category_correct else '❌'}")
        
        return category_correct

def main():
    print("🚀 Starting Financial Risk Assessment API Tests")
    print("=" * 60)
    
    tester = FinancialRiskAPITester()
    
    # Test API root
    tester.test_api_root()
    
    # Create test companies
    print(f"\n📊 Creating Test Companies...")
    low_risk_id = tester.test_create_low_risk_company()
    high_risk_id = tester.test_create_high_risk_company()
    medium_risk_id = tester.test_create_medium_risk_company()
    
    # Test getting companies
    print(f"\n📋 Testing Company Retrieval...")
    tester.test_get_all_companies()
    
    # Test individual company retrieval
    for company_id in [low_risk_id, high_risk_id, medium_risk_id]:
        if company_id:
            tester.test_get_company_by_id(company_id)
    
    # Test risk analysis
    print(f"\n⚠️ Testing Risk Analysis...")
    test_cases = [
        (low_risk_id, {"name": "Safe Corp", "debt": 300, "equity": 1000, "profit": 200, "revenue": 1000}),
        (high_risk_id, {"name": "Risky Inc", "debt": 2000, "equity": 200, "profit": -50, "revenue": 500}),
        (medium_risk_id, {"name": "Moderate Corp", "debt": 600, "equity": 500, "profit": 60, "revenue": 800})
    ]
    
    for company_id, company_data in test_cases:
        if company_id:
            success, risk_data = tester.test_get_risk_analysis(company_id)
            if success:
                tester.validate_risk_calculations(company_data, risk_data)
    
    # Test dashboard
    print(f"\n📈 Testing Dashboard...")
    tester.test_dashboard_overview()
    
    # Test deletion (clean up one company)
    print(f"\n🗑️ Testing Company Deletion...")
    if medium_risk_id:
        tester.test_delete_company(medium_risk_id)
        # Verify deletion worked
        success, _ = tester.test_get_company_by_id(medium_risk_id)
        if not success:
            print("✅ Company deletion verified")
        else:
            print("❌ Company deletion failed - company still exists")
    
    # Final results
    print(f"\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All backend API tests passed!")
        return 0
    else:
        print(f"❌ {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())