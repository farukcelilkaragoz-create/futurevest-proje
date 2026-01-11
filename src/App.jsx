import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import AddIncome from './pages/AddIncome';
import AddExpense from './pages/AddExpense';
import TransactionHistory from './pages/TransactionHistory';
import BudgetAnalysis from './pages/BudgetAnalysis';
import RiskAssessment from './pages/RiskAssessment';
import InvestmentAdvisor from './pages/InvestmentAdvisor';
import MarketWatch from './pages/MarketWatch';
import SavingsGoals from './pages/SavingsGoals';
import Profile from './pages/Profile';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<SignUp />} />

                <Route element={<ProtectedRoute />}>
                    <Route element={<Layout />}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/add-income" element={<AddIncome />} />
                        <Route path="/add-expense" element={<AddExpense />} />
                        <Route path="/history" element={<TransactionHistory />} />
                        <Route path="/budget" element={<BudgetAnalysis />} />
                        <Route path="/risk" element={<RiskAssessment />} />
                        <Route path="/advisor" element={<InvestmentAdvisor />} />
                        <Route path="/market" element={<MarketWatch />} />
                        <Route path="/goals" element={<SavingsGoals />} />
                        <Route path="/profile" element={<Profile />} />
                    </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
