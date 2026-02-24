"use client";
import React, { useState, useEffect } from 'react';

// ฟังก์ชันกำหนดสี Badge สำหรับหน้า Dashboard
const getStatusBadge = (status: string) => {
  const s = status?.trim();
  const base = "px-3 py-1.5 rounded-full text-[9px] md:text-[10px] font-bold uppercase tracking-wider ";
  if (s === 'ขาย' || s === 'ขายแล้ว') return base + "bg-[#FF5252] text-white"; 
  if (s === 'ตัดซากแล้ว') return base + "bg-[#00C853] text-white"; 
  if (s === 'ตัดซากยังไม่นำส่ง') return base + "bg-[#FF9800] text-white"; 
  return base + "bg-[#ECEFF1] text-[#546E7A] border border-[#CFD8DC]";
};

export default function AssetSystem() {
  const [view, setView] = useState('dash');
  const [items, setItems] = useState([{ assetId: '', desc: '', qty: '1', unit: 'คัน', status: 'รอดำเนินการ' }]);
  const [realData, setRealData] = useState<any[]>([]);
  const [vehicleList, setVehicleList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [acckp, setAcckp] = useState('');

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginInputs, setLoginInputs] = useState({ user: '', pass: '' });

  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxhgseaas1INC3H1OBQKiNNeNt4m4fqn7Xjvgi0e0rok1lmOx348Jd1H4hVzq58SDC0yw/exec";

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginInputs.user === 'admin' && loginInputs.pass === 'admin') {
      setIsLoggedIn(true);
    } else {
      alert("❌ รหัสผ่านไม่ถูกต้อง");
      setLoginInputs({ user: '', pass: '' });
    }
  };

  const addRow = () => {
    setItems([...items, { assetId: '', desc: '', qty: '1', unit: 'คัน', status: 'รอดำเนินการ' }]);
  };

  const removeRow = (index: number) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== index));
  };

  const parseInfo = (v1: string, v2: string) => {
    let a = v1, d = v2;
    if (v1?.includes('GMT') || v1?.length > 15) { a = v2; d = v1; }
    const cleanD = (str: string) => {
      if (!str) return "";
      const p = str.split(' ');
      return p.length > 3 ? `${p[1]} ${p[2]}, ${p[3]}` : str.split(',')[0];
    };
    return { acckp: a || "N/A", dateDisp: cleanD(d) };
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${SCRIPT_URL}?t=${Date.now()}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setVehicleList(data.filter(v => v.unit?.trim() === "คัน"));
        const grouped = data.reduce((acc: any, cur: any) => {
          const info = parseInfo(cur.acckp, cur.date);
          if (!acc[info.acckp]) acc[info.acckp] = { acckp: info.acckp, items: [], dateDisp: info.dateDisp };
          acc[info.acckp].items.push(cur);
          return acc;
        }, {});
        setRealData(Object.values(grouped));
      }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch(SCRIPT_URL, { method: "POST", mode: "no-cors", body: JSON.stringify({ acckp, items }) });
      alert("✅ บันทึกข้อมูลเรียบร้อยแล้ว");
      setAcckp('');
      setItems([{ assetId: '', desc: '', qty: '1', unit: 'คัน', status: 'รอดำเนินการ' }]);
      fetchData(); setView('dash');
    } catch (err) { alert("❌ เกิดข้อผิดพลาด"); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFB] flex flex-col lg:flex-row antialiased font-sans text-[#263238] pb-24 lg:pb-0">
      
      {/* Sidebar - แสดงเฉพาะจอใหญ่ */}
      <aside className="w-72 bg-[#004D2E] text-white p-10 sticky top-0 h-screen hidden lg:flex flex-col border-r border-black/10 shadow-xl">
        <div className="mb-12 border-b border-white/10 pb-6 text-center">
          <h1 className="text-2xl font-black tracking-widest italic"> ADPstorage</h1>
          <p className="text-[9px] opacity-40 uppercase mt-2 tracking-[0.3em]">Management Hub</p>
        </div>
        <nav className="space-y-4">
          <button onClick={() => setView('dash')} className={`w-full text-left px-8 py-4 rounded-xl font-bold text-xs uppercase transition-all ${view === 'dash' ? 'bg-white text-[#004D2E] shadow-lg' : 'opacity-50 hover:opacity-100 hover:bg-white/5'}`}>Dashboard</button>
          <button onClick={() => setView('upload')} className={`w-full text-left px-8 py-4 rounded-xl font-bold text-xs uppercase transition-all ${view === 'upload' ? 'bg-white text-[#004D2E] shadow-lg' : 'opacity-50 hover:opacity-100 hover:bg-white/5'}`}>Upload Data</button>
        </nav>
      </aside>

      {/* Bottom Nav - แสดงเฉพาะมือถือ */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#004D2E] text-white flex justify-around p-4 z-50 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] rounded-t-[2rem]">
        <button onClick={() => setView('dash')} className={`flex flex-col items-center gap-1 ${view === 'dash' ? 'opacity-100' : 'opacity-40'}`}>
          <span className="text-xl">📊</span>
          <span className="text-[10px] font-bold uppercase">Dash</span>
        </button>
        <button onClick={() => setView('upload')} className={`flex flex-col items-center gap-1 ${view === 'upload' ? 'opacity-100' : 'opacity-40'}`}>
          <span className="text-xl">📤</span>
          <span className="text-[10px] font-bold uppercase">Upload</span>
        </button>
      </div>

      <main className="flex-1 p-6 lg:p-16 overflow-y-auto w-full">
        {view === 'dash' ? (
          <div className="max-w-6xl mx-auto space-y-8 lg:y-12">
             <div className="flex justify-between items-center border-l-4 border-[#004D2E] pl-4 lg:pl-6">
                <h2 className="text-xl lg:text-3xl font-bold text-[#004D2E] uppercase italic tracking-tight">รายการทรัพย์สิน</h2>
                <button onClick={fetchData} className="bg-[#004D2E] text-white px-4 lg:px-8 py-2 rounded-lg text-[10px] font-bold uppercase shadow-md">{loading ? "..." : "Refresh"}</button>
             </div>
            
            {/* สรุปยอดทรัพย์สิน (Responsive Grid) */}
            <div className="bg-white rounded-[1.5rem] lg:rounded-[2.5rem] p-6 lg:p-10 shadow-sm border border-[#CFD8DC]/50 flex flex-col md:flex-row justify-between items-center gap-6">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full md:flex-1">
                  {vehicleList.slice(0, 4).map((v, i) => (
                    <div key={i} className="bg-[#F8FAFB] px-4 py-3 rounded-xl border border-white flex justify-between items-center shadow-sm">
                      <span className="text-[10px] font-bold text-[#546E7A] uppercase truncate mr-2">{v.desc}</span>
                      <span className="text-[10px] font-black text-[#004D2E] shrink-0">{v.qty} {v.unit}</span>
                    </div>
                  ))}
               </div>
               <div className="text-center md:text-right md:pl-12 md:border-l border-slate-100">
                  <span className="text-6xl lg:text-[100px] font-black text-[#004D2E] leading-none italic">{vehicleList.length}</span>
                  <p className="text-sm lg:text-xl font-bold text-[#B0BEC5] uppercase tracking-widest md:mt-[-10px]">คัน</p>
               </div>
            </div>

            {/* การ์ดรายการ (3 คอลัมน์บนจอใหญ่, 1 บนมือถือ) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {realData.map((group, idx) => (
                <div key={idx} className="bg-white rounded-[1.5rem] lg:rounded-[2rem] p-6 lg:p-8 shadow-sm border border-[#CFD8DC]/40 hover:shadow-xl transition-all flex flex-col justify-between min-h-[220px] lg:min-h-[260px]">
                  <div>
                    <div className="flex justify-between items-start mb-4 lg:mb-6">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-[#00E676] rounded-full shadow-[0_0_8px_rgba(0,230,118,0.6)] animate-pulse"></span>
                        <p className="text-[9px] font-bold text-[#B0BEC5] uppercase">Doc</p>
                      </div>
                      <div style={{ float: 'right' }}>
                        <span className="text-[9px] font-bold text-[#90A4AE] bg-[#F8FAFB] px-2 py-0.5 rounded-md border border-[#ECEFF1]">{group.dateDisp}</span>
                      </div>
                    </div>
                    <h4 className="text-2xl lg:text-4xl font-black text-[#263238] tracking-tight">{group.acckp}</h4>
                  </div>
                  <div className="pt-4 border-t border-[#F5F7F8] flex justify-between items-center">
                    <div className={getStatusBadge(group.items[0]?.status)}>{group.items[0]?.status}</div>
                    <button onClick={() => setSelectedGroup(group)} className="bg-[#263238] text-white px-4 py-2 rounded-lg text-[9px] font-bold uppercase hover:bg-[#004D2E] transition-all">
                      {group.items.length} Items
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* หน้า Login / Upload (Responsive) */
          !isLoggedIn ? (
            <div className="w-full max-w-[360px] mx-auto mt-10 lg:mt-20 bg-white rounded-[2rem] lg:rounded-[3rem] shadow-2xl p-8 lg:p-12 border border-[#CFD8DC]/30 text-center">
              <div className="w-16 h-16 bg-[#004D2E]/10 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">🔒</div>
              <h2 className="text-xl font-black text-[#004D2E] uppercase mb-1">Admin Login</h2>
              <p className="text-[10px] text-[#90A4AE] font-bold uppercase mb-8 tracking-widest">สำหรับผู้ดูแล</p>
              
              <form onSubmit={handleLogin} className="space-y-3 text-left">
                <input type="text" placeholder="USERNAME" className="w-full p-4 bg-[#F8FAFB] rounded-xl border border-[#ECEFF1] text-xs font-bold outline-none focus:border-[#004D2E] transition-all" value={loginInputs.user} onChange={(e) => setLoginInputs({...loginInputs, user: e.target.value})} required autoComplete="off" />
                <input type="password" placeholder="PASSWORD" className="w-full p-4 bg-[#F8FAFB] rounded-xl border border-[#ECEFF1] text-xs font-bold outline-none focus:border-[#004D2E] transition-all" value={loginInputs.pass} onChange={(e) => setLoginInputs({...loginInputs, pass: e.target.value})} required />
                <button type="submit" className="w-full bg-[#004D2E] text-white py-4 rounded-full font-black text-xs uppercase shadow-lg hover:bg-[#263238] transition-all mt-2">เข้าสู่ระบบ ➔</button>
              </form>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto bg-white rounded-[2rem] lg:rounded-[3rem] shadow-2xl p-6 lg:p-16 border border-[#CFD8DC]/30">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 border-b pb-6">
                <h2 className="text-xl lg:text-3xl font-black text-[#004D2E] uppercase flex items-center gap-3">
                  <span className="w-1.5 h-6 bg-[#004D2E]"></span> Asset Registration
                </h2>
                <button onClick={() => setIsLoggedIn(false)} className="text-[10px] font-bold text-[#FF5252] border border-[#FF5252]/20 px-4 py-2 rounded-full hover:bg-[#FF5252] hover:text-white transition-all">LOGOUT</button>
              </div>
              
              <form onSubmit={handleSave} className="space-y-8">
                <div className="bg-[#F8FAFB] p-6 lg:p-12 rounded-[1.5rem] lg:rounded-[2.5rem] border border-[#ECEFF1] text-center">
                  <label className="text-[10px] font-bold text-[#90A4AE] uppercase tracking-[0.2em] mb-4 block">Enter ACCKP Reference</label>
                  <input required className="w-full bg-transparent font-black text-4xl lg:text-7xl text-[#004D2E] text-center outline-none border-b-4 lg:border-b-8 border-[#CFD8DC] focus:border-[#004D2E] transition-all uppercase placeholder:opacity-20" placeholder="0000/000" value={acckp} onChange={(e)=>setAcckp(e.target.value)} />
                </div>

                <div className="space-y-4">
                  {items.map((item, i) => (
                    <div key={i} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-6 bg-[#F8FAFB] rounded-[1.5rem] border border-white items-end relative">
                      <div className="md:col-span-3">
                        <label className="text-[9px] font-bold text-[#90A4AE] uppercase mb-1 flex items-center gap-1">เลขทรัพย์สิน</label>
                        <input className="w-full p-4 bg-white rounded-xl text-xs font-bold border border-[#ECEFF1] outline-none" value={item.assetId} onChange={(e)=>{const n=[...items]; n[i].assetId=e.target.value; setItems(n);}} />
                      </div>
                      <div className="md:col-span-4">
                        <label className="text-[9px] font-bold text-[#90A4AE] uppercase mb-1 block">รายการ</label>
                        <input className="w-full p-4 bg-white rounded-xl text-xs font-bold border border-[#ECEFF1] outline-none uppercase" value={item.desc} onChange={(e)=>{const n=[...items]; n[i].desc=e.target.value; setItems(n);}} />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-[9px] font-bold text-[#90A4AE] uppercase mb-1 block">Unit</label>
                        <div className="flex gap-1">
                          <input type="number" className="w-16 p-4 bg-white rounded-xl text-xs font-bold border border-[#ECEFF1]" value={item.qty} onChange={(e)=>{const n=[...items]; n[i].qty=e.target.value; setItems(n);}} />
                          <select className="flex-1 p-4 bg-white rounded-xl text-[10px] font-bold border border-[#ECEFF1]" value={item.unit} onChange={(e)=>{const n=[...items]; n[i].unit=e.target.value; setItems(n);}}>
                            <option>คัน</option><option>EA</option>
                          </select>
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-[9px] font-bold text-[#90A4AE] uppercase mb-1 block">Status</label>
                        <select className="w-full p-4 rounded-xl text-[10px] font-bold border border-[#ECEFF1] outline-none" value={item.status} onChange={(e)=>{const n=[...items]; n[i].status=e.target.value; setItems(n);}}>
                          <option value="รอดำเนินการ">รอดำเนินการ</option>
                          <option value="ตัดซากแล้ว">ตัดซากแล้ว</option>
                          <option value="ขาย">ขาย</option>
                        </select>
                      </div>
                      <div className="absolute top-2 right-2 md:relative md:top-0 md:right-0 md:col-span-1">
                        <button type="button" onClick={() => removeRow(i)} className="w-8 h-8 rounded-full bg-white text-[#FF5252] shadow-sm border border-[#FF5252]/20 font-bold hover:bg-[#FF5252] hover:text-white transition-all">✕</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-center">
                  <button type="button" onClick={addRow} className="bg-white text-[#004D2E] border-2 border-[#004D2E] px-6 py-3 rounded-2xl text-[10px] font-bold uppercase flex items-center gap-2 shadow-sm">+ Add Item</button>
                </div>

                <button type="submit" disabled={loading} className="w-full bg-[#004D2E] text-white py-6 lg:py-10 rounded-2xl lg:rounded-3xl font-black text-xl lg:text-2xl shadow-xl hover:bg-[#263238] transition-all mt-6 uppercase">
                  {loading ? "Saving..." : "บันทึกข้อมูล ➔"}
                </button>
              </form>
            </div>
          )
        )}
      </main>

      {/* Modal - ปรับให้พอดีมือถือ */}
      {selectedGroup && (
        <div className="fixed inset-0 bg-[#263238]/80 backdrop-blur-sm z-[60] flex items-end lg:items-center justify-center p-0 lg:p-6">
          <div className="bg-white w-full max-w-2xl rounded-t-[2.5rem] lg:rounded-[3rem] overflow-hidden shadow-2xl h-[90vh] lg:h-auto flex flex-col">
            <div className="bg-[#004D2E] p-8 lg:p-10 text-white flex justify-between items-center shrink-0">
              <h2 className="text-3xl font-black tracking-tight italic">{selectedGroup.acckp}</h2>
              <button onClick={() => setSelectedGroup(null)} className="w-10 h-10 bg-black/10 rounded-full flex items-center justify-center text-lg">✕</button>
            </div>
            <div className="p-6 lg:p-10 space-y-4 overflow-y-auto flex-1 pb-32 lg:pb-10">
              {selectedGroup.items.map((item: any, i: number) => (
                <div key={i} className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center p-5 bg-[#F8FAFB] rounded-2xl border border-[#ECEFF1]">
                  <div>
                    <p className="text-[9px] font-bold text-[#B0BEC5] uppercase">{item.assetId}</p>
                    <p className="text-sm font-bold text-[#263238] uppercase">{item.desc}</p>
                  </div>
                  <div className="flex w-full sm:w-auto justify-between sm:justify-end items-center gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 mt-3 sm:mt-0">
                    <div className={getStatusBadge(item.status)}>{item.status}</div>
                    <span className="text-sm font-black text-[#546E7A]">{item.qty} {item.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}