import axios from "axios";
import type {
  AIAnalysisResponse,
  AIChat,
  Account,
  AuthResponse,
  Budget,
  Category,
  DashboardResponse,
  ExpensesSummary,
  Transaction,
  User,
} from "../types";
import { ApiBaseUrl } from "../config/network";

export const api = axios.create({
  baseURL: ApiBaseUrl,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (data: { email: string; password: string }) =>
  api.post<AuthResponse>("/auth/login", data);
export const register = (data: { name: string; email: string; password: string }) =>
  api.post<AuthResponse>("/auth/register", data);
export const getProfile = () => api.get<User>("/profile");
export const updateProfile = (data: Partial<User>) => api.put<User>("/profile", data);

// Dashboard
export const getDashboard = () => api.get<DashboardResponse>("/dashboard");
export const getExpensesSummary = (period: string) =>
  api.get<ExpensesSummary>(`/expenses/summary?period=${period}`);

// Transactions
export const getTransactions = (params: Record<string, string | number>) =>
  api.get<{ data: Transaction[]; total: number; page: number; limit: number }>(
    "/transactions",
    { params }
  );
export const createTransaction = (data: {
  account_id: number;
  category_id: number;
  amount: number;
  type: "income" | "expense";
  description: string;
  date: string;
}) => api.post<Transaction>("/transactions", data);
export const deleteTransaction = (id: number) =>
  api.delete<{ message: string }>(`/transactions/${id}`);

// Accounts / Categories
export const getAccounts = () => api.get<Account[]>("/accounts");
export const getCategories = (type?: string) =>
  api.get<Category[]>(`/categories${type ? `?type=${type}` : ""}`);

// Budgets
export const getBudgets = () =>
  api.get<{ budgets: Budget[]; total_budget: number; total_spent: number }>(
    "/budgets"
  );

// AI Chat
export const createAIChat = () => api.post<AIChat>("/ai/chats");
export const getAIChats = () => api.get<AIChat[]>("/ai/chats");
export const getAIChat = (id: number) => api.get<AIChat>(`/ai/chats/${id}`);
export const sendAIMessage = (data: { message: string; chat_id?: number }) =>
  api.post<{ chat_id: number; message: { id: number; chat_id: number; role: "assistant"; content: string; created_at: string } }>(
    "/ai/chat",
    data
  );
export const deleteAIChat = (id: number) =>
  api.delete<{ message: string }>(`/ai/chats/${id}`);

// AI Analysis
export const analyzeStatement = (file: File) => {
  const fd = new FormData();
  fd.append("file", file);
  return api.post<AIAnalysisResponse>("/ai/analysis", fd, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 90_000,
  });
};
export const listAnalyses = () => api.get<AIAnalysisResponse[]>("/ai/analyses");
export const getAnalysis = (id: number) => api.get<AIAnalysisResponse>(`/ai/analyses/${id}`);
export const deleteAnalysis = (id: number) =>
  api.delete<{ message: string }>(`/ai/analyses/${id}`);
