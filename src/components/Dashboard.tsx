import React from 'react';
import { 
  Plus, 
  Smartphone, 
  History, 
  User as UserIcon, 
  LogOut, 
  Bell, 
  Search,
  ChevronRight,
  TrendingUp,
  CreditCard,
  Gift,
  Check,
  X,
  Clock,
  ShieldAlert,
  Users as UsersIcon,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from './Logo';
import { TransactionRequest, Notification, UserAccount } from '../App';

interface DashboardProps {
  user: UserAccount;
  onLogout: () => void;
  requests: TransactionRequest[];
  notifications: Notification[];
  users: UserAccount[];
  onSubmitRequest: (req: Omit<TransactionRequest, 'id' | 'status' | 'timestamp'>) => void;
  onUpdateStatus: (id: string, status: 'Approved' | 'Rejected') => void;
  onApproveUser: (phone: string) => void;
  onDeleteUser: (phone: string) => void;
  onUpdateProfile: (phone: string, updates: Partial<UserAccount>) => void;
  onClearNotifications: () => void;
}

export default function Dashboard({ 
  user, 
  onLogout, 
  requests, 
  notifications,
  users,
  onSubmitRequest, 
  onUpdateStatus,
  onApproveUser,
  onDeleteUser,
  onUpdateProfile,
  onClearNotifications
}: DashboardProps) {
  const [showRecharge, setShowRecharge] = React.useState(false);
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [rechargeAmount, setRechargeAmount] = React.useState('');
  const [targetPhone, setTargetPhone] = React.useState('');
  const [operator, setOperator] = React.useState('');
  const [activeTab, setActiveTab] = React.useState<'home' | 'users' | 'history' | 'profile'>('home');
  const [showHistoryOnly, setShowHistoryOnly] = React.useState(false);

  const [showAddMoney, setShowAddMoney] = React.useState(false);
  const [addMoneyMethod, setAddMoneyMethod] = React.useState<'Bkash' | 'Nagad' | 'Rocket'>('Bkash');
  const [addMoneyAmount, setAddMoneyAmount] = React.useState('');
  const [transactionId, setTransactionId] = React.useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Transactions filtered for the current context
  const userTransactions = React.useMemo(() => {
    return requests
      .filter(r => r.phone === user.phone || user.role === 'admin')
      .map(r => ({
        id: r.id,
        type: r.type,
        details: r.details,
        amount: r.type === 'Recharge' ? `- ৳${r.amount}` : `+ ৳${r.amount}`,
        date: r.timestamp,
        status: r.status === 'Approved' ? 'Success' : r.status === 'Rejected' ? 'Failed' : 'Pending'
      }));
  }, [requests, user.phone, user.role]);

  const handleRecharge = () => {
    const amount = parseFloat(rechargeAmount);
    if (!amount || amount <= 0) return alert("Please enter a valid amount");
    if (amount > user.balance) return alert("Insufficient balance");
    if (!targetPhone) return alert("Please enter target number");

    onSubmitRequest({
      type: 'Recharge',
      phone: user.phone,
      amount: rechargeAmount,
      details: `${operator} - Target: ${targetPhone}`
    });

    setShowRecharge(false);
    setRechargeAmount('');
    setTargetPhone('');
    alert(`Recharge request for ৳${amount} to ${targetPhone} submitted! It will appear in your history.`);
  };

  const handleAddMoney = () => {
    if (!addMoneyAmount || !transactionId) return alert("Please fill all fields");
    
    onSubmitRequest({
      type: 'Add Money',
      phone: user.phone,
      amount: addMoneyAmount,
      details: transactionId
    });

    setShowAddMoney(false);
    setAddMoneyAmount('');
    setTransactionId('');
    alert("Add Money request submitted! Admin will verify your Transaction ID.");
  };

  const detectOperator = (phone: string) => {
    if (phone.length < 3) return '';
    const prefix = phone.substring(0, 3);
    if (['017', '013'].includes(prefix)) return 'Grameenphone';
    if (['018'].includes(prefix)) return 'Robi';
    if (['019', '014'].includes(prefix)) return 'Banglalink';
    if (['016'].includes(prefix)) return 'Airtel';
    if (['015'].includes(prefix)) return 'Teletalk';
    return '';
  };

  React.useEffect(() => {
    const detected = detectOperator(targetPhone);
    if (detected) setOperator(detected);
  }, [targetPhone]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) return alert("Image size must be less than 2MB");
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateProfile(user.phone, { avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const actions = [
    { id: 'add-money', icon: Plus, label: 'Add Money', color: 'bg-blue-50 text-blue-600', onClick: () => setShowAddMoney(true) },
    { id: 'recharge', icon: Smartphone, label: 'Mobile Recharge', color: 'bg-green-50 text-green-600', onClick: () => setShowRecharge(true) },
    { id: 'history', icon: History, label: 'History', color: 'bg-orange-50 text-orange-600', onClick: () => setShowHistoryOnly(true) },
    { id: 'profile', icon: UserIcon, label: 'Profile', color: 'bg-purple-50 text-purple-600', onClick: () => setActiveTab('profile') },
    { id: 'cards', icon: CreditCard, label: 'Cards', color: 'bg-indigo-50 text-indigo-600' },
    { id: 'offers', icon: Gift, label: 'Offers', color: 'bg-pink-50 text-pink-600' },
  ];

  const adminNumber = "01861993514";

  const filteredNotifications = React.useMemo(() => {
    return notifications.filter(n => {
      if (user.role === 'admin') return n.toRole === 'admin';
      return n.toRole === 'user' && n.toPhone === user.phone;
    });
  }, [notifications, user.role, user.phone]);

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 flex flex-col relative">
      <AnimatePresence>
        {/* History Modal */}
        {showHistoryOnly && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistoryOnly(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white rounded-[2.5rem] p-6 shadow-2xl h-[80vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-slate-900">Transaction History</h3>
                <button 
                  onClick={() => setShowHistoryOnly(false)}
                  className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors"
                >
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                {userTransactions.length === 0 ? (
                  <div className="text-center py-20 text-slate-400 italic font-medium">No transactions found.</div>
                ) : (
                  userTransactions.map((tx) => (
                    <div key={tx.id} className="p-4 bg-slate-50 rounded-3xl border border-slate-100">
                      <div className="flex justify-between items-start mb-2">
                        <div className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${tx.amount.startsWith('+') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {tx.type}
                        </div>
                        <span className={`text-[10px] font-bold uppercase ${tx.status === 'Success' ? 'text-green-500' : tx.status === 'Pending' ? 'text-orange-400' : 'text-red-400'}`}>
                          {tx.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-[10px] text-slate-400 mt-1">{tx.date}</p>
                          <p className="text-[10px] text-slate-500 italic mt-1">{tx.details}</p>
                        </div>
                        <p className={`text-lg font-black ${tx.amount.startsWith('+') ? 'text-green-600' : 'text-slate-900'}`}>
                          {tx.amount}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              <button 
                onClick={() => setShowHistoryOnly(false)}
                className="mt-6 w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}

        {/* Notifications Modal */}
        {showNotifications && (
          <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-20">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowNotifications(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-slate-100"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-black text-slate-900">Notifications</h3>
                <button onClick={onClearNotifications} className="text-xs font-bold text-red-500">Clear All</button>
              </div>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {filteredNotifications.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 italic text-sm">No notifications yet.</div>
                ) : (
                  filteredNotifications.map(n => (
                    <div key={n.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 group">
                      <p className="text-xs font-bold text-slate-800 leading-tight">{n.message}</p>
                      <span className="text-[9px] text-slate-400 mt-1 block font-medium uppercase">{n.timestamp}</span>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}

        {/* Add Money Modal */}
        {showAddMoney && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddMoney(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-md bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl"
            >
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-6 sm:hidden" />
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-slate-900">Add Money</h2>
                <button onClick={() => setShowAddMoney(false)} className="text-slate-400 p-2 hover:bg-slate-50 rounded-full">
                   <ChevronRight className="rotate-90 w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="flex gap-2">
                  {(['Bkash', 'Nagad', 'Rocket'] as const).map(method => (
                    <button
                      key={method}
                      onClick={() => setAddMoneyMethod(method)}
                      className={`flex-1 py-3 rounded-2xl font-bold border transition-all ${addMoneyMethod === method ? 'bg-green-600 text-white border-green-600' : 'bg-slate-50 border-slate-100 text-slate-600'}`}
                    >
                      {method}
                    </button>
                  ))}
                </div>

                <div className="p-4 bg-green-50 border border-green-100 rounded-2xl text-center">
                  <p className="text-xs text-green-600 font-bold uppercase tracking-widest mb-1 italic">Send Money To ({addMoneyMethod})</p>
                  <p className="text-2xl font-black text-green-900">{adminNumber}</p>
                </div>

                <div className="space-y-4">
                   <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Amount (৳)</label>
                    <input 
                      type="number"
                      placeholder="Minimum ৳10"
                      value={addMoneyAmount}
                      onChange={(e) => setAddMoneyAmount(e.target.value)}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Transaction ID (TrxID)</label>
                    <input 
                      type="text"
                      placeholder="Enter TrxID"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none font-bold uppercase"
                    />
                  </div>
                </div>
              </div>

              <button 
                onClick={handleAddMoney}
                className="w-full bg-slate-900 text-white font-black py-5 rounded-3xl mt-8 shadow-lg shadow-slate-100 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                SUBMIT REQUEST
              </button>
            </motion.div>
          </div>
        )}

        {/* Mobile Recharge Modal */}
        {showRecharge && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRecharge(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-md bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl"
            >
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-6 sm:hidden" />
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-slate-900">Mobile Recharge</h2>
                <button onClick={() => setShowRecharge(false)} className="text-slate-400 p-2 hover:bg-slate-50 rounded-full">
                   <ChevronRight className="rotate-90 w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Target Number</label>
                  <input 
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    value={targetPhone}
                    onChange={(e) => setTargetPhone(e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Operator</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Grameenphone', 'Robi', 'Banglalink', 'Airtel', 'Teletalk'].map(op => (
                      <button
                        key={op}
                        onClick={() => setOperator(op)}
                        className={`text-[10px] py-2 rounded-xl font-bold border transition-all ${operator === op ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}
                      >
                        {op}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Amount (৳)</label>
                  <div className="grid grid-cols-4 gap-2 mb-2">
                    {['20', '50', '100', '500'].map(amt => (
                      <button 
                        key={amt}
                        onClick={() => setRechargeAmount(amt)}
                        className={`py-2 rounded-xl border font-bold transition-all ${rechargeAmount === amt ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}
                      >
                        ৳{amt}
                      </button>
                    ))}
                  </div>
                  <input 
                    type="number"
                    placeholder="Enter amount"
                    value={rechargeAmount}
                    onChange={(e) => setRechargeAmount(e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none font-bold"
                  />
                </div>
              </div>

              <button 
                onClick={handleRecharge}
                className="w-full bg-green-600 text-white font-black py-5 rounded-3xl mt-8 shadow-lg shadow-green-100 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                PROCEED TO RECHARGE
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top Header */}
      <header id="dashboard-header" className="bg-white px-6 pt-10 pb-6 rounded-b-[2.5rem] shadow-sm sticky top-0 z-10 transition-all border-b border-slate-100">
        <div className="flex items-center justify-between mb-8">
          <div 
            className="flex items-center gap-4 cursor-pointer"
            onClick={() => setActiveTab('profile')}
          >
            {user.avatar ? (
              <img src={user.avatar} alt="Profile" className="w-12 h-12 rounded-xl object-cover shadow-sm" />
            ) : (
              <Logo size={48} className="shadow-md shadow-green-100 rounded-xl" />
            )}
            <div>
              <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                {user.role === 'admin' ? 'Administrator' : 'Welcome back'}
              </h3>
              <p className="text-slate-900 font-black text-xl tracking-tight">Bashar Telecom</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowNotifications(true)}
              className="p-3 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors relative"
            >
              <Bell className="w-6 h-6 text-slate-600" />
              {filteredNotifications.length > 0 && (
                <span className="absolute top-3 right-3 w-4 h-4 bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-[8px] text-white font-black">
                  {filteredNotifications.length}
                </span>
              )}
            </button>
            <button 
              onClick={onLogout}
              className="p-3 bg-red-50 rounded-2xl hover:bg-red-100 transition-colors"
            >
              <LogOut className="w-6 h-6 text-red-600" />
            </button>
          </div>
        </div>

        {/* Balance Card Section */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-green-600 rounded-3xl p-6 text-white shadow-xl shadow-green-100 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp className="w-32 h-32" />
          </div>
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-1">
              <span className="text-green-100 text-sm font-medium opacity-80 uppercase tracking-widest">Main Balance</span>
              <span className="bg-green-500/30 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm">Active</span>
            </div>
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-4xl font-black">৳ {user.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between items-center bg-green-500/20 p-3 rounded-2xl border border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-200 rounded-full animate-pulse"></div>
                <span className="text-[10px] font-black uppercase tracking-wider opacity-90">User: {user.phone}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-green-200" />
            </div>
          </div>
        </motion.div>
        
        {/* SHOP TAGLINE */}
        <p className="mt-6 text-center text-slate-500 font-bold text-sm bg-slate-100 py-3 rounded-2xl border border-slate-200">
           বাশার টেলিকমের সাথে থাকার জন্য ধন্যবাদ
        </p>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-6 py-8 space-y-8 overflow-y-auto pb-24">
        
        {/* Admin Panels */}
        {user.role === 'admin' && activeTab === 'users' ? (
          <section id="users-management" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-black text-slate-900">User List</h2>
              <span className="bg-slate-200 px-3 py-1 rounded-full text-xs font-bold text-slate-600">{users.length} Total</span>
            </div>

            <div className="space-y-4">
               {users.filter(u => u.role !== 'admin').map(u => (
                 <div key={u.phone} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                   <div className="flex justify-between items-start">
                     <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold">
                         {u.name[0]}
                       </div>
                       <div>
                         <h4 className="font-bold text-slate-900">{u.name}</h4>
                         <p className="text-slate-500 text-xs">{u.phone}</p>
                       </div>
                     </div>
                     <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${u.status === 'Approved' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-400'}`}>
                       {u.status}
                     </span>
                   </div>

                   <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex justify-between items-center">
                     <div className="flex items-center gap-2">
                       <ShieldAlert className="w-4 h-4 text-slate-400" />
                       <span className="text-xs text-slate-600 font-mono">Password: {u.password}</span>
                     </div>
                     <button onClick={() => onDeleteUser(u.phone)} className="text-red-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                     </button>
                   </div>

                   {u.status === 'Pending' && (
                     <button 
                       onClick={() => onApproveUser(u.phone)}
                       className="w-full bg-green-600 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95"
                     >
                       <Check className="w-4 h-4" /> Approve Account
                     </button>
                   )}
                 </div>
               ))}

               {users.filter(u => u.role !== 'admin').length === 0 && (
                 <div className="text-center py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 font-medium">
                    No customers registered yet.
                 </div>
               )}
            </div>
          </section>
        ) : user.role === 'admin' && activeTab === 'home' ? (
          <>
            <section id="admin-pending" className="bg-slate-900 rounded-[2.5rem] p-6 shadow-xl space-y-6">
              <div className="flex justify-between items-center text-white">
                <h2 className="text-xl font-black flex items-center gap-2">
                  <Clock className="text-green-500 w-5 h-5" />
                  Request Queue
                </h2>
                <span className="bg-red-500 text-[10px] px-2 py-0.5 rounded-full font-bold">LIVE</span>
              </div>
              
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                {requests.filter(r => r.status === 'Pending').length === 0 ? (
                  <div className="text-slate-500 text-center py-10 italic">No pending requests at the moment.</div>
                ) : (
                  requests.filter(r => r.status === 'Pending').map(req => (
                    <div key={req.id} className="bg-slate-800 rounded-3xl p-4 border border-slate-700/50 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest ${req.type === 'Recharge' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>
                            {req.type}
                          </span>
                          <h4 className="text-white font-bold mt-1">User: {req.phone}</h4>
                          <p className="text-slate-400 text-xs italic">{req.details}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-white font-black text-lg">৳{req.amount}</p>
                          <p className="text-slate-500 text-[10px]">{req.timestamp}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => onUpdateStatus(req.id, 'Approved')}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
                        >
                          <Check className="w-4 h-4" /> Approve
                        </button>
                        <button 
                          onClick={() => onUpdateStatus(req.id, 'Rejected')}
                          className="flex-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 font-bold py-2 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
                        >
                          <X className="w-4 h-4" /> Reject
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
            
            <section id="admin-history">
               <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">Recent Activity</h2>
                  <History className="w-5 h-5 text-slate-400" />
              </div>
              <div className="space-y-4">
                {userTransactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-4 bg-white rounded-3xl shadow-sm border border-slate-100 hover:border-green-200 transition-colors">
                    <div className="flex items-center gap-3">
                       <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${tx.amount.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                        {tx.type[0]}
                      </div>
                      <div>
                        <h4 className="text-slate-900 font-bold text-[13px]">{tx.type} {tx.to ? `to ${tx.to}` : tx.from ? `from ${tx.from}` : ''}</h4>
                        <p className="text-slate-400 text-[10px]">{tx.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className={`font-black text-sm ${tx.amount.startsWith('+') ? 'text-green-600' : 'text-slate-900'}`}>{tx.amount}</p>
                       <span className={`text-[10px] font-bold ${tx.status === 'Success' ? 'text-green-500' : 'text-orange-400'}`}>{tx.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : activeTab === 'profile' ? (
          <section id="profile-management" className="space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-4 pt-4"
            >
              <div className="relative inline-block">
                <div className="w-24 h-24 bg-green-100 rounded-3xl mx-auto flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                  {user.avatar ? (
                    <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon className="w-12 h-12 text-green-600" />
                  )}
                </div>
                <input 
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*"
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-2 bg-slate-900 text-white rounded-xl shadow-lg border-2 border-white transition-transform active:scale-90"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-slate-900">{user.name}</h2>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-black uppercase tracking-wider">
                  ID: {user.idNumber}
                </div>
              </div>
            </motion.div>

            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 space-y-6">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Full Name</label>
                  <input 
                    type="text"
                    defaultValue={user.name}
                    onBlur={(e) => {
                      if (e.target.value.trim()) onUpdateProfile(user.phone, { name: e.target.value });
                    }}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Phone Number</label>
                  <input 
                    type="text"
                    value={user.phone}
                    disabled
                    className="w-full p-4 bg-slate-100 border border-slate-100 rounded-2xl font-bold text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">ID Number</label>
                  <input 
                    type="text"
                    value={user.idNumber}
                    disabled
                    className="w-full p-4 bg-slate-100 border border-slate-100 rounded-2xl font-bold text-slate-500 cursor-not-allowed uppercase tracking-wider"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button 
                  onClick={onLogout}
                  className="w-full py-4 bg-red-50 text-red-600 font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-red-100 transition-all border border-red-100"
                >
                  <LogOut className="w-5 h-5" /> Logout Session
                </button>
              </div>
            </div>
            
            <div className="p-6 bg-slate-900 rounded-[2rem] text-white shadow-xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                  <ShieldAlert className="w-24 h-24" />
               </div>
               <h3 className="font-black text-lg mb-1">Secure Account</h3>
               <p className="text-slate-400 text-xs leading-relaxed">Your data is stored locally on this device. Do not share your login credentials with anyone.</p>
            </div>
          </section>
        ) : (
          /* Normal User Dashboard */
          <>
            <section id="actions-grid">
               <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">Services</h2>
                  <button className="text-green-600 text-sm font-bold">View All</button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {actions.map((action) => (
                  <motion.button
                    key={action.id}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={action.onClick}
                    className="flex flex-col items-center gap-3 p-4 bg-white rounded-3xl shadow-sm border border-slate-100 transition-all hover:shadow-md h-full group"
                  >
                    <div className={`p-3 rounded-2xl ${action.color} group-hover:scale-110 transition-transform`}>
                      <action.icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-700 text-center leading-tight">{action.label}</span>
                  </motion.button>
                ))}
              </div>
            </section>

            <section id="transactions">
               <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight">Recharge & Add Money History</h2>
                  <History className="w-5 h-5 text-slate-400" />
              </div>
              <div className="space-y-4">
                {userTransactions.length === 0 ? (
                  <div className="text-center py-10 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 font-medium italic">
                     No transactions yet. Start by adding money!
                  </div>
                ) : (
                  userTransactions.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-4 bg-white rounded-3xl shadow-sm border border-slate-100 hover:border-green-200 transition-colors cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold ${tx.amount.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                          {tx.type[0]}
                        </div>
                        <div>
                          <h4 className="text-slate-900 font-bold text-sm group-hover:text-green-700 transition-colors">
                            {tx.type} History
                          </h4>
                          <p className="text-slate-400 text-[10px] mt-0.5 italic">{tx.details}</p>
                          <p className="text-slate-400 text-[10px] mt-0.5">{tx.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-black text-sm ${tx.amount.startsWith('+') ? 'text-green-600' : 'text-slate-900'}`}>{tx.amount}</p>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${tx.status === 'Success' ? 'text-green-500' : tx.status === 'Pending' ? 'text-orange-400' : 'text-red-400'}`}>{tx.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <button className="w-full py-4 text-slate-500 text-sm font-bold border-2 border-dashed border-slate-200 rounded-3xl mt-4 hover:border-green-300 hover:text-green-600 transition-all">
                Full Statement
              </button>
            </section>
          </>
        )}
      </main>

      {/* Bottom Navigation (Floating) */}
      <nav className="fixed bottom-6 left-6 right-6 max-w-[calc(448px-3rem)] mx-auto">
        <div className="bg-slate-900/90 backdrop-blur-xl px-4 py-3 rounded-[2rem] shadow-2xl flex justify-around items-center border border-white/10">
          <button 
            onClick={() => setActiveTab('home')}
            className={`p-3 rounded-full transition-all ${activeTab === 'home' ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}`}
          >
            <Smartphone className="w-6 h-6" />
          </button>
          
          <button className="p-3 text-slate-400 hover:text-white transition-colors">
            <Plus className="w-6 h-6" />
          </button>

          {user.role === 'admin' ? (
             <button 
               onClick={() => setActiveTab('users')}
               className={`p-3 rounded-full transition-all ${activeTab === 'users' ? 'bg-green-500 text-white shadow-lg shadow-green-200' : 'text-slate-400 hover:text-white'}`}
             >
               <UsersIcon className="w-6 h-6" />
             </button>
          ) : (
            <button className="p-3 text-slate-400 hover:text-white transition-colors">
               <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white">
                  <TrendingUp className="w-5 h-5" />
               </div>
            </button>
          )}

          <button 
            onClick={() => setActiveTab('profile')}
            className={`p-3 rounded-full transition-all ${activeTab === 'profile' ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}`}
          >
            <UserIcon className="w-6 h-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}
