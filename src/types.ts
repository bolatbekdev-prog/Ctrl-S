export type Gender = 'male' | 'female' | 'mixed';
export type RoomType = 'standard' | 'premium';
export type BedStatus = 'available' | 'occupied' | 'maintenance';
export type ItemCondition = 'good' | 'needs_repair' | 'broken';
export type TicketStatus = 'open' | 'in_progress' | 'resolved';

export interface Room {
  id: string;
  number: string;
  floor: number;
  capacity: number;
  occupiedCount: number;
  gender: Gender;
  type: RoomType;
}

export interface Bed {
  id: string;
  roomId: string;
  studentId?: string;
  status: BedStatus;
}

export interface Student {
  id: string;
  fullName: string;
  faculty: string;
  course: number;
  email: string;
  phoneNumber: string;
  roomId?: string;
  bedId?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  roomId: string; // can be "common"
  condition: ItemCondition;
  lastChecked: string;
  qrCode?: string;
}

export interface MaintenanceTicket {
  id: string;
  studentId: string;
  roomId: string;
  description: string;
  status: TicketStatus;
  createdAt: string;
}
