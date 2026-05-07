import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  DoorOpen, 
  Package, 
  Wrench, 
  Users, 
  LogOut,
  Menu,
  X,
  LogIn
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/rooms', icon: DoorOpen, label: 'Xonalar' },
  { to: '/students', icon: Users, label: 'Talabalar' },
  { to: '/inventory', icon: Package, label: 'Invertar' },
  { to: '/maintenance', icon: Wrench, label: 'Xizmatlar' },
];

export default function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const { user, loading, login, register, logout } = useAuth();
  const [authMode, setAuthMode] = React.useState<'login' | 'register'>('login');
  const [formData, setFormData] = React.useState({ name: '', phone: '', pass: '' });
  const [authError, setAuthError] = React.useState('');
  const [authLoading, setAuthLoading] = React.useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        await login(formData.phone, formData.pass);
      } else {
        await register(formData.name, formData.phone, formData.pass);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Xatolik yuz berdi');
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-brand-bg font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Hostel-Control Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-brand-bg font-sans p-6 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-8 md:p-10 rounded-3xl border border-slate-200 shadow-2xl text-center my-auto"
        >
          <div className="w-16 h-16 bg-brand-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-200">
            <span className="text-white font-bold text-2xl">HC</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">
            {authMode === 'login' ? 'Tizimga kirish' : 'Ro\'yxatdan o\'tish'}
          </h1>
          <p className="text-slate-500 mb-8 text-sm leading-relaxed">
            {authMode === 'login' ? 'Telefon raqamingiz va parolingizni kiriting.' : 'Ma\'lumotlarni to\'ldiring.'}
          </p>

          <form onSubmit={handleAuth} className="space-y-4 text-left">
            {authMode === 'register' && (
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1 block">Ismingiz</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none text-sm transition-all"
                  placeholder="Ali Qodirov"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
            )}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1 block">Telefon raqam</label>
              <input 
                required
                type="tel" 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none text-sm transition-all"
                placeholder="+998901234567"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1 block">Parol</label>
              <input 
                required
                type="password" 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none text-sm transition-all"
                placeholder="••••••••"
                value={formData.pass}
                onChange={(e) => setFormData({...formData, pass: e.target.value})}
              />
            </div>

            {authError && <p className="text-[10px] text-red-500 font-bold uppercase">{authError}</p>}

            <button 
              disabled={authLoading}
              type="submit"
              className={cn(
                "w-full flex items-center justify-center gap-3 px-8 py-4 text-white rounded-2xl font-bold transition-all shadow-xl",
                authLoading ? "bg-slate-400" : "bg-slate-900 hover:bg-slate-800 shadow-slate-200"
              )}
            >
              {authLoading ? 'Yuklanmoqda...' : (authMode === 'login' ? 'Kirish' : 'Register')}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100">
            <button 
              onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
              className="text-xs font-bold text-brand-primary hover:underline uppercase tracking-widest"
            >
              {authMode === 'login' ? 'Ro\'yxatdan ochiq emasmi? Register' : 'Akkauntingiz bormi? Kirish'}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-brand-bg text-slate-900 overflow-hidden font-sans">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-60 bg-brand-sidebar shrink-0 border-r border-slate-800">
        <div className="p-5 flex items-center gap-3 border-b border-slate-800">
          <div className="w-8 h-8 bg-brand-primary rounded flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-sm">HC</span>
          </div>
          <span className="text-white font-semibold text-lg tracking-tight">HostelControl</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-3 px-3">Main Modules</div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => cn(
                "flex items-center px-3 py-2 text-sm font-medium rounded transition-all group",
                isActive 
                  ? "bg-brand-primary text-white shadow-sm" 
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              )}
            >
              <item.icon className={cn(
                "w-4 h-4 mr-3 transition-colors",
                "group-hover:text-white"
              )} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2 mb-4">
            {user.photoURL ? (
              <img 
                src={user.photoURL} 
                alt={user.displayName || 'User'} 
                className="w-8 h-8 rounded-full ring-2 ring-slate-700"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center ring-2 ring-slate-700 shrink-0">
                <Users className="w-4 h-4 text-slate-400" />
              </div>
            )}
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs text-white font-medium truncate">{user.displayName || 'User'}</span>
              <span className="text-[10px] text-slate-500 uppercase font-bold">Admin</span>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-3 h-3 mr-2" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="font-bold text-slate-800 text-sm">Campus A - System Control</h2>
            <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Live Monitoring</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end border-r border-slate-200 pr-4">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Energy Load</span>
              <span className="text-xs font-mono font-bold">42.8 kWh</span>
            </div>
            <button className="bg-slate-900 text-white px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wide hover:bg-slate-800 transition-colors">
              Report
            </button>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
