import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import RegisterPage from './components/RegisterPage';

type Page = 'login' | 'dashboard' | 'register';

export interface TransactionRequest {
  id: string;
  type: 'Recharge' | 'Add Money';
  phone: string;
  amount: string;
  details: string; // TrxID or Operator
  status: 'Pending' | 'Approved' | 'Rejected';
  timestamp: string;
}

export interface UserAccount {
  name: string;
  phone: string;
  password: string;
  balance: number;
  avatar?: string;
  idNumber?: string;
  status: 'Pending' | 'Approved';
  role: 'user' | 'admin';
}

export interface Notification {
  id: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  toRole: 'user' | 'admin';
  toPhone?: string;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [activeUser, setActiveUser] = useState<UserAccount | null>(null);
  
  // Initialize state from localStorage or defaults
  const [pendingRequests, setPendingRequests] = useState<TransactionRequest[]>(() => {
    const saved = localStorage.getItem('bt_requests');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('bt_notifications');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('bt_users');
    const defaultAdmin: UserAccount = { 
      name: 'Admin', 
      phone: '01861993514', 
      password: 'admin', 
      balance: 999999, 
      idNumber: 'BT-ADMIN-001',
      status: 'Approved', 
      role: 'admin' 
    };
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure all users have an ID number
      const migration = parsed.map((u: any) => ({
        ...u,
        idNumber: u.idNumber || `BT-${Math.floor(Math.random() * 900000 + 100000)}`
      }));
      // Ensure admin exists
      if (!migration.find((u: any) => u.phone === defaultAdmin.phone)) {
        return [defaultAdmin, ...migration];
      }
      return migration;
    }
    return [defaultAdmin];
  });

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('bt_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('bt_requests', JSON.stringify(pendingRequests));
  }, [pendingRequests]);

  useEffect(() => {
    localStorage.setItem('bt_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Sync activeUser with updated users list (for balance updates)
  useEffect(() => {
    if (activeUser) {
      const updated = users.find(u => u.phone === activeUser.phone);
      if (updated && updated.balance !== activeUser.balance) {
        setActiveUser(updated);
      }
    }
  }, [users, activeUser]);

  const addNotification = (notif: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => {
    const newNotif: Notification = {
      ...notif,
      id: Math.random().toString(36).substr(2, 9),
      isRead: false,
      timestamp: new Date().toLocaleTimeString(),
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleLogin = (phone: string, role: 'user' | 'admin') => {
    const foundUser = users.find(u => u.phone === phone && u.role === role);
    
    if (!foundUser) {
      alert("User not found!");
      return;
    }

    if (foundUser.status === 'Pending') {
      alert("Your account is pending approval from Admin. Please wait.");
      return;
    }

    setActiveUser(foundUser);
    setCurrentPage('dashboard');
  };

  const registerUser = (userData: Omit<UserAccount, 'status' | 'role' | 'balance'>) => {
    const exists = users.find(u => u.phone === userData.phone);
    if (exists) {
      alert("This number is already registered.");
      return;
    }

    const newUser: UserAccount = {
      ...userData,
      balance: 0,
      idNumber: `BT-${Math.floor(Math.random() * 900000 + 100000)}`,
      status: 'Pending',
      role: 'user'
    };
    setUsers(prev => [...prev, newUser]);
    alert("Registration successful! Please wait for Admin approval.");
    setCurrentPage('login');
  };

  const approveUser = (phone: string) => {
    setUsers(prev => prev.map(u => u.phone === phone ? { ...u, status: 'Approved' } : u));
    addNotification({
      message: `User ${phone} has been approved and can now login.`,
      toRole: 'admin'
    });
  };

  const deleteUser = (phone: string) => {
    setUsers(prev => prev.filter(u => u.phone !== phone));
  };

  const updateProfile = (phone: string, updates: Partial<UserAccount>) => {
    setUsers(prev => prev.map(u => u.phone === phone ? { ...u, ...updates } : u));
  };

  const addRequest = (req: Omit<TransactionRequest, 'id' | 'status' | 'timestamp'>) => {
    const newReq: TransactionRequest = {
      ...req,
      id: Math.random().toString(36).substr(2, 9),
      status: 'Pending',
      timestamp: new Date().toLocaleTimeString(),
    };
    setPendingRequests(prev => [newReq, ...prev]);
    addNotification({
      message: `New ${req.type} request from ${req.phone} for ৳${req.amount}`,
      toRole: 'admin'
    });
  };

  const updateRequestStatus = (id: string, status: 'Approved' | 'Rejected') => {
    setPendingRequests(prev => prev.map(req => {
      if (req.id === id) {
        if (status === 'Approved') {
          // Update user balance
          setUsers(currentUsers => currentUsers.map(u => {
            if (u.phone === req.phone) {
              const amount = parseFloat(req.amount);
              return { 
                ...u, 
                balance: req.type === 'Add Money' ? u.balance + amount : u.balance - amount 
              };
            }
            return u;
          }));
        }

        addNotification({
          message: `Your ${req.type} request of ৳${req.amount} has been ${status.toLowerCase()}`,
          toRole: 'user',
          toPhone: req.phone
        });
        return { ...req, status };
      }
      return req;
    }));
  };

  const handleLogout = () => {
    setActiveUser(null);
    setCurrentPage('login');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-green-100 italic-selection:bg-green-200 overflow-x-hidden">
      <AnimatePresence mode="wait">
        {currentPage === 'login' && (
          <motion.div
            key="login"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            <LoginPage onLogin={handleLogin} onGoToRegister={() => setCurrentPage('register')} />
          </motion.div>
        )}

        {currentPage === 'register' && (
          <motion.div
            key="register"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <RegisterPage onGoToLogin={() => setCurrentPage('login')} onRegister={registerUser} />
          </motion.div>
        )}

        {currentPage === 'dashboard' && activeUser && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.4 }}
          >
            <Dashboard 
              user={activeUser} 
              onLogout={handleLogout} 
              requests={pendingRequests}
              notifications={notifications}
              users={users}
              onSubmitRequest={addRequest}
              onUpdateStatus={updateRequestStatus}
              onApproveUser={approveUser}
              onDeleteUser={deleteUser}
              onUpdateProfile={updateProfile}
              onClearNotifications={() => setNotifications([])}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
