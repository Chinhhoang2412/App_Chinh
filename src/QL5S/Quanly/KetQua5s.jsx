import React, { useState, useEffect } from 'react';

const ADMIN_ID = "ADMIN"; 
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

// ============================================================================
// CÁC COMPONENT BIỂU ĐỒ TÙY CHỈNH
// ============================================================================

const TailwindStackedBar = ({ data }) => {
  if (!data || data.length === 0) return <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">Chưa có dữ liệu</div>;
  const max = Math.max(...data.map(d => (d.ok || 0) + (d.ng || 0))) * 1.2 || 1;
  return (
    <div className="w-full h-full flex flex-col min-h-0">
      <div className="flex-1 flex items-end justify-between gap-1 border-b border-slate-200 pb-1 px-1 min-h-0 mt-4 overflow-x-auto">
        {data.map((d, i) => {
          const total = (d.ok || 0) + (d.ng || 0);
          const okPct = total > 0 ? (d.ok / total) * 100 : 0;
          const ngPct = total > 0 ? (d.ng / total) * 100 : 0;
          const heightPct = (total / max) * 100;
          return (
            <div key={i} className="flex-1 flex flex-col items-center group cursor-pointer h-full justify-end min-h-0 relative min-w-[30px]">
              <div className="absolute -top-7 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all duration-300 pointer-events-none z-10 shadow-lg whitespace-nowrap">Tổng: {total}</div>
              <div className="w-full max-w-[32px] rounded-t-sm flex flex-col justify-end overflow-hidden shadow-sm transition-all duration-500 min-h-0 group-hover:brightness-110" style={{height: `${heightPct}%`}}>
                <div className="bg-gradient-to-t from-red-500 to-red-400 w-full flex items-center justify-center text-[9px] text-slate-900 font-bold animate-alert-red" style={{height: `${ngPct}%`}}>{d.ng > 0 ? d.ng : ''}</div>
                <div className="bg-gradient-to-t from-emerald-600 to-emerald-400 w-full flex items-center justify-center text-[9px] text-slate-900 font-bold" style={{height: `${okPct}%`}}>{d.ok > 0 ? d.ok : ''}</div>
              </div>
              <span className="text-[9px] font-semibold text-slate-600 mt-1.5 text-center truncate w-full">{d.name}</span>
            </div>
          )
        })}
      </div>
      <div className="flex justify-center gap-4 mt-1 text-[9px] font-medium text-slate-500 shrink-0">
        <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-[3px]"></div> OK / Đạt</div>
        <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-gradient-to-t from-red-500 to-red-400 rounded-[3px]"></div> NG / Lỗi</div>
      </div>
    </div>
  )
}

const TailwindCompareBar = ({ data, label1 = "QL", label2 = "NV", key1 = "ql", key2 = "nv" }) => {
  if (!data || data.length === 0) return <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">Chưa có dữ liệu</div>;
  
  let max = 1;
  data.forEach(d => {
     const k1Total = d[key1]?.total ?? ((d[key1]?.ok || 0) + (d[key1]?.ng || 0));
     const k2Total = d[key2]?.total ?? ((d[key2]?.ok || 0) + (d[key2]?.ng || 0));
     const k1Max = Math.max(k1Total, (d[key1]?.ok || 0) + (d[key1]?.ng || 0));
     const k2Max = Math.max(k2Total, (d[key2]?.ok || 0) + (d[key2]?.ng || 0));
     if (k1Max > max) max = k1Max;
     if (k2Max > max) max = k2Max;
  });
  max = max * 1.2;

  const renderNestedBar = (itemData, label) => {
    const ok = itemData?.ok || 0;
    const ng = itemData?.ng || 0;
    const total = itemData?.total ?? (ok + ng); 
    
    const totalHeightPct = (total / max) * 100;
    const stackedTotal = ok + ng;
    const stackedHeightPct = (stackedTotal / max) * 100;
    
    const okPct = stackedTotal > 0 ? (ok / stackedTotal) * 100 : 0;
    const ngPct = stackedTotal > 0 ? (ng / stackedTotal) * 100 : 0;

    return (
      <div className="flex-1 flex flex-col items-center group cursor-pointer h-full justify-end min-h-0 relative">
        <div className="absolute -top-11 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all duration-300 pointer-events-none z-30 shadow-lg whitespace-nowrap text-center leading-relaxed">
          <span className="font-bold text-blue-300">{label}</span><br/>
          Tổng: {total}<br/>
          Đạt (OK): {ok} | Lỗi (NG): {ng}
        </div>

        <div className="w-full max-w-[40px] h-full relative flex items-end justify-center">
          {total > 0 && (
            <div 
              className="absolute w-full flex justify-center z-10 transition-all duration-500 pointer-events-none" 
              style={{ bottom: `${totalHeightPct}%`, marginBottom: '4px' }}
            >
              <span className="text-[10px] text-slate-700 font-bold">{total}</span>
            </div>
          )}

          <div 
            className="absolute bottom-0 w-full flex flex-col justify-end overflow-hidden transition-all duration-500 z-0 rounded-t-[2px]" 
            style={{ height: `${stackedHeightPct}%` }}
          >
            <div className="w-full flex items-center justify-center text-[10px] text-slate-900 font-bold bg-gradient-to-t from-red-500 to-red-400 animate-alert-red" style={{height: `${ngPct}%`}}>{ng > 0 ? ng : ''}</div>
            <div className="w-full flex items-center justify-center text-[10px] text-slate-900 font-bold bg-gradient-to-t from-emerald-600 to-emerald-400" style={{height: `${okPct}%`}}>{ok > 0 ? ok : ''}</div>
          </div>

          <div 
            className="absolute bottom-0 w-full border-[1.5px] border-slate-500 bg-transparent rounded-t-[3px] transition-all duration-500 z-20 pointer-events-none" 
            style={{ height: `${totalHeightPct}%` }}
          ></div>
        </div>
        
        <span className="text-[9px] font-semibold text-slate-500 mt-1.5 whitespace-nowrap">{label}</span>
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col min-h-0">
      <div className="flex-1 flex justify-around items-end gap-2 border-b border-slate-200 pb-1 px-2 min-h-0 mt-5 overflow-x-auto">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center h-full min-h-0 min-w-[90px] max-w-[140px]">
            <div className="flex-1 flex justify-center items-end gap-1.5 w-full h-full pb-0.5">
                {renderNestedBar(d[key1], label1)}
                {renderNestedBar(d[key2], label2)}
            </div>
            <span className="text-[10px] font-bold text-slate-700 mt-1.5 text-center truncate w-full">{d.name}</span>
          </div>
        ))}
      </div>
      
      <div className="flex justify-center gap-4 mt-2 text-[9px] font-medium text-slate-500 flex-wrap shrink-0">
        <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 border-[1.5px] border-slate-500 bg-transparent rounded-sm"></div> Tổng</div>
        <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-[2px]"></div> Đạt (OK)</div>
        <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-gradient-to-t from-red-500 to-red-400 rounded-[2px]"></div> Lỗi (NG)</div>
      </div>
    </div>
  )
}

const TailwindSimpleBar = ({ data, labelDesc = "", staticTarget }) => {
  if (!data || data.length === 0) return <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">Chưa có dữ liệu</div>;
  
  const max = Math.max(...data.map(d => d.value), staticTarget || 0) * 1.2 || 1;
  
  return (
    <div className="w-full h-full flex flex-col min-h-0">
      <div className="flex-1 flex items-end justify-between gap-1.5 border-b border-slate-200 pb-1 px-1 min-h-0 mt-5 overflow-x-auto overflow-y-hidden snap-x custom-scrollbar relative">
        {data.map((d, i) => {
          const heightPct = (d.value / max) * 100;
          const targetHeightPct = staticTarget !== undefined ? (staticTarget / max) * 100 : 0;
          
          const colorClasses = d.isOk 
              ? "from-emerald-600 to-emerald-400" 
              : "from-red-500 to-red-400 animate-alert-red";

          return (
            <div key={i} className="flex-1 flex flex-col items-center group cursor-pointer h-full justify-end min-h-0 relative min-w-[45px] snap-center">
              
              <div className="absolute -top-7 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all duration-300 pointer-events-none z-30 shadow-lg whitespace-nowrap">
                {staticTarget !== undefined ? `Thực tế: ${d.value} | Target: ${staticTarget}` : d.value}
              </div>
              
              {/* Đã chỉnh sửa: Dùng position relative và hiện số đen trên đỉnh cột */}
              <div className={`w-full max-w-[32px] bg-gradient-to-t ${colorClasses} rounded-t-md transition-all duration-500 shadow-sm relative z-10 group-hover:brightness-110`} style={{height: `${heightPct}%`}}>
                <span className="absolute -top-4 w-full text-center text-[9px] font-bold text-slate-800">{d.value}</span>
              </div>

              {staticTarget !== undefined && (
                <>
                  <div 
                    className="absolute w-2.5 h-2.5 bg-purple-600 rounded-full z-20 shadow-[0_0_0_2px_white] pointer-events-none"
                    style={{ bottom: `calc(${targetHeightPct}% - 5px)` }}
                  ></div>

                  {i < data.length - 1 && (
                    <svg className="absolute top-0 left-[50%] w-full h-full pointer-events-none z-0 overflow-visible">
                       <line 
                         x1="0" y1={`${100 - targetHeightPct}%`} 
                         x2="100%" y2={`${100 - targetHeightPct}%`} 
                         stroke="#9333ea" 
                         strokeWidth="2" 
                       />
                    </svg>
                  )}
                </>
              )}

              <span className="text-[9px] font-semibold text-slate-600 mt-1.5 text-center truncate w-full px-1" title={d.name}>{d.name}</span>
              {d.desc && <span className="text-[8px] font-medium text-slate-400 text-center truncate w-full px-1" title={d.desc}>{d.desc}</span>}
            </div>
          )
        })}
      </div>
      <div className="flex justify-center gap-4 mt-1 text-[9px] font-medium text-slate-500 shrink-0">
        {staticTarget !== undefined && (
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-[2px] bg-purple-600 relative flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-purple-600 rounded-full absolute"></div>
            </div> 
            Target ({staticTarget})
          </div>
        )}
        <div className="flex items-center gap-1.5"><div className={`w-2.5 h-2.5 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-[3px]`}></div> Tốt / Đạt </div>
        <div className="flex items-center gap-1.5"><div className={`w-2.5 h-2.5 bg-gradient-to-t from-red-500 to-red-400 rounded-[3px]`}></div> Cần Cải Thiện </div>
      </div>
    </div>
  )
}

const TailwindTargetBar = ({ data }) => {
  if (!data || data.length === 0) return <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">Chưa có dữ liệu</div>;
  
  const max = Math.max(...data.map(d => Math.max(d.value, d.target || 0))) * 1.2 || 1;

  return (
    <div className="w-full h-full flex flex-col min-h-0">
      <div className="flex-1 flex items-end justify-around gap-2 border-b border-slate-200 pb-1 px-1 min-h-0 mt-6 relative overflow-visible">
        {data.map((d, i) => {
          const heightPct = (d.value / max) * 100;
          const targetHeightPct = (d.target / max) * 100;
          
          const barColor = d.isOk ? "from-emerald-600 to-emerald-400" : "from-red-500 to-red-400 animate-alert-red";

          return (
            <div key={i} className="flex-1 flex flex-col items-center group cursor-pointer h-full justify-end relative min-w-[40px]">
              
              <div className="absolute -top-8 bg-slate-800 text-white text-[9px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-all z-30 shadow-lg whitespace-nowrap">
                Thực tế: <b>{d.value}</b> | Mục tiêu: <b>{d.target}</b>
              </div>

              <div className={`w-full max-w-[30px] bg-gradient-to-t ${barColor} rounded-t-sm transition-all duration-500 shadow-sm relative z-0`} style={{ height: `${heightPct}%` }}>
                <span className="absolute -top-4 w-full text-center text-[9px] font-bold text-slate-700">{d.value}</span>
              </div>

              <div 
                className="absolute w-2.5 h-2.5 bg-purple-600 rounded-full z-20 shadow-[0_0_0_2px_white] pointer-events-none"
                style={{ bottom: `calc(${targetHeightPct}% - 5px)` }}
              ></div>

              {i < data.length - 1 && (
                <svg className="absolute top-0 left-[50%] w-full h-full pointer-events-none z-10 overflow-visible">
                   <line 
                     x1="0" y1={`${100 - targetHeightPct}%`} 
                     x2="100%" y2={`${100 - (data[i+1].target / max * 100)}%`} 
                     stroke="#9333ea" 
                     strokeWidth="2" 
                   />
                </svg>
              )}

              <span className="text-[9px] font-semibold text-slate-600 mt-2">{d.name}</span>
            </div>
          )
        })}
      </div>
      <div className="flex justify-center gap-4 mt-1 text-[9px] font-medium text-slate-500 shrink-0">
         <div className="flex items-center gap-1.5">
           <div className="w-4 h-[2px] bg-purple-600 relative flex items-center justify-center">
             <div className="w-1.5 h-1.5 bg-purple-600 rounded-full absolute"></div>
           </div> 
           Target (-1%)
         </div>
         <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-sm"></div> Đạt</div>
         <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-gradient-to-t from-red-500 to-red-400 rounded-sm"></div> Chưa đạt</div>
      </div>
    </div>
  )
}

// ============================================================================
// COMPONENT CHÍNH: KETQUA5S
// ============================================================================

const KetQua5s = ({ onBack, onViewDetails }) => {
  const getInitialFilters = () => {
    const today = new Date();
    const endStr = today.toISOString().split('T')[0];
    
    const startDate = new Date();
    startDate.setMonth(today.getMonth() - 2); 
    startDate.setDate(1); 
    const startStr = startDate.toISOString().split('T')[0];

    let defaultBoPhan = "";
    const empString = localStorage.getItem('employee');
    if (empString) {
      try {
        const empData = JSON.parse(empString);
        defaultBoPhan = (empData.ma_nv || empData.manv) === ADMIN_ID ? "Cải tiến" : (empData.bo_phan || empData.phong_ban || "");
      } catch (e) { console.error(e); }
    }
    
    return { tu_ngay: startStr, den_ngay: endStr, bo_phan: defaultBoPhan };
  };

  const [filters, setFilters] = useState(getInitialFilters);
  const [errorAuth, setErrorAuth] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0); 
  
  const [data, setData] = useState({ 
      bd_diem_5s: [], bd_1: [], bd_2: [], bd_3: [], bd_4: [], bd_5: [], bd_7: [], bd_8: [], bd_9: [] 
  }); 

  const [bd6FullData, setBd6FullData] = useState({}); 
  const [availableChunks, setAvailableChunks] = useState([]); 
  const [selectedBd6Chunk, setSelectedBd6Chunk] = useState(""); 

  const getMonthlyChunks = (fromStr, toStr) => {
    if (!fromStr || !toStr) return [];
    const start = new Date(fromStr);
    const end = new Date(toStr);
    
    if (start > end) return [];

    const chunks = [];
    let current = new Date(start);

    while (current <= end) {
       const y = current.getFullYear();
       const m = current.getMonth(); 

       const chunkStart = new Date(current);
       const lastDayOfMonth = new Date(y, m + 1, 0);
       const chunkEnd = lastDayOfMonth < end ? lastDayOfMonth : end;

       const format = (d) => {
          const yy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, '0');
          const dd = String(d.getDate()).padStart(2, '0');
          return `${yy}-${mm}-${dd}`;
       };

       chunks.push({
          label: `T${m + 1}/${y.toString().slice(-2)}`, 
          tu_ngay: format(chunkStart),
          den_ngay: format(chunkEnd),
          key: `${y}-${m + 1}`
       });
       
       current = new Date(y, m + 1, 1);
    }
    return chunks;
  }

  useEffect(() => {
    if (!filters.bo_phan) setErrorAuth("Không tìm thấy thông tin bộ phận! Vui lòng đăng nhập lại.");
  }, [filters.bo_phan]);

  const fetchData = async () => {
    if (!filters.bo_phan || !filters.tu_ngay || !filters.den_ngay) return;
    
    const monthChunks = getMonthlyChunks(filters.tu_ngay, filters.den_ngay);
    
    if (monthChunks.length === 0) {
       setErrorAuth("Khoảng thời gian không hợp lệ. Vui lòng chọn lại!");
       return;
    } else {
       setErrorAuth("");
    }

    setLoading(true); setProgress(0);
    try {
      const chunkDataArray = [];
      let completed = 0;

      for (const chunk of monthChunks) {
        const callApi = async (methodName) => {
          try {
            const response = await fetch(`https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.bieudo_5s.${methodName}?tu_ngay=${chunk.tu_ngay}&den_ngay=${chunk.den_ngay}&bo_phan=${filters.bo_phan}`, {
              method: 'GET',
              headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' }
            });
            if (!response.ok) return null;
            return (await response.json()).message;
          } catch (err) { return null; }
        };

        const [r1, r2, r3, r4, r5, r6, r7, r9] = await Promise.all([
          callApi('bd_1'), callApi('bd_2'), callApi('bd_3'), callApi('bd_4'), callApi('bd_5'), callApi('bd_6'), callApi('bd_7'), callApi('bd_9')
        ]);

        chunkDataArray.push({ label: chunk.label, chunkKey: chunk.key, r1, r2, r3, r4, r5, r6, r7, r9 });
        completed++; setProgress(Math.round((completed / monthChunks.length) * 100)); 
      }

      const res8 = await fetch(`https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.bieudo_5s.bd_8_them?bo_phan=${filters.bo_phan}`, {
        method: 'GET',
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' }
      });
      const result8 = res8.ok ? await res8.json() : null;
      const history8 = result8?.message?.data || [];
      
      history8.sort((a, b) => new Date(a.ngay_chot_so) - new Date(b.ngay_chot_so));

      let currentTarget = 0;
      let isFirstValidMonth = true;

      const processedTargetData = monthChunks.map((chunk, idx) => {
        const chunkEndDt = new Date(chunk.den_ngay);
        let actualValue = 0;
        let found = false;

        for (let i = history8.length - 1; i >= 0; i--) {
           if (new Date(history8[i].ngay_chot_so) <= chunkEndDt) {
              actualValue = history8[i].tong_tg;
              found = true;
              break;
           }
        }

        if (!found && history8.length > 0) {
           actualValue = history8[0].tg_truoc || 0; 
        }

        const labelParts = chunk.label.split('/'); 
        const month = parseInt(labelParts[0].replace('T', ''), 10); 
        const shortYear = parseInt(labelParts[1], 10); 

        if (shortYear < 26 || (shortYear === 26 && month < 5)) {
            return {
                name: chunk.label,
                value: 0,
                target: 0,
                isOk: true
            };
        }

        if (isFirstValidMonth) {
           currentTarget = actualValue; 
           isFirstValidMonth = false;
        } else {
           currentTarget = currentTarget * 0.99; 
        }

        return {
          name: chunk.label,
          value: actualValue, 
          target: Math.round(currentTarget),
          isOk: actualValue <= currentTarget
        };
      });

      const newBd6Full = {};
      const newAvailableChunks = [];
      
      chunkDataArray.forEach(d => {
        newAvailableChunks.push({ key: d.chunkKey, label: `Tháng ${d.label.replace('T', '')}` });
        
        const empList = d.r6?.data || [];
        newBd6Full[d.chunkKey] = empList.map(emp => {
          const nameParts = (emp.ten_nv || '').trim().split(' ');
          const shortName = nameParts.length >= 2 ? nameParts.slice(-2).join(' ') : (emp.ten_nv || '---');
          const diem = emp.diem_tb || 0;
          return {
             name: shortName,
             value: diem,
             desc: emp.ten_nv || '---',
             isOk: diem >= 4.0
          };
        });
      });

      setData({
        bd_diem_5s: chunkDataArray.map(d => {
            let score = 0;
            let isOk = true;
            
            const allDepts = d.r9?.data || (Array.isArray(d.r9) ? d.r9 : []);
            if (allDepts.length > 0) {
                const dept = allDepts.find(deptItem => deptItem.name === filters.bo_phan || deptItem.bo_phan === filters.bo_phan);
                if (dept) {
                    score = dept.value || 0;
                    isOk = dept.isOk ?? (score >= 4.0);
                }
            } else if (d.r9 && typeof d.r9 === 'object') {
                score = d.r9.value || d.r9.diem_5s || 0;
                isOk = d.r9.isOk ?? (score >= 4.0);
            }

            return { name: d.label, value: score, isOk: isOk };
        }),
        bd_1: chunkDataArray.map(d => {
            const ql_ok = d.r1?.vd_5s?.ok || 0;
            const ql_ng = d.r1?.vd_5s?.ng || 0;
            const nv_ok = d.r1?.tong_ok || 0;
            const nv_ng = d.r1?.tong_ng || 0;
            return { name: d.label, ok: ql_ok + nv_ok, ng: ql_ng + nv_ng };
        }),
        bd_2: chunkDataArray.map(d => ({ name: d.label, nv: { ok: d.r2?.sl_dung_han_nv || 0, ng: d.r2?.sl_tre_nv || 0 }, ql: { ok: d.r2?.tong_so_dung_han_qly || 0, ng: d.r2?.tong_so_tre_han_qly || 0 } })),
        bd_3: chunkDataArray.map(d => ({ name: d.label, nv: { ok: d.r3?.nv_ok || 0, ng: d.r3?.nv_ng || 0 }, ql: { ok: d.r3?.Qly_ok || 0, ng: d.r3?.Qly_ng || 0 } })),
        bd_4: chunkDataArray.map(d => ({ name: d.label, nv: { ok: d.r4?.nhan_vien_phan_hoi?.ok || 0, ng: d.r4?.nhan_vien_phan_hoi?.ng || 0 }, ql: { ok: d.r4?.quan_ly_danh_gia?.ok || 0, ng: d.r4?.quan_ly_danh_gia?.ng || 0 } })),
        bd_5: chunkDataArray.map(d => ({ name: d.label, nv: { ok: d.r5?.diem_danh_nv_ok || 0, ng: d.r5?.diem_danh_nv_ng || 0 }, ql: { ok: d.r5?.qly_diem_danh_ok || 0, ng: d.r5?.qly_diem_danh_ng || 0 } })),
        bd_7: chunkDataArray.map(d => {
            const labelParts = d.label.split('/'); 
            const month = parseInt(labelParts[0].replace('T', ''), 10); 
            const shortYear = parseInt(labelParts[1], 10); 

            let finalValue = d.r7 || 0;

            if (shortYear < 26 || (shortYear === 26 && month < 5)) {
                finalValue = 0;
            }

            return { 
                name: d.label, 
                value: finalValue, 
                isOk: true 
            };
        }),
        bd_9: processedTargetData
      });
      
      setAvailableChunks(newAvailableChunks);
      if (newAvailableChunks.length > 0) setSelectedBd6Chunk(newAvailableChunks[newAvailableChunks.length - 1].key);
      
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [filters.tu_ngay, filters.den_ngay, filters.bo_phan]);

  const charts = [
    { id: 'bd_diem_5s', title: 'Biểu đồ điểm 5S', component: <TailwindSimpleBar data={data.bd_diem_5s} staticTarget={4} /> },
    { id: 'bd_1', title: 'Tổng hợp vấn đề tồn tại', component: <TailwindStackedBar data={data.bd_1} /> },
    { id: 'bd_2', title: 'Vấn đề xử lý chậm', component: <TailwindCompareBar data={data.bd_2} label1="QL" label2="NV" /> },
    { id: 'bd_3', title: 'Hài lòng nhân viên', component: <TailwindCompareBar data={data.bd_3} label1="QL" label2="NV" /> },
    { id: 'bd_4', title: 'Đánh giá phản hồi', component: <TailwindCompareBar data={data.bd_4} label1="QL" label2="NV" /> },
    { id: 'bd_5', title: 'Đánh giá hằng ngày', component: <TailwindCompareBar data={data.bd_5} label1="QL" label2="NV" /> },
    { id: 'bd_6', title: 'Đánh giá xếp hạng cá nhân', component: <TailwindSimpleBar data={bd6FullData[selectedBd6Chunk] || []} /> },
    { id: 'bd_7', title: 'Item 5S', component: <TailwindSimpleBar data={data.bd_7} /> },
    { id: 'bd_8', title: 'Tổng Thời Gian Cải Tiến', component: <TailwindTargetBar data={data.bd_9} /> },
  ];

  return (
    <div className="h-[calc(100vh-80px)] w-full bg-slate-50 p-2 md:p-3 flex flex-col font-sans overflow-hidden relative">
      
      {errorAuth && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-2 mb-2 rounded-lg text-xs shrink-0 flex items-center gap-2 shadow-sm">
          <span className="font-bold">⚠️ Lỗi:</span> {errorAuth}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] p-2 mb-3 flex items-center justify-between border border-slate-100 shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="flex items-center justify-center w-8 h-8 text-slate-500 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 rounded-lg transition-colors border border-slate-100">
            ←
          </button>
          <div className="border-l-2 border-blue-500 pl-3 flex items-center gap-3">
            <div>
              <h2 className="text-[13px] uppercase tracking-wider font-bold text-slate-800 leading-tight">Dashboard Trend</h2>
              <p className="text-[10px] text-slate-400 font-medium">Báo cáo: {filters.bo_phan}</p>
            </div>
            {loading && <span className="text-xs text-blue-500 font-semibold bg-blue-50 px-2 py-0.5 rounded-full animate-pulse">Đang tải {progress}%</span>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 gap-2">
            <div className="flex items-center gap-1">
               <span className="text-[10px] text-slate-500 font-semibold">Từ:</span>
               <input 
                 type="date" 
                 value={filters.tu_ngay} 
                 onChange={e => setFilters({...filters, tu_ngay: e.target.value})} 
                 className="text-xs bg-transparent text-slate-700 font-medium outline-none cursor-pointer"
               />
            </div>
            <div className="w-px h-4 bg-slate-300"></div>
            <div className="flex items-center gap-1">
               <span className="text-[10px] text-slate-500 font-semibold">Đến:</span>
               <input 
                 type="date" 
                 value={filters.den_ngay} 
                 onChange={e => setFilters({...filters, den_ngay: e.target.value})} 
                 className="text-xs bg-transparent text-slate-700 font-medium outline-none cursor-pointer"
               />
            </div>
          </div>
          
          <button onClick={onViewDetails} className="bg-gradient-to-r from-blue-600 to-indigo-500 hover:from-blue-700 hover:to-indigo-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center gap-1">
            Xem chi tiết <span>→</span>
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 md:grid-rows-3 gap-3 min-h-0 overflow-y-auto md:overflow-hidden pb-4 md:pb-0">
        {charts.map((item, idx) => (
          <div key={idx} className="bg-white p-2 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.08)] border border-slate-100 flex flex-col min-h-[220px] md:min-h-0 relative overflow-hidden group/card hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300">
            
            <div className="flex items-center justify-between mb-1 shrink-0 px-1 relative z-10">
              <h3 className={`text-[10px] uppercase tracking-wider font-bold text-slate-500 ${(item.id === 'bd_6' || item.headerControl) ? '' : 'w-full text-center'}`}>
                {item.title}
              </h3>
              
              {item.id === 'bd_6' && (
                <select 
                  value={selectedBd6Chunk}
                  onChange={(e) => setSelectedBd6Chunk(e.target.value)}
                  className="text-[9px] border border-indigo-200 rounded px-1.5 py-0.5 bg-indigo-50/50 text-indigo-700 font-bold cursor-pointer focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200 transition-colors"
                >
                  {availableChunks.map(c => (
                    <option key={c.key} value={c.key}>{c.label}</option>
                  ))}
                </select>
              )}
              {item.headerControl && item.headerControl}
            </div>

            <div className="flex-1 w-full min-h-0">{item.component}</div>
          </div>
        ))}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

        @keyframes alert-red {
          0%, 100% { filter: brightness(1) saturate(1); }
          50% { filter: brightness(1.3) saturate(1.5) contrast(1.5); }
        }
        .animate-alert-red {
          animation: alert-red 0.8s ease-in-out infinite;
        }
      `}} />
    </div>
  );
};

export default KetQua5s;