import React from 'react';
import { 
  Users, 
  Home, 
  AlertCircle, 
  TrendingUp,
  Activity,
  CheckCircle2,
  DoorOpen
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { motion } from 'motion/react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { cn } from '../lib/utils';
import { MaintenanceTicket, Student, Room } from '../types';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

export default function Dashboard() {
  const [stats, setStats] = React.useState({
    totalStudents: 0,
    totalRooms: 0,
    activeTickets: 0,
    occupancyRate: 0,
  });

  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // This is a bit inefficient for large datasets but works for this demo
    // In production we'd use aggregation queries or cloud functions
    const unsubStudents = onSnapshot(collection(db, 'students'), (s) => {
      setStats(prev => ({ ...prev, totalStudents: s.size }));
    });

    const unsubRooms = onSnapshot(collection(db, 'rooms'), (s) => {
      const rooms = s.docs.map(d => d.data() as Room);
      const totalBeds = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
      const occupiedBeds = rooms.reduce((acc, r) => acc + (r.occupiedCount || 0), 0);
      const rate = totalBeds > 0 ? (occupiedBeds / totalBeds) * 100 : 0;
      
      setStats(prev => ({ 
        ...prev, 
        totalRooms: s.size,
        occupancyRate: Math.round(rate * 10) / 10 
      }));
    });

    const unsubTickets = onSnapshot(query(collection(db, 'tickets'), where('status', '!=', 'resolved')), (s) => {
      setStats(prev => ({ ...prev, activeTickets: s.size }));
    });

    setLoading(false);

    return () => {
      unsubStudents();
      unsubRooms();
      unsubTickets();
    };
  }, []);

  const [chartData] = React.useState([
    { name: 'Dush', value: 42.8 },
    { name: 'Sesh', value: 45.2 },
    { name: 'Chor', value: 41.5 },
    { name: 'Pay', value: 48.9 },
    { name: 'Jum', value: 52.4 },
    { name: 'Shan', value: 38.6 },
    { name: 'Yak', value: 35.2 },
  ]);

  return (
    <div className="h-full flex flex-col gap-6 max-w-[1400px] mx-auto">
      {/* Metric Widgets Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        <MetricCard 
          label="Total Occupancy" 
          value={`${stats.occupancyRate}%`}
          subValue={`${stats.totalStudents} Active Students`}
          trend="+2.4% MoM"
          trendColor="text-green-600"
        />
        <MetricCard 
          label="Open Tickets" 
          value={stats.activeTickets.toString()}
          subValue="Maintenance Queue"
          trend="Action Required"
          trendColor="text-amber-600 underline"
        />
        <MetricCard 
          label="Rooms Managed" 
          value={stats.totalRooms.toString()}
          subValue="Total Dormitory Capacity"
          trend="Verified"
          trendColor="text-slate-600 italic"
        />
        <MetricCard 
          label="System Status" 
          value="Healthy"
          subValue="All nodes active"
        />
      </div>

      {/* Main Content Areas */}
      <div className="flex-1 grid grid-cols-12 gap-6 min-h-0 overflow-hidden">
        {/* Left: Visualization */}
        <section className="col-span-12 lg:col-span-8 bg-white border border-slate-200 rounded flex flex-col shadow-sm">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Interactive Floor View: Block 04 - Level 2</h3>
            <div className="flex gap-4">
              <LegendItemDot color="bg-blue-500" label="Male" />
              <LegendItemDot color="bg-pink-400" label="Female" />
              <LegendItemDot color="bg-slate-200" label="Vacant" />
            </div>
          </div>
          <div className="flex-1 p-5 overflow-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              <RoomGridItem number="201" gender="M" occupied={3} capacity={4} faculty="Eng" color="border-blue-500 bg-blue-50" dotColor="bg-blue-600" />
              <RoomGridItem number="202" gender="F" occupied={2} capacity={2} faculty="Med" color="border-pink-400 bg-pink-50" dotColor="bg-pink-500" />
              <RoomGridItem number="203" gender="-" occupied={0} capacity={4} faculty="Vacant" color="border-slate-200 bg-slate-50 opacity-60" dotColor="bg-slate-300" />
              <RoomGridItem number="204" gender="M" occupied={2} capacity={4} faculty="Law" color="border-blue-200 bg-white" dotColor="bg-blue-400" />
              <RoomGridItem number="205" gender="F" occupied={1} capacity={2} faculty="Art" color="border-red-500 bg-red-50" dotColor="bg-red-400" status="Ticket Open" />
              <RoomGridItem number="206" gender="M" occupied={4} capacity={4} faculty="IT" color="border-blue-200 bg-white" dotColor="bg-blue-400" />
              {/* Dummy row */}
              {[...Array(6)].map((_, i) => (
                 <div key={i} className="border border-slate-200 bg-white rounded p-3 h-24 flex items-center justify-center text-xs text-slate-300 font-mono">
                   R-{207 + i}
                 </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Lists & Analytics */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <section className="bg-white border border-slate-200 rounded flex flex-col shadow-sm max-h-[300px]">
            <div className="p-3 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Maintenance Queue</h3>
              <button className="text-[10px] text-blue-600 font-bold uppercase hover:underline">View All</button>
            </div>
            <div className="p-4 space-y-2 overflow-y-auto">
              <TicketSmall title="Water Leak - Room 205" user="A. Karimov" time="15 mins" urgent />
              <TicketSmall title="Desk Repair - Room 112" user="Inv QR: #FX-9022" time="2 hrs" />
              <TicketSmall title="HVAC Filter Change" user="Floor 3 Routine" time="4 hrs" />
              <TicketSmall title="Bulb Replacement" user="Corridor A1" time="1 day" />
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded p-6 shadow-sm flex-1">
             <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-6">Compliance & Surveys</h3>
             <div className="space-y-6">
               <SurveyBar label="Student Code of Conduct" value={98} />
               <SurveyBar label="Amenity Satisfaction" value={84} score="4.2" />
               <div className="pt-4 border-t border-slate-50">
                  <p className="text-[10px] italic text-slate-400 text-center">"Need more study lamps in Block 4" - Trending Request</p>
               </div>
             </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, subValue, trend, trendColor }: any) {
  return (
    <div className="bg-white border border-slate-200 rounded p-4 flex items-center justify-between shadow-sm">
      <div>
        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">{label}</p>
        <p className="text-2xl font-bold text-slate-800 tracking-tight">{value}</p>
      </div>
      <div className="text-right">
        {trend && <p className={cn("text-xs font-semibold font-mono", trendColor)}>{trend}</p>}
        <p className="text-[10px] text-slate-400 font-medium uppercase mt-0.5">{subValue}</p>
      </div>
    </div>
  );
}

function RoomGridItem({ number, gender, occupied, capacity, faculty, color, dotColor, status }: any) {
  return (
    <div className={cn("border-2 rounded p-3 flex flex-col justify-between transition-all hover:shadow-md cursor-pointer", color)}>
      <div className="flex justify-between items-start">
        <span className="text-[10px] font-bold font-mono tracking-tighter">R-{number}</span>
        <span className={cn("text-[8px] text-white px-1.5 py-0.5 rounded font-bold", gender === 'M' ? 'bg-blue-600' : gender === 'F' ? 'bg-pink-500' : 'bg-slate-400')}>
          {gender}
        </span>
      </div>
      {status ? (
        <p className="text-[8px] font-bold text-red-500 mt-2 uppercase">{status}</p>
      ) : (
        <div className="flex flex-wrap gap-1 mt-2">
          {[...Array(capacity)].map((_, i) => (
            <div key={i} className={cn("w-2.5 h-2.5 rounded-sm", i < occupied ? dotColor : "bg-slate-200")} />
          ))}
        </div>
      )}
      <div className="text-[9px] text-slate-500 mt-2 uppercase font-bold tracking-tight truncate">{faculty}</div>
    </div>
  );
}

function TicketSmall({ title, user, time, urgent }: any) {
  return (
    <div className={cn("p-2 rounded flex justify-between border-l-2 transition-colors hover:bg-slate-50", urgent ? "bg-red-50 border-red-500" : "bg-slate-50 border-slate-300")}>
      <div>
        <p className="text-[10px] font-bold text-slate-800">{title}</p>
        <p className="text-[8px] text-slate-500 uppercase font-bold tracking-tighter">{user} • {time} ago</p>
      </div>
      {urgent && <span className="text-[8px] font-bold text-red-600 uppercase">Critical</span>}
    </div>
  );
}

function SurveyBar({ label, value, score }: any) {
  return (
    <div>
      <div className="flex justify-between text-[10px] mb-2 font-bold uppercase tracking-tight text-slate-600">
        <span>{label}</span>
        <span>{score ? `${score} / 5.0` : `${value}%`}</span>
      </div>
      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
        <div className={cn("h-full transition-all duration-1000", value > 90 ? "bg-green-500" : "bg-blue-400")} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function LegendItemDot({ color, label }: any) {
  return (
    <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-tight text-slate-400">
      <span className={cn("w-2 h-2 rounded-full", color)}></span> {label}
    </span>
  );
}
