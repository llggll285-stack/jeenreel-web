import React, { useState } from 'react';

// 1. ส่วนเก็บข้อมูล (แก้ไขตรงนี้ที่เดียว รายการเปลี่ยนทั้งเว็บ)
const APP_DATA = [
  { id: '1', name: 'DramaBite', status: 'ปกติ', date: '23/02', icon: '/dramabite.svg', color: 'text-green-600' },
  { id: '2', name: 'FlexTV', status: 'ปกติ', date: '23/02', icon: '/flextv.svg', color: 'text-green-600' },
  { id: '3', name: 'DramaNow', status: 'ปิดปรับปรุง', date: '', icon: '/dramanow.svg', color: 'text-red-600' },
  { id: '4', name: 'StarShort', status: 'ปกติ', date: '23/02', icon: '/starshort.svg', color: 'text-green-600' },
  // พี่สามารถก๊อปบรรทัดด้านบนเพื่อเพิ่มแอปที่ 5, 6, 7... ได้ไม่จำกัดครับ
];

export default function JeenreelHome() {
  const [searchTerm, setSearchTerm] = useState('');

  // 2. ระบบค้นหา (กรองข้อมูลจากชื่อแอป)
  const filteredApps = APP_DATA.filter(app => 
    app.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#d9dde1] px-4 py-8 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-[#0a1f44]">Jeenreel</h1>
          <p className="text-[#50607a] mt-2">รวมแอพมินิซีรีส์จีน ดูฟรี</p>
        </div>

        {/* Search Bar */}
        <div className="mb-5 rounded-2xl border border-zinc-300 bg-white/60 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <label className="text-sm font-medium text-zinc-700 md:min-w-[120px]">ค้นหาชื่อแอพ</label>
            <input 
              type="text"
              placeholder="เช่น StarShort, DramaNow" 
              className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-teal-500"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button className="h-11 rounded-xl bg-teal-700 px-6 text-sm font-semibold text-white">ค้นหา</button>
          </div>
        </div>

        {/* Grid รายการแอป */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {filteredApps.map((app) => (
            <div key={app.id} className="rounded-2xl border border-zinc-300 bg-white/60 p-6 flex flex-col items-center justify-center gap-3 relative hover:bg-white transition-all shadow-sm">
              
              {/* รูปไอคอน */}
              <div className="w-12 h-12 rounded-xl bg-zinc-900 overflow-hidden shadow-inner">
                <img src={app.icon} alt={app.name} className="w-full h-full object-cover" 
                     onError={(e) => { e.currentTarget.src = `https://via.placeholder.com/48/000?text=${app.name[0]}` }} />
              </div>

              {/* ชื่อและวันที่ (ใช้ float: right ตามสั่ง) */}
              <div className="w-full block">
                <span className="text-zinc-900 font-bold text-sm">{app.name}</span>
                <span style={{ float: 'right' }} className="text-[10px] font-bold text-zinc-500 mt-1">
                  {app.date}
                </span>
                <div style={{ clear: 'both' }}></div> 
              </div>

              {/* สถานะ */}
              <span className={`text-[11px] font-bold ${app.color}`}>{app.status}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}