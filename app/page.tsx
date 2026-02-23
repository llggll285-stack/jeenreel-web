"use client";

import React, { useState, useEffect } from 'react';

const ForkliftIcon = ({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 5V19H2V21H22V19H20V11H18V19H13V5H11V19H6V5H4Z" fill="currentColor"/><path d="M14 13H17V15H14V13Z" fill="currentColor"/><circle cx="8" cy="18" r="2" fill="currentColor"/><circle cx="16" cy="18" r="2" fill="currentColor"/>
  </svg>
);

export default function Page() {
  const [view, setView] = useState('dash');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInput, setUserInput] = useState({ user: '', pass: '' });
  const [realData, setRealData] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [selectedAcckp, setSelectedAcckp] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [acckp, setAcckp] = useState('');
  const [items, setItems] = useState([{ assetId: '', desc: '', qty: '1', unit: 'คัน' }]);
  const [loadingUpload, setLoadingUpload] = useState(false);

  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzDn1hg52QLMcXJdI5_DBEqH0iiDc-tUwYySWSEsZxhemDOqeQ-Z7CAKXxsZ_z6RBY22w/exec";

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (userInput.user === 'admin' && userInput.pass === 'admin') {
      setIsLoggedIn(true);
    } else {
      alert("❌ รหัสผ่านไม่ถูกต้อง!");
    }
  };

  const fetchSheetData = async () => {
    setLoadingData(true);
    try {
      const response = await fetch(`${SCRIPT_URL}?t=${Date.now()}`);
      const data = await response.json();
      if (Array.isArray(data)) {
        const grouped = data.reduce((acc: any, current: any) => {
          const key = current.acckp || "ไม่ระบุ";
          if (!acc[key]) acc[key] = { acckp: key, items: [] };
          acc[key].items.push(current);
          return acc;
        }, {});
        setRealData(Object.values(grouped));
      }
    } catch (error) { console.error(error); }
    finally { setLoadingData(false); }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingUpload(true);
    try {
      await fetch(SCRIPT_URL, { method: "POST", mode: "no-cors", body: JSON.stringify({ acckp, items }) });
      alert("✅ บันทึกสำเร็จ!");
      setAcckp(''); setItems([{ assetId: '', desc: '', qty: '1', unit: 'คัน' }]);
      setView('dash');
    } catch (error) { alert("❌ เกิดข้อผิดพลาด"); }
    finally { setLoadingUpload(false); }
  };

  // แก้ไขจุดนี้: ใส่ useEffect ให้ถูกต้อง
  useEffect(() => {
    if (view === 'dash') {
      fetchSheetData();
    }
  }, [view]);

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 font-sans">
      {/* Mobile Header */}
      <div className="lg:hidden bg-[#1C2434] text-white p-4 flex justify-between items-center sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2 font-black italic text-yellow-400 uppercase">
          <ForkliftIcon className="w-6 h-6" /> JEENREEL
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 bg-slate-800 rounded-lg text-yellow-400">
          {isSidebarOpen ? '✕' : '☰'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 w-full lg:w-72 bg-[#1C2434] text-white p-8 fixed lg:h-full shadow-2xl z-20 h-[calc(100vh-64px)] top-16 lg:top-0`}>
          <div className="hidden lg:flex items-center gap-3 text-2xl font-black italic text-yellow-400 mb-10 border-b border-slate-700 pb-5 uppercase font-sans">
            <ForkliftIcon className="w-10 h-10" /> JEENREEL
          </div>
          <nav className="space-y-4 font-black text-sm uppercase">
            <button onClick={() => { setView('dash'); setIsSidebarOpen(false); }} className={`w-full p-4 rounded-xl text-left transition-all ${view === 'dash' ? 'bg-yellow-400 text-slate-900' : 'text-slate-400 hover:bg-slate-800'}`}>Dashboard</button>
            <button onClick={() => { setView('upload'); setIsSidebarOpen(false); }} className={`w-full p-4 rounded-xl text-left transition-all ${view === 'upload' ? 'bg-yellow-400 text-slate-900' : 'text-slate-400 hover:bg-slate-800'}`}>Upload Data</button>
            {isLoggedIn && (
              <button onClick={() => setIsLoggedIn(false)} className="w-full p-4 rounded-xl text-left text-red-400 hover:bg-red-500/10 mt-10 border border-red-500/20 transition-all">Logout</button>
            )}
          </nav>
        </aside>

        <main className="flex-1 lg:ml-72 p-4 lg:p-10">
          {view === 'dash' ? (
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <h2 className="text-2xl lg:text-4xl font-black italic uppercase border-b-4 lg:border-b-8 border-yellow-400 pb-2">คลังข้อมูล</h2>
                <button onClick={fetchSheetData} className="w-full md:w-auto bg-slate-900 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase hover:bg-yellow-400 transition-all">{loadingData ? "โหลด..." : "🔄 รีเฟรช"}</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {realData.map((group, idx) => (
                  <div key={idx} onClick={() => setSelectedAcckp(group)} className="bg-white p-6 lg:p-8 rounded-3xl lg:rounded-[2.5rem] shadow-lg border-2 border-transparent hover:border-yellow-400 cursor-pointer transition-all active:scale-95 group">
                    <div className="text-[10px] font-black text-slate-400 uppercase mb-1">ACCKP NO.</div>
                    <div className="text-2xl lg:text-3xl font-black text-slate-800 mb-4 group-hover:text-yellow-600 font-mono truncate tracking-tighter">{group.acckp}</div>
                    <div className="flex justify-between items-center border-t pt-4">
                      <span className="text-xs font-bold text-slate-500">Items:</span>
                      <span className="bg-slate-100 px-3 py-1 rounded-full font-black text-xs text-slate-900">{group.items.length}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto">
              {!isLoggedIn ? (
                <div className="bg-white p-8 lg:p-12 rounded-[2rem] lg:rounded-[3rem] shadow-xl border border-slate-100 max-w-md mx-auto text-center mt-10">
                  <h2 className="text-xl lg:text-2xl font-black uppercase italic mb-6">Staff Only</h2>
                  <form onSubmit={handleLogin} className="space-y-4">
                    <input type="text" placeholder="Username" className="w-full p-4 bg-slate-50 border-2 rounded-xl outline-none font-bold" value={userInput.user} onChange={(e) => setUserInput({...userInput, user: e.target.value})} />
                    <input type="password" placeholder="Password" className="w-full p-4 bg-slate-50 border-2 rounded-xl outline-none font-bold" value={userInput.pass} onChange={(e) => setUserInput({...userInput, pass: e.target.value})} />
                    <button type="submit" className="w-full bg-slate-900 text-white p-4 rounded-xl font-black uppercase shadow-lg hover:bg-yellow-400 hover:text-slate-900 transition-all">Login</button>
                  </form>
                </div>
              ) : (
                <div className="bg-white p-6 lg:p-12 rounded-[2rem] lg:rounded-[3rem] shadow-xl border border-slate-100">
                  <h2 className="text-2xl lg:text-3xl font-black italic mb-8 uppercase border-b-4 border-yellow-400 inline-block">บันทึกข้อมูล</h2>
                  <form onSubmit={handleSave} className="space-y-6 lg:space-y-8">
                    <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-100">
                      <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase">เลขที่ ACCKP</label>
                      <input className="w-full md:w-1/2 p-4 border-2 rounded-xl font-black text-xl outline-none" required value={acckp} onChange={(e) => setAcckp(e.target.value)} />
                    </div>
                    {items.map((item, idx) => (
                      <div key={idx} className="flex flex-col gap-4 p-5 bg-white rounded-2xl border-2 border-slate-100 shadow-sm">
                        <input className="w-full p-4 border rounded-xl font-bold bg-slate-50 text-sm" placeholder="Asset ID" value={item.assetId} onChange={(e) => { const n = [...items]; n[idx].assetId = e.target.value; setItems(n); }} required />
                        <input className="w-full p-4 border rounded-xl font-bold bg-slate-50 text-sm" placeholder="ชื่อรายการ" value={item.desc} onChange={(e) => { const n = [...items]; n[idx].desc = e.target.value; setItems(n); }} required />
                        <div className="flex gap-2">
                          <input className="flex-1 p-4 border rounded-xl font-bold bg-slate-50 text-center" type="number" value={item.qty} onChange={(e) => { const n = [...items]; n[idx].qty = e.target.value; setItems(n); }} required />
                          <select className="flex-1 p-4 border rounded-xl font-black bg-slate-50 text-sm" value={item.unit} onChange={(e) => { const n = [...items]; n[idx].unit = e.target.value; setItems(n); }}>
                            <option value="คัน">คัน</option><option value="EA">EA</option><option value="set">SET</option>
                          </select>
                        </div>
                      </div>
                    ))}
                    <button type="button" onClick={() => setItems([...items, { assetId: '', desc: '', qty: '1', unit: 'EA' }])} className="text-[10px] font-black text-slate-400 px-2 uppercase hover:text-yellow-600">+ เพิ่มรายการ</button>
                    <button type="submit" disabled={loadingUpload} className="w-full bg-yellow-400 text-slate-900 p-6 lg:p-8 rounded-[2rem] font-black text-xl lg:text-2xl uppercase shadow-xl hover:scale-[1.02] transition-all">
                      {loadingUpload ? "กำลังบันทึก..." : "ยืนยันการบันทึก ➔"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Modal Details */}
      {selectedAcckp && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-end lg:items-center justify-center p-0 lg:p-4">
          <div className="bg-white w-full max-w-4xl rounded-t-[2rem] lg:rounded-[3rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 lg:p-10 border-b flex justify-between items-center bg-yellow-400 shrink-0">
              <div className="overflow-hidden">
                <div className="text-[10px] font-black uppercase mb-1">รายละเอียดทรัพยสิน</div>
                <div className="text-xl lg:text-3xl font-black italic uppercase font-mono truncate">{selectedAcckp.acckp}</div>
              </div>
              <button onClick={() => setSelectedAcckp(null)} className="bg-slate-900 text-white w-10 h-10 lg:w-12 lg:h-12 rounded-full font-black text-xl hover:rotate-90 transition-all shrink-0">✕</button>
            </div>
            <div className="p-4 lg:p-10 overflow-y-auto grow">
              <div className="overflow-x-auto border lg:border-0 rounded-xl">
                <table className="min-w-full text-left font-sans">
                  <thead>
                    <tr className="text-[10px] font-black uppercase text-slate-400 border-b">
                      <th className="py-4 px-4">Asset ID</th>
                      <th className="py-4 px-4">รายการ</th>
                      <th className="py-4 px-4 text-right">จำนวน</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedAcckp.items.map((it: any, i: number) => (
                      <tr key={i} className="border-b last:border-0 hover:bg-slate-50">
                        <td className="py-4 px-4 font-black text-slate-800 font-mono text-xs lg:text-sm">{it.assetId}</td>
                        <td className="py-4 px-4 font-bold text-slate-600 uppercase text-[10px] lg:text-xs leading-tight">{it.desc}</td>
                        <td className="py-4 px-4 text-right font-black text-lg lg:text-2xl text-yellow-600 italic whitespace-nowrap">{it.qty} {it.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="p-6 bg-slate-50 lg:hidden shrink-0">
              <button onClick={() => setSelectedAcckp(null)} className="w-full bg-slate-900 text-white py-4 rounded-xl font-black uppercase">ปิดหน้าต่าง</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}