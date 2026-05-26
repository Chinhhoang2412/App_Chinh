import React, { useState, useEffect } from "react";

// --- IMPORT CÁC COMPONENT ---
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

// Component BoxItem
const BoxItem = ({ label, color = "bg-blue-50", customChart = null, onClick = null }) => (
  <div
    onClick={onClick}
    className={`h-full w-full flex flex-col items-center justify-start ${color} relative group hover:bg-opacity-80 transition-all overflow-hidden ${onClick ? 'cursor-pointer hover:shadow-lg ring-inset hover:ring-2 ring-blue-300' : ''}`}
  >
    <span className="font-bold text-gray-700 z-10 mt-2 text-sm">{label}</span>
    {customChart ? (
      <div className="w-full h-full flex items-end justify-center pb-1 px-1 z-0">
        {customChart}
      </div>
    ) : (
      <div className="absolute bottom-0 left-0 right-0 h-1/3 flex items-end justify-center gap-1 px-2 pb-2 opacity-20 group-hover:opacity-40 transition-opacity">
        <div className="w-1/4 h-[60%] bg-gray-800 rounded-t-sm"></div>
        <div className="w-1/4 h-[90%] bg-gray-800 rounded-t-sm"></div>
        <div className="w-1/4 h-[40%] bg-gray-800 rounded-t-sm"></div>
      </div>
    )}
  </div>
);

export default function Bieudodulieu() {
  const [selectedYear, setSelectedYear] = useState(2025);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  const [apiData, setApiData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  
  // State Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isKeHoachModalOpen, setIsKeHoachModalOpen] = useState(false);
  const [is5SModalOpen, setIs5SModalOpen] = useState(false);
  const [isPcccModalOpen, setIsPcccModalOpen] = useState(false);
  const [isAntoanModalOpen, setIsAntoanModalOpen] = useState(false);
  const [isKythuatModalOpen, setIsKythuatModalOpen] = useState(false);
  const [isSanxuatModalOpen, setIsSanxuatModalOpen] = useState(false);
  const [isQc_B_ModalOpen, setIsQc_B_ModalOpen] = useState(false);
  const [isClaim_B_ModalOpen, setIsClaim_B_ModalOpen] = useState(false);
  const [isPhatsinhModalOpen, setIsPhatsinhModalOpen] = useState(false);
  const [isHangthieuModalOpen, setIsHangthieuModalOpen] = useState(false);
  const [isQc_C_ModalOpen, setIsQc_C_ModalOpen] = useState(false);
  const [isClaim_C_ModalOpen, setIsClaim_C_ModalOpen] = useState(false);
  const [isPhatsinh_C_ModalOpen, setIsPhatsinh_C_ModalOpen] = useState(false);
  const [isHangthieu_C_ModalOpen, setIsHangthieu_C_ModalOpen] = useState(false);
  const [isAuditLeaderModalOpen, setIsAuditLeaderModalOpen] = useState(false);
  const [isAuditRankModalOpen, setIsAuditRankModalOpen] = useState(false);
  const [isTylengModalOpen, setIsTylengModalOpen] = useState(false);
  const [isNgCongDoanModalOpen, setIsNgCongDoanModalOpen] = useState(false);
  const [isNgBoShotModalOpen, setIsNgBoShotModalOpen] = useState(false);
  const [isNgSauCongDoanModalOpen, setIsNgSauCongDoanModalOpen] = useState(false);
  const [isNhuahuyModalOpen, setIsNhuahuyModalOpen] = useState(false);
  const [isOeeModalOpen, setIsOeeModalOpen] = useState(false);
  const [isBoctayModalOpen, setIsBoctayModalOpen] = useState(false);
  const [isTyleng2ModalOpen, setIsTyleng2ModalOpen] = useState(false);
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

  return (
    <div className="flex flex-col gap-5 p-6 bg-gray-50 min-h-screen font-sans relative">
      
      {/* MODAL DEFINITION */}
      <Maychaysxmodel isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <Kehoachmodel isOpen={isKeHoachModalOpen} onClose={() => setIsKeHoachModalOpen(false)} />
      <FiveSModel isOpen={is5SModalOpen} onClose={() => setIs5SModalOpen(false)} />
      <PcccModel isOpen={isPcccModalOpen} onClose={() => setIsPcccModalOpen(false)} />
      <AntoanModel isOpen={isAntoanModalOpen} onClose={() => setIsAntoanModalOpen(false)} />
      <KythuatModel isOpen={isKythuatModalOpen} onClose={() => setIsKythuatModalOpen(false)} />
      <SanxuatModel isOpen={isSanxuatModalOpen} onClose={() => setIsSanxuatModalOpen(false)} />
      <Qc_B_Model isOpen={isQc_B_ModalOpen} onClose={() => setIsQc_B_ModalOpen(false)} />
      <Claim_B_Model isOpen={isClaim_B_ModalOpen} onClose={() => setIsClaim_B_ModalOpen(false)} />
      <Phatsinh_B_Model isOpen={isPhatsinhModalOpen} onClose={() => setIsPhatsinhModalOpen(false)} />
      <Hangthieu_B_Model isOpen={isHangthieuModalOpen} onClose={() => setIsHangthieuModalOpen(false)} />
      <Qc_C_Model isOpen={isQc_C_ModalOpen} onClose={() => setIsQc_C_ModalOpen(false)} />
      <Claim_C_Model isOpen={isClaim_C_ModalOpen} onClose={() => setIsClaim_C_ModalOpen(false)} />
      <Phatsinh_C_Model isOpen={isPhatsinh_C_ModalOpen} onClose={() => setIsPhatsinh_C_ModalOpen(false)} />
      <Hangthieu_C_Model isOpen={isHangthieu_C_ModalOpen} onClose={() => setIsHangthieu_C_ModalOpen(false)} />
      <Audit_leader_Model isOpen={isAuditLeaderModalOpen} onClose={() => setIsAuditLeaderModalOpen(false)} />
      <Audit_rank_Model isOpen={isAuditRankModalOpen} onClose={() => setIsAuditRankModalOpen(false)} />
      <Tyleng_Model isOpen={isTylengModalOpen} onClose={() => setIsTylengModalOpen(false)} />
      <Ngcongdoan_Model isOpen={isNgCongDoanModalOpen} onClose={() => setIsNgCongDoanModalOpen(false)} />
      <Ngboshot_Model isOpen={isNgBoShotModalOpen} onClose={() => setIsNgBoShotModalOpen(false)} />
      <Ngsaucongdoan_Model isOpen={isNgSauCongDoanModalOpen} onClose={() => setIsNgSauCongDoanModalOpen(false)} />
      <Nhuahuy_Model isOpen={isNhuahuyModalOpen} onClose={() => setIsNhuahuyModalOpen(false)} />
      <OeeModel isOpen={isOeeModalOpen} onClose={() => setIsOeeModalOpen(false)} />
      <BoctayModel isOpen={isBoctayModalOpen} onClose={() => setIsBoctayModalOpen(false)} />
      <Tyleng2_Model isOpen={isTyleng2ModalOpen} onClose={() => setIsTyleng2ModalOpen(false)} />


      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200 gap-4">
        <h1 className="text-lg font-bold text-gray-700 whitespace-nowrap">Dashboard Giám Sát</h1>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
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
                    label="An toàn" 
                    color="bg-white" 
                    customChart={<Antoan data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => setIsAntoanModalOpen(true)}                                     
                />
            </div>
            <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="PCCC" 
                    color="bg-white" 
                    customChart={<Pccc data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => setIsPcccModalOpen(true)}
                />
            </div>
            <div className="flex-1 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="5S" 
                    color="bg-white" 
                    customChart={<FiveS data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => setIs5SModalOpen(true)} 
                />
            </div>
          </div>
        </div>

        <div className="w-2/5 flex flex-col">
          <div className="text-center text-xl font-semibold text-indigo-600 bg-indigo-100 py-1 border-b border-indigo-100 pt-2">Kế hoạch sản xuất</div>
          <div className="flex flex-1">
            <div className="flex-1 border-r border-gray-700">
                 <BoxItem 
                    label="Máy chạy sản xuất"
                    color="bg-white" 
                    customChart={<Kehoach data={apiData} loading={loading} error={errorMsg} />} 
                    onClick={() => setIsKeHoachModalOpen(true)}
                />
            </div>
            <div className="flex-1 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Xem tuần</span>
                <BoxItem 
                    label="Sự cố chạy máy"
                    color="bg-white" 
                    customChart={<Maychaysx data={apiData} loading={loading} error={errorMsg} />} 
                    onClick={() => setIsModalOpen(true)}
                />
            </div>
          </div>
        </div>
      </div>

      {/* ================= KHỐI B (SỬA LẠI: CHIA 6 PHẦN) ================= */}
      <div className="w-full h-[600px] flex border-2 border-green-500 rounded-xl overflow-hidden bg-white shadow-sm relative">
        <span className="absolute top-0 left-0 bg-green-500 text-gray-800 text-[10px] font-bold px-2 py-1 z-20 rounded-br-lg shadow-sm">KHỐI B</span>
        
        {/* PHẦN B1 (2/6 = 33.33%) - CHỨA BIỂU ĐỒ E1 & E2 CHUYỂN LÊN */}
        <div className="w-2/6 flex flex-col border-r-2 border-green-200">
           <div className="text-center text-xl font-semibold text-green-700 bg-green-100 py-1 border-b border-green-100 pt-2">
             Nhân sự
           </div>
           <div className="flex flex-1">
             {/* B11: Chứa Biểu đồ Kỹ thuật (E1 cũ) */}
             <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Nhân sự kỹ thuật" 
                    color="bg-white" 
                    customChart={<Kythuat data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => setIsKythuatModalOpen(true)}
                />
             </div>
             {/* B12: Chứa Biểu đồ Sản xuất (E2 cũ) */}
             <div className="flex-1 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Nhân sự sản xuất" 
                    color="bg-white"
                    customChart={<Sanxuat data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => setIsSanxuatModalOpen(true)}
                />
             </div>
           </div>
        </div>

        {/* PHẦN B2 (4/6 = 66.66%) - 4 Ô TĨNH B13 -> B16 */}
        <div className="w-4/6 flex flex-col">
           <div className="text-center text-xl font-semibold text-teal-700 bg-teal-100 py-1 border-b border-teal-100 pt-2">
             Chất lượng
           </div>
           <div className="flex flex-1">
             <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Số vụ QC khoanh vùng" 
                    color="bg-white" 
                    customChart={<Qc_B data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => setIsQc_B_ModalOpen(true)}
                />
            </div>
              {/* Lưu ý: Đã xóa class pt-6 ở các ô con vì đã có khoảng trống ở header rồi */}
              <div className="flex-1 border-r border-gray-700 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Số lượng QC khoanh vùng" 
                      color="bg-white" 
                      customChart={<Qc_C data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => setIsQc_C_ModalOpen(true)} 
                  />
              </div>
             <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Số vụ KH claim" 
                    color="bg-green-50/20" 
                    customChart={<Claim_B data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => setIsClaim_B_ModalOpen(true)}
                />
            </div>
            {/* C2: Claim */}
              <div className="flex-1 border-r border-gray-700 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Số lượng KH claim" 
                      color="bg-white" 
                      customChart={<Claim_C data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => setIsClaim_C_ModalOpen(true)} 
                  />
              </div>
           </div>
        </div>
      </div>
{/* ================= KHỐI C (SỬA LẠI: CÓ THANH TIÊU ĐỀ "CHẤT LƯỢNG") ================= */}
      <div className="w-full h-[550px] flex border-2 border-teal-500 rounded-xl overflow-hidden bg-white shadow-sm relative">
        <span className="absolute top-0 left-0 bg-teal-500 text-gray-800 text-[10px] font-bold px-2 py-1 z-20 rounded-br-lg shadow-sm">KHỐI C</span>
        
        {/* WRAPPER CHÍNH: CHIA LÀM 2 PHẦN DỌC (HEADER + BODY) */}
        <div className="w-full flex flex-col">
          
           {/* 1. THANH TIÊU ĐỀ "CHẤT LƯỢNG" (Giống Khối B nhưng đổi màu sang Teal) */}
           {/* pt-5 để tránh bị đè bởi nhãn KHỐI C ở góc trái */}
           <div className="text-center text-xl font-semibold text-teal-700 bg-teal-100 py-1 border-b border-teal-100 pt-2">
             Chất lượng
           </div>

           {/* 2. KHU VỰC CHỨA CÁC BIỂU ĐỒ (C1 -> C6) */}
           <div className="flex flex-1">
             
              <div className="flex-1 border-r border-gray-700 relative group">
              <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
              <BoxItem 
                  label="Số vụ hàng phát sinh" 
                  color="bg-white" 
                  customChart={<Phatsinh_B data={apiData} loading={loading} error={errorMsg} />}
                  onClick={() => setIsPhatsinhModalOpen(true)}
              />
          </div>

              {/* C3: Phát sinh */}
              <div className="flex-1 border-r border-gray-700 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Số lượng hàng phát sinh" 
                      color="bg-white" 
                      customChart={<Phatsinh_C data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => setIsPhatsinh_C_ModalOpen(true)} 
                  />
              </div>

              {/* C3: Phát sinh */}
              <div className="flex-1 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Số vụ hàng thiếu" 
                    color="bg-green-50/20" 
                    customChart={<Hangthieu_B data={apiData} loading={loading} error={errorMsg} />}
                    onClick={() => setIsHangthieuModalOpen(true)}
                />
            </div>
              {/* C4: Hàng thiếu */}
              <div className="flex-1 border-r border-gray-700 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Số lượng hàng thiếu" 
                      color="bg-white" 
                      customChart={<Hangthieu_C data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => setIsHangthieu_C_ModalOpen(true)} 
                  />
              </div>

              {/* C5: Audit Leader */}
              <div className="flex-1 border-r border-gray-700 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Audit phân leader và công nhân" 
                      color="bg-white" 
                      customChart={<Audit_leader data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => setIsAuditLeaderModalOpen(true)} 
                  />
              </div>

              {/* C6: Audit Rank */}
              <div className="flex-1 relative group">
                  <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                  <BoxItem 
                      label="Audit Rank" 
                      color="bg-white" 
                      customChart={<Audit_rank data={apiData} loading={loading} error={errorMsg} />} 
                      onClick={() => setIsAuditRankModalOpen(true)} 
                  />
              </div>
              
           </div>
        </div>
      </div>

      {/* ================= KHỐI D (SỬA LẠI: CÓ THANH TIÊU ĐỀ "CHẤT LƯỢNG") ================= */}
<div className="w-full h-[450px] flex border-2 border-teal-500 rounded-xl overflow-hidden bg-white shadow-sm relative">
    <span className="absolute top-0 left-0 bg-teal-500 text-gray-800 text-[10px] font-bold px-2 py-1 z-20 rounded-br-lg shadow-sm">KHỐI D (Chia 4)</span>
    
    {/* WRAPPER CHÍNH: CHIA DỌC (HEADER + BODY) */}
    <div className="w-full flex flex-col">
        
        {/* 1. THANH TIÊU ĐỀ "CHẤT LƯỢNG" (Màu Orange) */}
        {/* pt-5 để tránh bị đè bởi nhãn KHỐI D */}
        <div className="text-center text-xl font-semibold text-teal-700 bg-teal-100 py-1 border-b border-teal-100 pt-2">
             Chất lượng
        </div>

        {/* 2. BODY CHỨA 4 BIỂU ĐỒ (D1 -> D4) */}
        <div className="flex flex-1">
            
            {/* D1: Tỷ lệ NG */}
            {/* Lưu ý: Đã xóa class pt-6 */}
            <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Tỷ lệ NG" 
                    color="bg-white" 
                    customChart={<Tyleng data={apiData} loading={loading} error={errorMsg} />} 
                    onClick={() => setIsTylengModalOpen(true)} 
                />
            </div>
            {/* --- CỘT 2: KHỐI MỚI (Mới thêm vào đây) --- */}
                <div className="flex-1 border-r border-gray-700 relative group">
                    <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                    <BoxItem 
                        label="Số lượng NG" 
                        color="bg-white" 
                        customChart={<Tyleng2 data={apiData} loading={loading} error={errorMsg} />} 
                        onClick={() => setIsTyleng2ModalOpen(true)} 
                    />
                </div>

            {/* D2: NG Công đoạn */}
            <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="NG công đoạn" 
                    color="bg-white" 
                    customChart={<Ngcongdoan data={apiData} loading={loading} error={errorMsg} />} 
                    onClick={() => setIsNgCongDoanModalOpen(true)} 
                />
            </div>

            {/* D3: NG Bỏ sót */}
            <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="NG bỏ sót" 
                    color="bg-white" 
                    customChart={<Ngboshot data={apiData} loading={loading} error={errorMsg} />} 
                    onClick={() => setIsNgBoShotModalOpen(true)} 
                />
            </div>

            {/* D4: NG Sau Công đoạn */}
            <div className="flex-1 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="NG sau công đoạn " 
                    color="bg-white" 
                    customChart={<Ngsaucongdoan data={apiData} loading={loading} error={errorMsg} />} 
                    onClick={() => setIsNgSauCongDoanModalOpen(true)} 
                />
            </div>

        </div>
    </div>
</div>

     {/* ================= KHỐI E (SỬA LẠI: CÓ 2 THANH TIÊU ĐỀ RIÊNG) ================= */}
<div className="w-full h-[450px] flex border-2 border-orange-500 rounded-xl overflow-hidden bg-white shadow-sm relative">
    <span className="absolute top-0 left-0 bg-orange-500 text-gray-800 text-[10px] font-bold px-2 py-1 z-20 rounded-br-lg shadow-sm">KHỐI E</span>

    {/* PHẦN 1: HIỆU SUẤT (Chiếm 4/5 = 80% chiều rộng, chứa E1 và E2) */}
    <div className="w-4/5 flex flex-col border-r-2 border-orange-200">
        {/* Header: Hiệu suất */}
        <div className="text-center text-xl font-semibold text-orange-700 bg-orange-100 py-1 border-b border-orange-100 pt-2">
            Hiệu suất
        </div>
        
        {/* Body: Chứa E1 và E2 ngang nhau */}
        <div className="flex flex-1">
            {/* E1 (OEE) */}
            <div className="flex-1 border-r border-gray-700 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Hiệu suất OEE" 
                    color="bg-white" 
                    customChart={<Oee data={apiData} loading={loading} error={errorMsg} />} 
                    onClick={() => setIsOeeModalOpen(true)} 
                />
            </div>

            {/* E2 (Bóc tay) */}
            <div className="flex-1 relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Hiệu suất bốc tay" 
                    color="bg-white" 
                    customChart={<Boctay data={apiData} loading={loading} error={errorMsg} />} 
                    onClick={() => setIsBoctayModalOpen(true)} 
                />
            </div>
        </div>
    </div>

    {/* PHẦN 2: NHỰA HỦY (Chiếm 1/5 = 20% chiều rộng, chứa E3) */}
    <div className="w-1/5 flex flex-col">
        {/* Header: Nhựa hủy */}
        <div className="text-center text-xl font-semibold text-yellow-700 bg-yellow-100 py-1 border-b border-yellow-100 pt-2">
            Nhựa hủy
        </div>

        {/* Body: Chứa E3 */}
        <div className="flex flex-1">
            {/* E3 (Nhựa Hủy) */}
            <div className="w-full relative group">
                <span className="absolute top-1 right-1 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">Chi tiết</span>
                <BoxItem 
                    label="Nhựa hủy" 
                    color="bg-white" 
                    customChart={<Nhuahuy data={apiData} loading={loading} error={errorMsg} />} 
                    onClick={() => setIsNhuahuyModalOpen(true)} 
                />
            </div>
        </div>
    </div>
</div>

    </div>
  );
}