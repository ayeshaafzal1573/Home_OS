export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  phone: string | null;
  houseNo: string | null;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Household {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  members: HouseholdMember[];
}

export interface HouseholdMember {
  id: string;
  householdId: string;
  userId: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
  joinedAt: string;
  user: Pick<User, 'id' | 'name' | 'email' | 'avatar'>;
}

export interface ExpenseCategory {
  id: string;
  householdId: string | null;
  name: string;
  icon: string | null;
  isDefault: boolean;
}

export interface Expense {
  id: string;
  householdId: string;
  categoryId: string;
  amount: number;
  description: string;
  receipt: string | null;
  expenseDate: string;
  paidById: string;
  createdById: string;
  createdAt: string;
  category: ExpenseCategory;
  paidBy: Pick<User, 'id' | 'name' | 'avatar'>;
  createdBy: Pick<User, 'id' | 'name' | 'avatar'>;
}

export type BillStatus = 'PENDING' | 'PAID' | 'OVERDUE';

export interface Bill {
  id: string;
  householdId: string;
  billType: string;
  amount: number;
  dueDate: string;
  status: BillStatus;
  paidDate: string | null;
  createdAt: string;
}

export interface GroceryList {
  id: string;
  householdId: string;
  name: string;
  createdById: string;
  createdAt: string;
  items: GroceryItem[];
}

export interface GroceryItem {
  id: string;
  listId: string;
  title: string;
  quantity: string;
  completed: boolean;
  createdAt: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface Task {
  id: string;
  householdId: string;
  assignedToId: string | null;
  title: string;
  description: string | null;
  dueDate: string | null;
  status: TaskStatus;
  createdAt: string;
  assignedTo: Pick<User, 'id' | 'name' | 'avatar'> | null;
}

export interface Appliance {
  id: string;
  householdId: string;
  name: string;
  brand: string | null;
  purchaseDate: string | null;
  warrantyUntil: string | null;
  invoice: string | null;
}

export interface Document {
  id: string;
  householdId: string;
  title: string;
  category: string;
  fileUrl: string;
  fileSize: number | null;
  mimeType: string | null;
  uploadedById: string;
  createdAt: string;
}

export interface SpendingByCategory {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export type NotificationType =
  | 'BILL_REMINDER'
  | 'BILL_OVERDUE'
  | 'EXPENSE_SHARED'
  | 'TASK_ASSIGNED'
  | 'TASK_COMPLETED'
  | 'GROCERY_UPDATED'
  | 'MEMBER_JOINED'
  | 'BUDGET_ALERT'
  | 'WARRANTY_EXPIRY'
  | 'MAINTENANCE_REMINDER'
  | 'SUBSCRIPTION_RENEWAL'
  | 'AI_INSIGHT'
  | 'DIGEST'
  | 'SYSTEM';

export interface Notification {
  id: string;
  householdId: string;
  userId: string | null;
  type: NotificationType;
  title: string;
  body: string | null;
  data: Record<string, unknown> | null;
  read: boolean;
  createdAt: string;
}

export interface DashboardSummary {
  monthlySpending: number;
  upcomingBills: Bill[];
  pendingTaskCount: number;
  recentExpenses: Expense[];
  groceryProgress: {
    id: string;
    name: string;
    total: number;
    completed: number;
  }[];
  month: string;
  year: number;
  totalBudget: number;
  budgetUsed: number;
  budgetRemaining: number;
  budgetProgress: number;
  income: number;
  spent: number;
  saved: number;
  spendingByCategory: SpendingByCategory[];
  pendingTasks: Task[];
}
