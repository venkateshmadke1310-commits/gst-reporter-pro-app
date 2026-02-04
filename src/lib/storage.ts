import { User, Report } from '@/types';

const USERS_KEY = 'gst_reporter_users';
const REPORTS_KEY = 'gst_reporter_reports';
const CURRENT_USER_KEY = 'gst_reporter_current_user';

// Hash password using SHA-256
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// User management
export function getUsers(): User[] {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function findUser(username: string): User | undefined {
  return getUsers().find(u => u.username.toLowerCase() === username.toLowerCase());
}

export async function registerUser(username: string, password: string): Promise<{ success: boolean; message: string }> {
  if (findUser(username)) {
    return { success: false, message: 'Username already exists' };
  }
  
  const passwordHash = await hashPassword(password);
  const newUser: User = {
    id: crypto.randomUUID(),
    username,
    passwordHash,
    createdAt: new Date().toISOString()
  };
  
  const users = getUsers();
  users.push(newUser);
  saveUsers(users);
  
  return { success: true, message: 'Registration successful' };
}

export async function loginUser(username: string, password: string): Promise<{ success: boolean; message: string; user?: User }> {
  const user = findUser(username);
  if (!user) {
    return { success: false, message: 'User not found' };
  }
  
  const passwordHash = await hashPassword(password);
  if (user.passwordHash !== passwordHash) {
    return { success: false, message: 'Invalid password' };
  }
  
  setCurrentUser(user);
  return { success: true, message: 'Login successful', user };
}

export function getCurrentUser(): User | null {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  return data ? JSON.parse(data) : null;
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export function logout(): void {
  setCurrentUser(null);
}

// Report management
export function getReports(): Report[] {
  const data = localStorage.getItem(REPORTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveReports(reports: Report[]): void {
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
}

export function getUserReports(username: string): Report[] {
  return getReports().filter(r => r.username === username);
}

export function saveReport(report: Omit<Report, 'id'>): Report {
  const newReport: Report = {
    ...report,
    id: crypto.randomUUID()
  };
  
  const reports = getReports();
  reports.push(newReport);
  saveReports(reports);
  
  return newReport;
}

export function deleteReport(reportId: string): void {
  const reports = getReports().filter(r => r.id !== reportId);
  saveReports(reports);
}

export function clearUserReports(username: string): void {
  const reports = getReports().filter(r => r.username !== username);
  saveReports(reports);
}

export function getReportById(reportId: string): Report | undefined {
  return getReports().find(r => r.id === reportId);
}
