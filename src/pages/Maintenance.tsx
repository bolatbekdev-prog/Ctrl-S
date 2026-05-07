import React from 'react';
import { 
  Wrench, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Plus,
  Filter
} from 'lucide-react';
import { 
  collection, 
  query, 
  onSnapshot, 
  orderBy, 
  updateDoc, 
  doc,
  addDoc,
  deleteDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { MaintenanceTicket, TicketStatus } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatDate } from '../lib/utils';
import { Trash2, X as CloseIcon } from 'lucide-react';

export default function Maintenance() {
  const [tickets, setTickets] = React.useState<MaintenanceTicket[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState<TicketStatus | 'all'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [newTicket, setNewTicket] = React.useState({
    description: '',
    roomId: '',
    studentId: 'internal-staff',
  });

  React.useEffect(() => {
    const q = query(collection(db, 'tickets'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTickets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as MaintenanceTicket[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAddTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'tickets'), {
        ...newTicket,
        status: 'open',
        createdAt: new Date().toISOString(),
      });
      setIsAddModalOpen(false);
      setNewTicket({ description: '', roomId: '', studentId: 'internal-staff' });
    } catch (err) {
      console.error('Error adding ticket:', err);
    }
  };

  const handleDeleteTicket = async (id: string) => {
    if (window.confirm('Haqiqatdan ham bu arizani o\'chirmoqchimisiz?')) {
      try {
        await deleteDoc(doc(db, 'tickets', id));
      } catch (err) {
        console.error('Error deleting ticket:', err);
      }
    }
  };

  const filteredTickets = tickets.filter(t => filter === 'all' || t.status === filter);

  const updateStatus = async (ticketId: string, newStatus: TicketStatus) => {
    try {
      await updateDoc(doc(db, 'tickets', ticketId), { status: newStatus });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Texnik Xizmat Ko'rsatish</h2>
          <p className="text-sm text-slate-500">Nosozliklar va texnik arizalar ustidan nazorat.</p>
        </div>
        
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
        >
          <Plus className="w-4 h-4 mr-2" />
          Yangi Ariza
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm w-fit">
        <TabButton active={filter === 'all'} onClick={() => setFilter('all')}>Hammasi</TabButton>
        <TabButton active={filter === 'open'} onClick={() => setFilter('open')}>Ochiq</TabButton>
        <TabButton active={filter === 'in_progress'} onClick={() => setFilter('in_progress')}>Jarayonda</TabButton>
        <TabButton active={filter === 'resolved'} onClick={() => setFilter('resolved')}>Yakkunlangan</TabButton>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-40 bg-white/50 animate-pulse rounded-3xl border border-slate-100" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredTickets.map((ticket) => (
              <TicketCard 
                key={ticket.id} 
                ticket={ticket} 
                onStatusChange={updateStatus}
                onDelete={handleDeleteTicket}
              />
            ))}
          </AnimatePresence>
          {filteredTickets.length === 0 && (
            <div className="py-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
              <Wrench className="w-12 h-12 mx-auto mb-4 text-slate-200" />
              <p className="text-slate-500 font-medium italic">Hozircha hech qanday ariza topilmadi</p>
            </div>
          )}
        </div>
      )}
      {/* Add Ticket Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900">Yangi Ariza Qo'shish</h3>
                <button 
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <CloseIcon size={20} className="text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleAddTicket} className="p-6 space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Tavsif</label>
                  <textarea 
                    required
                    rows={3}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none"
                    placeholder="Muammo haqida qisqacha..."
                    value={newTicket.description}
                    onChange={e => setNewTicket({...newTicket, description: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Xona raqami</label>
                  <input 
                    required
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                    placeholder="201"
                    value={newTicket.roomId}
                    onChange={e => setNewTicket({...newTicket, roomId: e.target.value})}
                  />
                </div>
                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 py-2 rounded-xl text-xs font-bold uppercase text-slate-500 bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    Bekor qilish
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-2 rounded-xl text-xs font-bold uppercase text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
                  >
                    Yuborish
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TicketCard({ ticket, onStatusChange, onDelete }: { 
  ticket: MaintenanceTicket; 
  onStatusChange: (id: string, status: TicketStatus) => void;
  onDelete: (id: string) => void;
  key?: any;
}) {
  const StatusIcon = {
    open: AlertCircle,
    in_progress: Clock,
    resolved: CheckCircle2
  }[ticket.status];

  const statusColor = {
    open: 'text-amber-600 bg-amber-50',
    in_progress: 'text-blue-600 bg-blue-50 border-blue-100',
    resolved: 'text-emerald-600 bg-emerald-50'
  }[ticket.status];

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
    >
      <div className={cn(
        "absolute top-0 left-0 w-1 h-full",
        ticket.status === 'open' ? 'bg-amber-400' : 
        ticket.status === 'in_progress' ? 'bg-blue-400' : 'bg-emerald-400'
      )} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-3">
            <span className={cn(
              "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
              statusColor
            )}>
              <StatusIcon size={12} />
              {ticket.status}
            </span>
            <span className="text-xs font-bold text-slate-400 tracking-tighter">
              Room {ticket.roomId} • {formatDate(ticket.createdAt)}
            </span>
          </div>
          
          <h4 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
            {ticket.description}
          </h4>
          
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold">T</div>
            <span>Talaba ID: {ticket.studentId.slice(0, 8)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 md:border-l md:pl-6 border-slate-100">
          <select 
            value={ticket.status}
            onChange={(e) => onStatusChange(ticket.id, e.target.value as TicketStatus)}
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
          >
            <option value="open">Ochiq</option>
            <option value="in_progress">Jarayonda</option>
            <option value="resolved">Yakunlash</option>
          </select>
          <button 
             onClick={() => onDelete(ticket.id)}
             className="p-2.5 bg-red-50 text-red-400 rounded-xl hover:bg-red-100 hover:text-red-600 transition-colors"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function TabButton({ children, active, onClick }: { children: React.ReactNode, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "px-4 py-2 text-sm font-bold rounded-xl transition-all",
        active 
          ? "bg-slate-900 text-white shadow-lg" 
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      {children}
    </button>
  );
}
