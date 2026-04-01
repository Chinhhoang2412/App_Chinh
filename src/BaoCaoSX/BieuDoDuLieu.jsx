import React, { useState, useEffect } from "react";

// --- IMPORT CÁC COMPONENT ---
// (Giữ nguyên các import cũ của bạn ở đây)
import Maychaysx from "./Bieudo/Kehoachsx/Maychaysx";
import Maychaysxmodel from "./Bieudo/Kehoachsx/Maychaysxmodel";
import Kehoach from "./Bieudo/Kehoachsx/Kehoach";
import Kehoachmodel from "./Bieudo/Kehoachsx/Kehoachmodel";
import FiveS from "./Bieudo/Antoan/5s";
import FiveSModel from "./Bieudo/Antoan/5smodel";
import Pccc from "./Bieudo/Antoan/Pccc";
import PcccModel from "./Bieudo/Antoan/Pcccmodel";
import Antoan from "./Bieudo/Antoan/Antoan";
import AntoanModel from "./Bieudo/Antoan/Antoanmodel";
import Kythuat from "./Bieudo/Nhansu/Kythuat";
import KythuatModel from "./Bieudo/Nhansu/Kythuatmodel";
import Sanxuat, { SanxuatModel } from "./Bieudo/Nhansu/Sanxuat";
import Qc_B, { Qc_B_Model } from "./Bieudo/Chatluong/Qc_B";
import Claim_B, { Claim_B_Model } from "./Bieudo/Chatluong/Claim_B";
import Phatsinh_B, { Phatsinh_B_Model } from "./Bieudo/Chatluong/Phatsinh_B";
import Hangthieu_B, { Hangthieu_B_Model } from "./Bieudo/Chatluong/Hangthieu_B";
import Qc_C, { Qc_C_Model } from "./Bieudo/Chatluong/Qc_C";
import Claim_C, { Claim_C_Model } from "./Bieudo/Chatluong/Claim_C";
import Phatsinh_C, { Phatsinh_C_Model } from "./Bieudo/Chatluong/Phatsinh_C";
import Hangthieu_C, { Hangthieu_C_Model } from "./Bieudo/Chatluong/Hangthieu_C";
import Audit_leader, { Audit_leader_Model } from "./Bieudo/Chatluong/Audit_leader";
import Audit_rank, { Audit_rank_Model } from "./Bieudo/Chatluong/Audit_rank";
import Tyleng, { Tyleng_Model } from "./Bieudo/Chatluong/Tyleng";
import Ngcongdoan, { Ngcongdoan_Model } from "./Bieudo/Chatluong/Ngcongdoan";
import Ngboshot, { Ngboshot_Model } from "./Bieudo/Chatluong/Ngboshot";
import Ngsaucongdoan, { Ngsaucongdoan_Model } from "./Bieudo/Chatluong/Ngsaucongdoan";
import Nhuahuy, { Nhuahuy_Model } from "./Bieudo/Chatluong/Nhuahuy";
import Oee, { OeeModel } from "./Bieudo/Chatluong/Oee";
import Boctay, { BoctayModel } from "./Bieudo/Chatluong/Boctay";
import Tyleng2, { Tyleng2_Model } from "./Bieudo/Chatluong/Tylng2";

const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";

// --- CẤU HÌNH LEGEND (CHÚ GIẢI) ---
const LEGEND_ITEMS = [
  { name: "Tầng 1", color: "bg-blue-400" },
  { name: "Tầng 2", color: "bg-green-400" },
  { name: "EERO", color: "bg-yellow-400", label: "eero" },
  { name: "Phòng In", color: "bg-red-400" },
];

// --- MODAL REGISTRY (Để code gọn hơn) ---
const MODAL_REGISTRY = {
  MAYCHAYSX: Maychaysxmodel,
  KEHOACH: Kehoachmodel,
  FIVES: FiveSModel,
  PCCC: PcccModel,
  ANTOAN: AntoanModel,
  KYTHUAT: KythuatModel,
  SANXUAT: SanxuatModel,
  QC_B: Qc_B_Model,
  CLAIM_B: Claim_B_Model,
  PHATSINH_B: Phatsinh_B_Model,
  HANGTHIEU_B: Hangthieu_B_Model,
  QC_C: Qc_C_Model,
  CLAIM_C: Claim_C_Model,
  PHATSINH_C: Phatsinh_C_Model,
  HANGTHIEU_C: Hangthieu_C_Model,
  AUDIT_LEADER: Audit_leader_Model,
  AUDIT_RANK: Audit_rank_Model,
  TYLENG: Tyleng_Model,
  TYLENG2: Tyleng2_Model,
  NGCONGDOAN: Ngcongdoan_Model,
  NGBOSHOT: Ngboshot_Model,
  NGSAUCONGDOAN: Ngsaucongdoan_Model,
  NHUAHUY: Nhuahuy_Model,
  OEE: OeeModel,
  BOCTAY: BoctayModel,
};

// Component BoxItem
const BoxItem = ({ label, color = "bg-blue-50", customChart = null, onClick = null }) => (
  <div
    onClick={onClick}
    className={`h-full w-full flex flex-col items-center justify-start ${color} relative group hover:bg-opacity-80 transition-all overflow-hidden ${onClick ? 'cursor-pointer hover:shadow-lg ring-inset hover:ring-2 ring-blue-300' : ''}`}
  >
    <span className="font-bold text-gray-700 z-10 mt-2 text-sm text-center px-1">{label}</span>
    {customChart ? (
      <div className="w-full h-full flex items-end justify-center pb-1 px-1 z-0">
        {customChart}
      </div>
    ) : (
      <div className="absolute bottom-0 left-0 right-0 h-1/3 flex items-end justify-center gap-1 px-2 pb-2 opacity-20">
        <div className="w-1/4 h-[60%] bg-gray-800 rounded-t-sm"></div>
        <div className="w-1/4 h-[90%] bg-gray-800 rounded-t-sm"></div>
        <div className="w-1/4 h-[40%] bg-gray-800 rounded-t-sm"></div>
      </div>
    )}
  </div>
);

export default function Bieudodulieu() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [apiData, setApiData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [activeModalKey, setActiveModalKey] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setErrorMsg(null);
      setApiData([]);

      try {
        const url = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.baocaosx.get_monthly_aggregated_report?month=${selectedMonth}&year=${selectedYear}`;
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `token ${API_TOKEN}`
            }
        });

        if (!response.ok) throw new Error(`Lỗi HTTP: ${response.status}`);
        const data = await response.json();
        
        let finalData = [];
        if (data && Array.isArray(data.message)) finalData = data.message;
        else if (Array.isArray(data)) finalData = data;
        setApiData(finalData);

      } catch (error) {
        setErrorMsg(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedMonth, selectedYear]);

  const openModal = (key) => setActiveModalKey(key);
  const closeModal = () => setActiveModalKey(null);
  const ActiveModalComponent = activeModalKey ? MODAL_REGISTRY[activeModalKey] : null;

  return (
    <div className="flex flex-col gap-5 p-6 bg-gray-50 min-h-screen font-sans relative">
      
      {/* RENDER MODAL */}
      {ActiveModalComponent && (
        <ActiveModalComponent isOpen={!!activeModalKey} onClose={closeModal} />
      )}

      {/* --- HEADER (ĐÃ SỬA: THÊM CHÚ GIẢI) --- */}
      <div className="flex flex-col xl:flex-row justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200 gap-4">
        
        {/* Phần bên trái: Chữ "Chú giải :" và các ô màu */}
        <div className="flex items-center gap-4 flex-wrap justify-center md:justify-start">
            <h1 className="text-lg font-bold text-gray-700 whitespace-nowrap mr-2">Chú giải :</h1>
            <div className="flex items-center gap-4 flex-wrap">
                {LEGEND_ITEMS.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded-full ${item.color} shadow-sm border border-black/10`}></div>
                        <span className="text-sm font-semibold text-gray-600">{item.label || item.name}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Phần bên phải: Chọn Năm và Tháng (Giữ nguyên) */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto justify-center">
            <div className="flex items-center gap-2">
                <label className="text-sm font-bold text-gray-600">Năm:</label>
                <input 
                    type="number" 
                    value={selectedYear} 
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1 text-sm font-bold w-20 text-center focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>
            <div className="flex flex-wrap justify-center gap-1">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                    <button
                        key={m}
                        onClick={() => setSelectedMonth(m)}
                        className={`
                            px-3 py-1 text-xs font-bold rounded border transition-all
                            ${selectedMonth === m 
                                ? 'bg-blue-600 text-white border-blue-600 shadow-md transform scale-105' 
                                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100 hover:border-gray-300'}
                        `}
                    >
                        T{m}
                    </button>
                ))}
            </div>
        </div>
      </div>

      {/* KHỐI A */}
      <div className="w-full h-[450px] flex border-2 border-blue-500 rounded-xl overflow-hidden bg-white shadow-sm relative">
        <span className="absolute top-0 left-0 bg-blue-500 text-gray-800 text-[10px] font-bold px-2 py-1 z-20 rounded-br-lg shadow-sm">KHỐI A</span>
        
        <div className="w-3/5 flex flex-col border-r-2 border-blue-200">
          <div className="text-center text-xl font-semibold text-blue-600 bg-blue-100 py-1 border-b border-blue-100 pt-2">An toàn</div>
          <div className="flex flex-1">
            <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="An toàn" color="bg-white" 
                    customChart={<Antoan data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => openModal('ANTOAN')}
                />
            </div>
            <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="PCCC" color="bg-white" 
                    customChart={<Pccc data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => openModal('PCCC')}
                />
            </div>
            <div className="flex-1 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="5S" color="bg-white" 
                    customChart={<FiveS data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => openModal('FIVES')} 
                />
            </div>
          </div>
        </div>

        <div className="w-2/5 flex flex-col">
          <div className="text-center text-xl font-semibold text-indigo-600 bg-indigo-100 py-1 border-b border-indigo-100 pt-2">Kế hoạch sản xuất</div>
          <div className="flex flex-1">
            <div className="flex-1 border-r border-gray-700">
                 <BoxItem 
                    label="Máy chạy sản xuất" color="bg-white" 
                    customChart={<Kehoach data={apiData} loading={loading} error={errorMsg} />} 
                    onClick={() => openModal('KEHOACH')}
                />
            </div>
            <div className="flex-1 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Xem tuần</span>
                <BoxItem 
                    label="Sự cố chạy máy" color="bg-white" 
                    customChart={<Maychaysx data={apiData} loading={loading} error={errorMsg} />} 
                    onClick={() => openModal('MAYCHAYSX')}
                />
            </div>
          </div>
        </div>
      </div>

      {/* KHỐI B */}
      <div className="w-full h-[600px] flex border-2 border-green-500 rounded-xl overflow-hidden bg-white shadow-sm relative">
        <span className="absolute top-0 left-0 bg-green-500 text-gray-800 text-[10px] font-bold px-2 py-1 z-20 rounded-br-lg shadow-sm">KHỐI B</span>
        
        <div className="w-2/6 flex flex-col border-r-2 border-green-200">
           <div className="text-center text-xl font-semibold text-green-700 bg-green-100 py-1 border-b border-green-100 pt-2">Nhân sự</div>
           <div className="flex flex-1">
             <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Nhân sự kỹ thuật" color="bg-white" 
                    customChart={<Kythuat data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => openModal('KYTHUAT')}
                />
             </div>
             <div className="flex-1 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Nhân sự sản xuất" color="bg-white"
                    customChart={<Sanxuat data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => openModal('SANXUAT')}
                />
             </div>
           </div>
        </div>

        <div className="w-4/6 flex flex-col">
           <div className="text-center text-xl font-semibold text-teal-700 bg-teal-100 py-1 border-b border-teal-100 pt-2">Chất lượng</div>
           <div className="flex flex-1">
             <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Số vụ QC khoanh vùng" color="bg-white" 
                    customChart={<Qc_B data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => openModal('QC_B')}
                />
            </div>
              <div className="flex-1 border-r border-gray-700 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Số lượng QC khoanh vùng" color="bg-white" 
                      customChart={<Qc_C data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => openModal('QC_C')} 
                  />
              </div>
             <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Số vụ KH claim" color="bg-green-50/20" 
                    customChart={<Claim_B data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => openModal('CLAIM_B')}
                />
            </div>
              <div className="flex-1 border-r border-gray-700 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Số lượng KH claim" color="bg-white" 
                      customChart={<Claim_C data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => openModal('CLAIM_C')} 
                  />
              </div>
           </div>
        </div>
      </div>

      {/* KHỐI C */}
      <div className="w-full h-[550px] flex border-2 border-teal-500 rounded-xl overflow-hidden bg-white shadow-sm relative">
        <span className="absolute top-0 left-0 bg-teal-500 text-gray-800 text-[10px] font-bold px-2 py-1 z-20 rounded-br-lg shadow-sm">KHỐI C</span>
        <div className="w-full flex flex-col">
           <div className="text-center text-xl font-semibold text-teal-700 bg-teal-100 py-1 border-b border-teal-100 pt-2">Chất lượng</div>
           <div className="flex flex-1">
              <div className="flex-1 border-r border-gray-700 relative group">
              <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
              <BoxItem 
                  label="Số vụ hàng phát sinh" color="bg-white" 
                  customChart={<Phatsinh_B data={apiData} loading={loading} error={errorMsg} />}
                  onClick={() => openModal('PHATSINH_B')}
              />
          </div>
              <div className="flex-1 border-r border-gray-700 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Số lượng hàng phát sinh" color="bg-white" 
                      customChart={<Phatsinh_C data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => openModal('PHATSINH_C')} 
                  />
              </div>
              <div className="flex-1 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Số vụ hàng thiếu" color="bg-green-50/20" 
                    customChart={<Hangthieu_B data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => openModal('HANGTHIEU_B')}
                />
            </div>
              <div className="flex-1 border-r border-gray-700 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Số lượng hàng thiếu" color="bg-white" 
                      customChart={<Hangthieu_C data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => openModal('HANGTHIEU_C')} 
                  />
              </div>
              <div className="flex-1 border-r border-gray-700 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Audit phân leader/CN" color="bg-white" 
                      customChart={<Audit_leader data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => openModal('AUDIT_LEADER')} 
                  />
              </div>
              <div className="flex-1 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Audit Rank" color="bg-white" 
                      customChart={<Audit_rank data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => openModal('AUDIT_RANK')} 
                  />
              </div>
           </div>
        </div>
      </div>

      {/* KHỐI D */}
      <div className="w-full h-[450px] flex border-2 border-teal-500 rounded-xl overflow-hidden bg-white shadow-sm relative">
        <span className="absolute top-0 left-0 bg-teal-500 text-gray-800 text-[10px] font-bold px-2 py-1 z-20 rounded-br-lg shadow-sm">KHỐI D</span>
        <div className="w-full flex flex-col">
            <div className="text-center text-xl font-semibold text-teal-700 bg-teal-100 py-1 border-b border-teal-100 pt-2">Chất lượng</div>
            <div className="flex flex-1">
                <div className="flex-1 border-r border-gray-700 relative group">
                    <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                    <BoxItem 
                        label="Tỷ lệ NG" color="bg-white" 
                        customChart={<Tyleng data={apiData} loading={loading} error={errorMsg} />} 
                        onClick={() => openModal('TYLENG')} 
                    />
                </div>
                <div className="flex-1 border-r border-gray-700 relative group">
                    <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                    <BoxItem 
                        label="Số lượng NG" color="bg-white" 
                        customChart={<Tyleng2 data={apiData} loading={loading} error={errorMsg} />} 
                        onClick={() => openModal('TYLENG2')} 
                    />
                </div>
                <div className="flex-1 border-r border-gray-700 relative group">
                    <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                    <BoxItem 
                        label="NG công đoạn" color="bg-white" 
                        customChart={<Ngcongdoan data={apiData} loading={loading} error={errorMsg} />} 
                        onClick={() => openModal('NGCONGDOAN')} 
                    />
                </div>
                <div className="flex-1 border-r border-gray-700 relative group">
                    <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                    <BoxItem 
                        label="NG bỏ sót" color="bg-white" 
                        customChart={<Ngboshot data={apiData} loading={loading} error={errorMsg} />} 
                        onClick={() => openModal('NGBOSHOT')} 
                    />
                </div>
                <div className="flex-1 relative group">
                    <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                    <BoxItem 
                        label="NG sau công đoạn" color="bg-white" 
                        customChart={<Ngsaucongdoan data={apiData} loading={loading} error={errorMsg} />} 
                        onClick={() => openModal('NGSAUCONGDOAN')} 
                    />
                </div>
            </div>
        </div>
      </div>

      {/* KHỐI E */}
      <div className="w-full h-[450px] flex border-2 border-orange-500 rounded-xl overflow-hidden bg-white shadow-sm relative">
        <span className="absolute top-0 left-0 bg-orange-500 text-gray-800 text-[10px] font-bold px-2 py-1 z-20 rounded-br-lg shadow-sm">KHỐI E</span>
        <div className="w-4/5 flex flex-col border-r-2 border-orange-200">
            <div className="text-center text-xl font-semibold text-orange-700 bg-orange-100 py-1 border-b border-orange-100 pt-2">Hiệu suất</div>
            <div className="flex flex-1">
                <div className="flex-1 border-r border-gray-700 relative group">
                    <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                    <BoxItem 
                        label="Hiệu suất OEE" color="bg-white" 
                        customChart={<Oee data={apiData} loading={loading} error={errorMsg} />} 
                        onClick={() => openModal('OEE')} 
                    />
                </div>
                <div className="flex-1 relative group">
                    <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                    <BoxItem 
                        label="Hiệu suất bốc tay" color="bg-white" 
                        customChart={<Boctay data={apiData} loading={loading} error={errorMsg} />} 
                        onClick={() => openModal('BOCTAY')} 
                    />
                </div>
            </div>
        </div>
        <div className="w-1/5 flex flex-col">
            <div className="text-center text-xl font-semibold text-yellow-700 bg-yellow-100 py-1 border-b border-yellow-100 pt-2">Nhựa hủy</div>
            <div className="flex flex-1">
                <div className="w-full relative group">
                    <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                    <BoxItem 
                        label="Nhựa hủy" color="bg-white" 
                        customChart={<Nhuahuy data={apiData} loading={loading} error={errorMsg} />} 
                        onClick={() => openModal('NHUAHUY')} 
                    />
                </div>
            </div>
        </div>
      </div>

    </div>
  );
}