import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { LogOut, Calendar, MapPin, Users, Monitor, Clock } from 'lucide-react'; // เพิ่มไอคอน

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { rooms, bookings, addBooking } = useBooking();

  // State สำหรับฟอร์มจอง
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [date, setDate] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  const handleBooking = (e) => {
    e.preventDefault();
    if (!selectedRoom || !date || !start || !end) return alert('กรุณากรอกข้อมูลให้ครบ');

    const result = addBooking({
      roomId: selectedRoom.id,
      roomName: selectedRoom.name,
      booker: user.username,
      date,
      startTime: start,
      endTime: end
    });

    if (result.success) {
      alert('จองสำเร็จ ✅​');
      setSelectedRoom(null); // ปิด popup หรือ reset ค่า
      setStart(''); setEnd('');
    } else {
      alert(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Navbar */}
      <nav className="bg-white shadow px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-xl font-bold text-blue-600 flex items-center gap-2">
           RoomWise Booking
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-600 text-sm hidden sm:inline">สวัสดี, <strong>{user.username}</strong></span>
          <button onClick={logout} className="flex items-center gap-1 text-red-500 hover:text-red-700 text-sm font-medium border border-red-100 px-3 py-1.5 rounded-lg hover:bg-red-50 transition">
            <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </nav>

      <div className="p-4 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
        
        {/* ส่วนที่ 1: รายการห้อง (แสดงเป็น Card แบบใหม่) */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold text-gray-800">เลือกห้องประชุม</h2>
          
          <div className="grid grid-cols-1 gap-6">
            {rooms.map(room => (
              <div key={room.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300">
                <div className="md:flex">
                  {/* รูปภาพ */}
                  <div className="md:w-2/5 h-48 md:h-auto relative">
                     <img src={room.image} alt={room.name} className="w-full h-full object-cover" />
                     <span className="absolute top-3 right-3 bg-white/90 backdrop-blur text-blue-600 text-xs font-bold px-2 py-1 rounded-md shadow-sm">
                        {room.type}
                     </span>
                  </div>
                  
                  {/* รายละเอียด */}
                  <div className="p-6 md:w-3/5 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{room.name}</h3>
                      
                      <div className="space-y-2 text-sm text-gray-600 mt-3">
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-gray-400" />
                          <span>ตึก {room.building}, ชั้น {room.floor}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users size={16} className="text-gray-400" />
                          <span>{room.capacity} คน</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Monitor size={16} className="text-gray-400" />
                          <span className="truncate">{room.equipment.join(', ')}</span>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => {
                        setSelectedRoom(room);
                        // เลื่อนหน้าจอลงมาที่ฟอร์ม (ในมือถือ)
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="mt-6 w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 active:scale-95 transition-all shadow-blue-100 shadow-lg"
                    >
                      จองห้องนี้
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ส่วนที่ 2: Sidebar (ฟอร์มจอง + ประวัติ) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* ฟอร์มจอง (จะแสดงเมื่อเลือกห้อง) */}
          {selectedRoom ? (
             <div className="bg-white p-6 rounded-2xl shadow-lg border border-blue-100 sticky top-24">
                <div className="flex justify-between items-start mb-4">
                   <h3 className="font-bold text-lg text-blue-800">จองห้อง: {selectedRoom.name}</h3>
                   <button onClick={() => setSelectedRoom(null)} className="text-gray-400 hover:text-gray-600 text-sm">ยกเลิก</button>
                </div>
                
                <form onSubmit={handleBooking} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">วันที่</label>
                    <div className="relative">
                       <Calendar className="absolute left-3 top-2.5 text-gray-400" size={18}/>
                       <input type="date" required className="w-full pl-10 p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                              value={date} onChange={e => setDate(e.target.value)} />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">เริ่ม</label>
                      <input type="time" required className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-center" 
                             value={start} onChange={e => setStart(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">สิ้นสุด</label>
                      <input type="time" required className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-center" 
                             value={end} onChange={e => setEnd(e.target.value)} />
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-100 transition-all mt-2">
                    ยืนยันการจอง
                  </button>
                </form>
             </div>
          ) : (
            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 text-center text-blue-800">
               <p className="font-medium">กรุณาเลือกห้องที่ต้องการจอง</p>
               <p className="text-sm text-blue-600 mt-1 opacity-80">คลิกปุ่ม "จองห้องนี้" จากรายการทางซ้าย</p>
            </div>
          )}

          {/* ตารางรายการจองทั้งหมด */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-3">
              <Clock size={20} className="text-blue-500" /> รายการจองล่าสุด
            </h2>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
              {bookings.length === 0 && <p className="text-gray-400 text-center py-4">ยังไม่มีการจอง</p>}
              
              {[...bookings].reverse().map(b => (
                <div key={b.id} className="group flex gap-3 items-start p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                  <div className="bg-blue-100 text-blue-600 w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0">
                    {b.roomName.substring(0, 1)}
                  </div>
                  <div>
                    <div className="font-bold text-gray-800 text-sm leading-tight">{b.roomName}</div>
                    <div className="text-xs text-gray-500 mt-1">
                       {b.date} • {b.startTime}-{b.endTime}
                    </div>
                    <div className="text-xs mt-1.5 inline-flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                      <Users size={10} /> โดย: {b.booker}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}