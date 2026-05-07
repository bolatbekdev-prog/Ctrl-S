import React from 'react';
import { 
  Package, 
  Search, 
  Plus, 
  RefreshCcw, 
  CheckCircle2, 
  AlertTriangle,
  XCircle,
  QrCode
} from 'lucide-react';
import { 
  collection, 
  query, 
  onSnapshot, 
  addDoc, 
  serverTimestamp,
  deleteDoc,
  doc,
  updateDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { InventoryItem, ItemCondition } from '../types';
import { QRCodeSVG } from 'qrcode.react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatDate } from '../lib/utils';
import { Trash2, X as CloseIcon } from 'lucide-react';

export default function Inventory() {
  const [items, setItems] = React.useState<InventoryItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedItem, setSelectedItem] = React.useState<InventoryItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [newItem, setNewItem] = React.useState({
    name: '',
    condition: 'good' as ItemCondition,
    roomId: '',
  });

  React.useEffect(() => {
    const q = query(collection(db, 'inventory'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as InventoryItem[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'inventory'), {
        ...newItem,
        lastChecked: new Date().toISOString(),
      });
      setIsAddModalOpen(false);
      setNewItem({ name: '', condition: 'good', roomId: '' });
    } catch (err) {
      console.error('Error adding item:', err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (window.confirm('Haqiqatdan ham bu jihozni o\'chirmoqchimisiz?')) {
      try {
        await deleteDoc(doc(db, 'inventory', id));
        setSelectedItem(null);
      } catch (err) {
        console.error('Error deleting item:', err);
      }
    }
  };

  const markAsAudited = async () => {
    if (!selectedItem) return;
    try {
      await updateDoc(doc(db, 'inventory', selectedItem.id), {
        lastChecked: new Date().toISOString()
      });
    } catch (err) {
      console.error('Error updating audit:', err);
    }
  };

  const filteredItems = items.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Invertar & Jihozlar</h2>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">TTJ moddiy boyliklarini nazorat qilish.</p>
        </div>
        
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center px-4 py-2 bg-brand-primary text-white rounded text-[10px] font-bold uppercase hover:bg-blue-700 transition-all shadow-sm"
        >
          <Plus className="w-3 h-3 mr-2" />
          Yangi Jihoz
        </button>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-6 min-h-0 overflow-hidden">
        {/* Main List */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-4 overflow-hidden">
          <div className="relative shrink-0">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Jihoz nomini kiritasiz..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-brand-primary outline-none shadow-sm text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex-1 overflow-y-auto pr-2">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[1,2,3,4].map(i => <div key={i} className="h-24 bg-white animate-pulse rounded border border-slate-100" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-4">
                {filteredItems.map((item) => (
                  <InventoryCard 
                    key={item.id} 
                    item={item} 
                    onClick={() => setSelectedItem(item)}
                    isActive={selectedItem?.id === item.id}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* QR & Details Panel */}
        <div className="col-span-12 lg:col-span-4 bg-white p-6 rounded border border-slate-200 shadow-sm h-full flex flex-col overflow-hidden">
          <AnimatePresence mode="wait">
            {selectedItem ? (
              <motion.div 
                key={selectedItem.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center h-full"
              >
                <div className="p-4 bg-slate-50 border border-slate-100 rounded mb-6 group relative">
                  <QRCodeSVG value={`inventory-${selectedItem.id}`} size={140} />
                </div>
                
                <div className="w-full text-left">
                  <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4">{selectedItem.name}</h3>
                  
                  <div className="space-y-1">
                    <DetailItem label="Asset ID" value={selectedItem.id.slice(0, 8).toUpperCase()} isMono />
                    <DetailItem label="Location" value={`Room ${selectedItem.roomId}`} />
                    <DetailItem label="Condition" value={selectedItem.condition} isStatus />
                    <DetailItem label="Last Audit" value={formatDate(selectedItem.lastChecked)} />
                  </div>
                </div>

                <div className="mt-auto w-full grid grid-cols-2 gap-2 pt-6">
                  <button 
                    onClick={() => handleDeleteItem(selectedItem.id)}
                    className="px-3 py-2 border border-red-100 text-red-500 rounded text-[10px] font-bold uppercase hover:bg-red-50 transition-colors"
                  >
                    Delete
                  </button>
                  <button 
                    onClick={markAsAudited}
                    className="px-3 py-2 bg-brand-primary text-white rounded text-[10px] font-bold uppercase hover:bg-blue-700 transition-all"
                  >
                    Audit Done
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-40">
                <Package size={40} className="mb-2" />
                <p className="text-[10px] font-bold uppercase tracking-widest text-center">Select Asset for QR Control</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Add Item Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-slate-200"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900">Yangi Jihoz Qo'shish</h3>
                <button 
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <CloseIcon size={20} className="text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleAddItem} className="p-6 space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Jihoz nomi</label>
                  <input 
                    required
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none text-sm"
                    value={newItem.name}
                    onChange={e => setNewItem({...newItem, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Xona raqami</label>
                  <input 
                    required
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none text-sm"
                    value={newItem.roomId}
                    onChange={e => setNewItem({...newItem, roomId: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Holati</label>
                  <select 
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none text-sm"
                    value={newItem.condition}
                    onChange={e => setNewItem({...newItem, condition: e.target.value as ItemCondition})}
                  >
                    <option value="good">Yaxshi</option>
                    <option value="needs_repair">Ta'mirga muhtoj</option>
                    <option value="broken">Yaroqsiz</option>
                  </select>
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
                    className="flex-1 py-2 rounded-xl text-xs font-bold uppercase text-white bg-brand-primary hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                  >
                    Saqlash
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

function InventoryCard({ item, onClick, isActive }: { item: InventoryItem; onClick: () => void; isActive: boolean; key?: any }) {
  const statusColor = {
    good: 'text-emerald-600 bg-emerald-50',
    needs_repair: 'text-amber-600 bg-amber-50',
    broken: 'text-red-600 bg-red-50'
  }[item.condition];

  return (
    <div 
      onClick={onClick}
      className={cn(
        "p-3 rounded border transition-all cursor-pointer group",
        isActive 
          ? "border-brand-primary bg-blue-50/50 shadow-sm" 
          : "border-slate-200 bg-white hover:border-slate-300"
      )}
    >
      <div className="flex justify-between items-start mb-2">
        <span className={cn("text-[8px] font-bold uppercase px-1.5 py-0.5 rounded", statusColor)}>
          {item.condition}
        </span>
        <span className="text-[9px] font-mono font-bold text-slate-400">#INV-{item.id.slice(-4).toUpperCase()}</span>
      </div>
      <h4 className="text-xs font-bold text-slate-800 truncate mb-1">{item.name}</h4>
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-slate-400 font-bold uppercase">Room {item.roomId}</span>
        <span className="text-[8px] text-slate-400 font-mono italic">{formatDate(item.lastChecked)}</span>
      </div>
    </div>
  );
}

function DetailItem({ label, value, isStatus, isMono }: { label: string, value: string, isStatus?: boolean, isMono?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 px-1">
      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{label}</span>
      <span className={cn(
        "text-[10px] font-bold",
        isStatus ? "text-brand-primary uppercase" : "text-slate-800",
        isMono && "font-mono"
      )}>{value}</span>
    </div>
  );
}
