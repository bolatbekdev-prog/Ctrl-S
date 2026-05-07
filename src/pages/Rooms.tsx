import React from 'react';
import { 
  DoorOpen, 
  Plus, 
  Users, 
  Grid2X2, 
  List as ListIcon,
  Filter,
  CheckCircle,
  MoreVertical,
  Zap
} from 'lucide-react';
import { 
  collection, 
  query, 
  onSnapshot, 
  updateDoc, 
  doc, 
  getDocs, 
  where,
  addDoc,
  deleteDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Room, RoomType, Gender } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Trash2, X as CloseIcon } from 'lucide-react';

export default function Rooms() {
  const [rooms, setRooms] = React.useState<Room[]>([]);
  const [view, setView] = React.useState<'grid' | 'list'>('grid');
  const [loading, setLoading] = React.useState(true);
  const [allocating, setAllocating] = React.useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [newRoom, setNewRoom] = React.useState({
    number: '',
    floor: 1,
    capacity: 4,
    gender: 'male' as Gender,
    type: 'standard' as RoomType,
  });

  React.useEffect(() => {
    const q = query(collection(db, 'rooms'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const roomsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Room[];
      setRooms(roomsData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'rooms'), {
        ...newRoom,
        floor: Number(newRoom.floor),
        capacity: Number(newRoom.capacity),
        occupiedCount: 0,
      });
      setIsAddModalOpen(false);
      setNewRoom({ number: '', floor: 1, capacity: 4, gender: 'male', type: 'standard' });
    } catch (err) {
      console.error('Error adding room:', err);
    }
  };

  const handleDeleteRoom = async (id: string) => {
    if (window.confirm('Haqiqatdan ham bu xonani o\'chirmoqchimisiz?')) {
      try {
        await deleteDoc(doc(db, 'rooms', id));
      } catch (err) {
        console.error('Error deleting room:', err);
      }
    }
  };

  const autoAllocate = async () => {
    setAllocating(true);
    try {
      // Find students without rooms
      const studentsRef = collection(db, 'students');
      const unassignedStudents = await getDocs(query(studentsRef, where('roomId', '==', null)));
      
      // Get available rooms
      const availableRooms = rooms.filter(r => r.occupiedCount < r.capacity);
      
      let allocatedCount = 0;
      for (const studentDoc of unassignedStudents.docs) {
        const studentData = studentDoc.data();
        const room = availableRooms.find(r => r.occupiedCount < r.capacity); // Simple logic
        
        if (room) {
          await updateDoc(doc(db, 'students', studentDoc.id), { roomId: room.id });
          await updateDoc(doc(db, 'rooms', room.id), { occupiedCount: room.occupiedCount + 1 });
          room.occupiedCount++;
          allocatedCount++;
        }
      }
      
      alert(`${allocatedCount} ta talaba avtomatik joylashtirildi!`);
    } catch (err) {
      console.error(err);
      alert('Taqsimlashda xatolik yuz berdi');
    } finally {
      setAllocating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Xonalar Fondu</h2>
          <p className="text-sm text-slate-500">Yashash joylarini taqsimlash va nazorat qilish.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={autoAllocate}
            disabled={allocating}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
          >
            <Zap className={cn("w-4 h-4 mr-2", allocating && "animate-pulse")} />
            {allocating ? 'Taqsimlanmoqda...' : 'Avto-Taqsimlash'}
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between bg-white p-1 rounded border border-slate-200 shadow-sm">
        <div className="flex items-center gap-1">
          <button className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 hover:bg-slate-50 rounded transition-colors">Barchasi</button>
          <button className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:bg-slate-50 rounded transition-colors">Erkaklar</button>
          <button className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:bg-slate-50 rounded transition-colors">Ayollar</button>
        </div>

        <div className="flex items-center gap-1 border-l border-slate-100 pl-1">
          <button 
            onClick={() => setView('grid')}
            className={cn(
              "p-1.5 rounded transition-all",
              view === 'grid' ? "bg-slate-100 text-slate-900" : "text-slate-400"
            )}
          >
            <Grid2X2 className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setView('list')}
            className={cn(
              "p-1.5 rounded transition-all",
              view === 'list' ? "bg-slate-100 text-slate-900" : "text-slate-400"
            )}
          >
            <ListIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-48 bg-white/50 animate-pulse rounded-3xl border border-slate-100" />)}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {view === 'grid' ? (
            <motion.div 
              key="grid"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="list"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm"
            >
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Xona №</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Qavat</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Turi</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Bandlik</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Gender</th>
                    <th className="px-6 py-4 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rooms.map((room) => (
                    <tr key={room.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">{room.number}</td>
                      <td className="px-6 py-4 text-slate-600">{room.floor}-qavat</td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                          room.type === 'premium' ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"
                        )}>
                          {room.type === 'premium' ? 'Premium' : 'Standard'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-indigo-500" 
                              style={{ width: `${(room.occupiedCount / room.capacity) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-700">{room.occupiedCount}/{room.capacity}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                         <span className={cn(
                          "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                          room.gender === 'male' ? "bg-blue-50 text-blue-700" : "bg-pink-50 text-pink-700"
                        )}>
                          {room.gender === 'male' ? 'Erkak' : 'Ayol'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                            <MoreVertical size={16} className="text-slate-400" />
                          </button>
                          <button 
                            onClick={() => handleDeleteRoom(room.id)}
                            className="p-2 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}
        </AnimatePresence>
      )}
      {/* Add Room Modal */}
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
                <h3 className="text-lg font-bold text-slate-900">Yangi Xona Qo'shish</h3>
                <button 
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <CloseIcon size={20} className="text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleAddRoom} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Xona raqami</label>
                    <input 
                      required
                      placeholder="Masalan: 201"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none text-sm"
                      value={newRoom.number}
                      onChange={e => setNewRoom({...newRoom, number: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Qavat</label>
                    <input 
                      required
                      type="number"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none text-sm"
                      value={newRoom.floor}
                      onChange={e => setNewRoom({...newRoom, floor: Number(e.target.value)})}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Sig'im (Beds)</label>
                    <input 
                      required
                      type="number"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none text-sm"
                      value={newRoom.capacity}
                      onChange={e => setNewRoom({...newRoom, capacity: Number(e.target.value)})}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Gender</label>
                    <select 
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none text-sm"
                      value={newRoom.gender}
                      onChange={e => setNewRoom({...newRoom, gender: e.target.value as Gender})}
                    >
                      <option value="male">Erkak</option>
                      <option value="female">Ayol</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 mb-1 block">Turi</label>
                    <select 
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none text-sm"
                      value={newRoom.type}
                      onChange={e => setNewRoom({...newRoom, type: e.target.value as RoomType})}
                    >
                      <option value="standard">Standard</option>
                      <option value="premium">Premium</option>
                    </select>
                  </div>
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

function RoomCard({ room }: { room: Room; key?: any }) {
  const occupancy = (room.occupiedCount / room.capacity) * 100;
  
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm group transition-shadow hover:shadow-xl hover:shadow-indigo-500/5"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-sm",
            occupancy >= 100 ? "bg-red-50 text-red-600" : "bg-indigo-50 text-indigo-600"
          )}>
            <DoorOpen size={24} />
          </div>
          <div>
            <h4 className="text-xl font-bold text-slate-900 leading-none">{room.number}</h4>
            <p className="text-xs text-slate-500 mt-1 font-medium">{room.floor}-qavat</p>
          </div>
        </div>
        <div className={cn(
          "px-2 px-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider",
          room.gender === 'male' ? "bg-blue-50 text-blue-500" : "bg-pink-50 text-pink-500"
        )}>
          {room.gender}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-end text-sm">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium">
            <Users size={14} />
            <span>Bandlik</span>
          </div>
          <span className="font-bold text-slate-900">{room.occupiedCount} / {room.capacity}</span>
        </div>
        
        <div className="relative w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${occupancy}%` }}
            className={cn(
              "absolute inset-y-0 left-0 transition-colors duration-500",
              occupancy >= 100 ? "bg-red-500" : "bg-indigo-500"
            )}
          />
        </div>

        <div className="pt-2 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 tracking-wide uppercase">
            {room.type}
          </span>
          {occupancy < 100 && (
            <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold">
              <CheckCircle size={12} />
              <span>Bo'sh o'rin bor</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
