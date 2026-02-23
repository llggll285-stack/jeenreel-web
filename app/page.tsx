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

  const [acckp, setAcckp] = useState('');
  const [items, setItems] = useState([{ assetId: '', desc: '', qty: '1', unit: 'คัน' }]);
  const [loadingUpload, setLoadingUpload] = useState(false);

  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzDn1hg52QLMcXJdI5_DBEqH0iiDc-tUwYySWSEsZxhemDOqeQ-Z7CAKXxsZ_z6RBY22w/exec";

  // เช็ครหัสผ่าน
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

  useEffect(() => {
    if (view === 'dash') fetchSheetData();
  }, [view]);

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 font-sans">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-72 bg-[#1C2434] text-white p-8 fixed h-full shadow-2xl z-20">
          <div className="flex items-center gap-3 text-2xl font-black italic text-yellow-400 mb-10 border-b border-slate-700 pb-5 uppercase tracking-tighter">
            <ForkliftIcon className="w-10 h-10" /> JEENREEL
          </div>
          <nav className="space-y-4 font-black text-sm uppercase">
            <button onClick={() => setView('dash')} className={`w-full p-4 rounded-xl text-left transition-all ${view === 'dash' ? 'bg-yellow-400 text-slate-900 shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>Dashboard</button>
            <button onClick={() => setView('upload')} className={`w-full p-4 rounded-xl text-left transition-all ${view === 'upload' ? 'bg-yellow-400 text-slate-900 shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>Upload Data</button>
            {isLoggedIn && (
              <button onClick={() => setIsLoggedIn(false)} className="w-full p-4 rounded-xl text-left text-red-400 hover:bg-red-500/10 mt-10 transition-all border border-red-500/20">Lock System</button>
            )}
          </nav>
        </aside>

        <main className="flex-1 ml-72 p-10">
          {view === 'dash' ? (
            /* --- DASHBOARD: ใครก็ดูได้ --- */
            <div className="max-w-6xl mx-auto">
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-4xl font-black italic uppercase border-b-8 border-yellow-400 inline-block pb-2 tracking-tighter">คลังข้อมูลซาก</h2>
                <button onClick={fetchSheetData} className="bg-slate-900 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase hover:bg-yellow-400">{loadingData ? "โหลด..." : "🔄 รีเฟรช"}</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {realData.map((group, idx) => (
                  <div key={idx} onClick={() => setSelectedAcckp(group)} className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-transparent hover:border-yellow-400 cursor-pointer transition-all hover:scale-[1.03] group">
                    <div className="text-[10px] font-black text-slate-400 uppercase mb-2">ACCKP Number</div>
                    <div className="text-3xl font-black text-slate-800 mb-4 group-hover:text-yellow-600 font-mono tracking-tighter">{group.acckp}</div>
                    <div className="flex justify-between items-center border-t pt-4">
                      <span className="text-xs font-bold text-slate-500 uppercase">Records:</span>
                      <span className="bg-slate-100 px-3 py-1 rounded-full font-black text-slate-900">{group.items.length} รายการ</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* --- UPLOAD: ต้องล็อกอินถึงจะเห็นช่องกรอก --- */
            <div className="max-w-5xl mx-auto">
              {!isLoggedIn ? (
                /* หน้า Login (เฉพาะส่วนอัปโหลด) */
                <div className="bg-white p-12 rounded-[3rem] shadow-2xl border border-slate-100 max-w-md mx-auto text-center mt-20">
                  <div className="bg-yellow-400 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <ForkliftIcon className="w-12 h-12 text-slate-900" />
                  </div>
                  <h2 className="text-2xl font-black uppercase italic mb-6">Staff Authentication</h2>
                  <form onSubmit={handleLogin} className="space-y-4">
                    <input 
                      type="text" placeholder="Admin Username" 
                      className="w-full p-5 bg-slate-50 border-2 rounded-2xl outline-none focus:border-yellow-400 font-bold"
                      value={userInput.user} onChange={(e) => setUserInput({...userInput, user: e.target.value})}
                    />
                    <input 
                      type="password" placeholder="Admin Password" 
                      className="w-full p-5 bg-slate-50 border-2 rounded-2xl outline-none focus:border-yellow-400 font-bold"
                      value={userInput.pass} onChange={(e) => setUserInput({...userInput, pass: e.target.value})}
                    />
                    <button type="submit" className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black uppercase hover:bg-yellow-400 hover:text-slate-900 transition-all shadow-xl">
                      Unlock Upload ➔
                    </button>
                  </form>
                </div>
              ) : (
                /* ฟอร์มกรอกข้อมูล (โชว์เมื่อล็อกอินแล้ว) */
                <div className="bg-white p-12 rounded-[3rem] shadow-2xl border border-slate-100 animate-in fade-in duration-500">
                  <h2 className="text-3xl font-black italic mb-8 uppercase border-b-4 border-yellow-400 inline-block">บันทึกข้อมูลซากใหม่</h2>
                  <form onSubmit={handleSave} className="space-y-8">
                    <div className="bg-slate-50 p-8 rounded-[2rem] border-2 border-slate-100 shadow-inner">
                      <label className="block text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest">เลขที่ ACCKP</label>
                      <input className="w-full md:w-1/2 p-5 border-2 rounded-2xl font-black text-2xl outline-none" placeholder="6705/043" required value={acckp} onChange={(e) => setAcckp(e.target.value)} />
                    </div>
                    {items.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-4 p-5 bg-white rounded-[1.5rem] border-2 border-slate-100 items-center">
                        <input className="col-span-3 p-4 border rounded-xl font-bold bg-slate-50 text-sm" placeholder="Asset ID" value={item.assetId} onChange={(e) => { const n = [...items]; n[idx].assetId = e.target.value; setItems(n); }} required />
                        <input className="col-span-5 p-4 border rounded-xl font-bold bg-slate-50 text-sm" placeholder="ชื่อรายการ" value={item.desc} onChange={(e) => { const n = [...items]; n[idx].desc = e.target.value; setItems(n); }} required />
                        <input className="col-span-2 p-4 border rounded-xl font-bold bg-slate-50 text-center" type="number" value={item.qty} onChange={(e) => { const n = [...items]; n[idx].qty = e.target.value; setItems(n); }} required />
                        <select className="col-span-2 p-4 border rounded-xl font-black bg-slate-50 text-sm" value={item.unit} onChange={(e) => { const n = [...items]; n[idx].unit = e.target.value; setItems(n); }}>
                          <option value="คัน">คัน</option><option value="EA">EA</option><option value="set">SET</option>
                        </select>
                      </div>
                    ))}
                    <button type="button" onClick={() => setItems([...items, { assetId: '', desc: '', qty: '1', unit: 'EA' }])} className="text-[10px] font-black text-slate-400 px-2 uppercase hover:text-yellow-600">+ เพิ่มรายการทรัพย์สิน</button>
                    <button type="submit" disabled={loadingUpload} className="w-full bg-yellow-400 text-slate-900 p-8 rounded-[2.5rem] font-black text-2xl uppercase shadow-2xl mt-10 shadow-yellow-200/50">
                      {loadingUpload ? "กำลังบันทึก..." : "ยืนยันการบันทึกข้อมูล ➔"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Modal รายละเอียด (โชว์สาธารณะเหมือน Dashboard) */}
      {selectedAcckp && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="p-10 border-b flex justify-between items-center bg-yellow-400 text-slate-900">
              <div>
                <div className="text-[10px] font-black uppercase mb-1">รายละเอียดทรัพยสิน</div>
                <div className="text-3xl font-black italic uppercase font-mono">{selectedAcckp.acckp}</div>
              </div>
              <button onClick={() => setSelectedAcckp(null)} className="bg-slate-900 text-white w-12 h-12 rounded-full font-black text-xl hover:rotate-90 transition-all shadow-lg">✕</button>
            </div>
            <div className="p-10 max-h-[60vh] overflow-y-auto font-sans">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black uppercase text-slate-400 border-b">
                    <th className="py-4">Asset ID</th><th className="py-4">รายการ</th><th className="py-4 text-right">จำนวน</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedAcckp.items.map((it: any, i: number) => (
                    <tr key={i} className="border-b last:border-0 hover:bg-slate-50 transition-colors">
                      <td className="py-6 font-black text-slate-800 font-mono">{it.assetId}</td>
                      <td className="py-6 font-bold text-slate-600 uppercase text-xs leading-tight">{it.desc}</td>
                      <td className="py-6 text-right font-black text-2xl text-yellow-600 italic tracking-tighter">{it.qty} {it.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-8 bg-slate-50 text-center">
              <button onClick={() => setSelectedAcckp(null)} className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs hover:bg-yellow-400 hover:text-slate-900 transition-all">ปิดหน้าต่าง</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}