export interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
}

export interface Home {
  _id: string;
  name: string;
  description?: string;
  currency: string;
  inviteCode: string;
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
  members: Array<{
    userId: {
      _id: string;
      name: string;
      email: string;
    };
    role: 'admin' | 'member';
    joinedAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  _id: string;
  homeId: string;
  paidBy: {
    _id: string;
    name: string;
    email: string;
  };
  amount: number;
  description: string;
  splitType: 'equal';
  createdAt: string;
  updatedAt: string;
}

export interface Balance {
  totalExpenses: number;
  averageExpense: number;
  balances: Array<{
    userId: string;
    name: string;
    email: string;
    paid: number;
    owes: number;
    balance: number;
  }>;
  transactions: Array<{
    from: string;
    to: string;
    amount: number;
  }>;
}

export interface AuthResponse {
  token: string;
  user: User;
}
