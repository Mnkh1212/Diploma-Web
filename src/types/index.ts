export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface Account {
  id: number;
  user_id: number;
  name: string;
  type: "bank" | "cash" | "credit_card" | "investment";
  balance: number;
  icon: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
  type: "income" | "expense";
}

export interface Transaction {
  id: number;
  user_id: number;
  account_id: number;
  category_id: number;
  amount: number;
  type: "income" | "expense";
  description: string;
  date: string;
  account: Account;
  category: Category;
  created_at: string;
}

export interface Budget {
  id: number;
  user_id: number;
  category_id: number;
  amount: number;
  spent: number;
  month: number;
  year: number;
  category: Category;
}

export interface AIChat {
  id: number;
  user_id: number;
  title: string;
  messages: AIMessage[];
  created_at: string;
  updated_at: string;
}

export interface AIMessage {
  id: number;
  chat_id: number;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface DashboardResponse {
  balance: number;
  total_income: number;
  total_expenses: number;
  savings_percent: number;
  savings_amount: number;
  accounts: Account[];
  recent_transactions: Transaction[];
}

export interface CategoryExpense {
  category_id: number;
  category_name: string;
  color: string;
  icon: string;
  amount: number;
  percentage: number;
}

export interface ExpensesSummary {
  total: number;
  categories: CategoryExpense[];
}

export interface ParsedTransaction {
  date: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  balance: number;
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface AIAnalysisResponse {
  id: number;
  filename: string;
  bank_name: string;
  opening_balance: number;
  closing_balance: number;
  total_income: number;
  total_expenses: number;
  net_cashflow: number;
  transaction_count: number;
  period_start: string;
  period_end: string;
  transactions: ParsedTransaction[];
  categories: CategoryBreakdown[];
  recommendations: string[];
  ai_summary: string;
  created_at: string;
}
