import React, { useState, useEffect } from "react";
import KhoiA from './KhoiA.jsx'; 

// ==========================================================
// 💡 CẤU HÌNH DỮ LIỆU CỐ ĐỊNH & HÀM HELPER
// ==========================================================

const EVALUATION_FIELDS = [
    "at9", "pc9", "5s9", "m9", "kt9", "sx9", "qc8", "cl8", "ps8", "ht8", "ad7", 
    "ng8", "oe7", "bt7", "nh4", "tk7", "oi9", "xl7", "dm7", "gc6", "cv5", "4m7", "tc5"
];

// Danh sách các trường TỶ LỆ cần TÍNH TOÁN LẠI sau khi tổng hợp
const RECALCULATE_FIELDS = ["kt7", "kt8", "sx7", "sx8", "ng6"];

// 🟢 BỔ SUNG: Danh sách các trường DẠNG TEXT cần GỘP CHUỖI bằng dấu '|'
const TEXT_AGGREGATION_FIELDS = [
    "at8", "pc8", "5s8", "m8", "oi8", 
    "ng7", "qc7", "cl7", "ps7", "ht7", "dm7", 
    "ad6", "tk6", "oe6", "bt6", "xl6", "gc5", 
    "nh3", "tc4", "4m6", "cv4"
]; 

const VI_TRI_OPTIONS = ["Tầng 1", "Tầng 2", "EERO", "Phòng In", "Kho NVL"];

// Helper 1: Tính Tỷ lệ %
const calculate = (numerator, denominator, subtract = 0) => {
    const num = parseFloat(numerator) || 0;
    const den = parseFloat(denominator) || 0;
    if (den === 0) return ""; 
    let result;
    if (subtract !== 0) {
        result = ((den - num) / den) * 100;
    } else {
        result = (num / den) * 100;
    }
    const roundedResult = Math.round(result * 10) / 10;
    return roundedResult.toString();
};

// Helper 2: Tính tổng
const sumValues = (...values) => {
    const sum = values.reduce((acc, val) => {
        return acc + (parseFloat(val) || 0);
    }, 0);
    return sum.toString();
};

// Helper 3: Tính toán lại dữ liệu tổng hợp
const calculateAggregatedData = (data) => {
    // 1. Tính toán lại nhóm Nhân sự (KT)
    if (data.kt3 || data.kt6) {
        data.kt7 = calculate(data.kt6, data.kt3); // % Làm thêm
        data.kt8 = calculate(data.kt4, data.kt3, 1); // Tỉ lệ đi làm
    }
    // 2. Tính toán lại nhóm Nhân sự (SX)
    if (data.sx3 || data.sx6) {
        data.sx7 = calculate(data.sx6, data.sx3); // % Làm thêm
        data.sx8 = calculate(data.sx4, data.sx3, 1); // Tỉ lệ đi làm
    }
    // 3. Tính toán lại nhóm Tỷ lệ NG
    if (data.ng1) {
        const ng5_calc = sumValues(data.ng2, data.ng3, data.ng4);
        data.ng5 = ng5_calc; 
        data.ng6 = calculate(ng5_calc, data.ng1); 
    }
    return data;
};

// ==========================================================
// 💡 COMPONENT CHÍNH
// ==========================================================

export default function TongDuLieu() {
    const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    today.setDate(today.getDate() - 1); // Trừ đi 1 ngày để lấy ngày hôm qua
    return today.toISOString().split('T')[0];
});
    const [selectedViTri, setSelectedViTri] = useState("Tầng 1");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [totalReports, setTotalReports] = useState(0); 
    
    const [tongKhoiAData, setTongKhoiAData] = useState({});
    const [tongBangLoiData, setTongBangLoiData] = useState([]); 

    // --- 🟢 CẤU HÌNH API (ĐÃ SỬA) ---
    const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948"; 
    // Sử dụng đường dẫn tuyệt đối để tránh lỗi port
    const DOCTYPE_API_URL = "https://apps.htmp.vn:444/api/resource/Bao%20cao%20san%20xuat%20hang%20ngay";
    
    const HEADERS = {
        "Authorization": `token ${API_TOKEN}`,
        "Content-Type": "application/json",
    };

    // Helper để debug state
    TongDuLieu.getTongKhoiAData = () => tongKhoiAData;
    
    // --- HÀM GỌI API & TỔNG HỢP ---
    const fetchAndAggregateData = async (date, viTri) => {
        setLoading(true);
        setError(null);

        // 1. LẤY DANH SÁCH NAME (ID)
        const filters = [
            ["date", "=", date],
            ["vi_tri", "=", viTri], 
            ["ca_sx", "in", ["Ca X", "Ca Y"]] 
        ];

        const list_params = new URLSearchParams({
            filters: JSON.stringify(filters),
            fields: JSON.stringify(["name", "ca_sx"]),
        });

        // 🟢 SỬA: Nối params vào URL tuyệt đối
        const LIST_URL = `${DOCTYPE_API_URL}?${list_params.toString()}`;

        try {
            // BƯỚC 1: Lấy danh sách ID
            const listResponse = await fetch(LIST_URL, { headers: HEADERS });
            
            if (!listResponse.ok) {
                const errorDetails = await listResponse.text();
                throw new Error(`Lỗi API khi lấy danh sách ID: ${listResponse.status}. Chi tiết: ${errorDetails.substring(0, 50)}...`);
            }
            
            const listResult = await listResponse.json();
            const reportNames = listResult.data.map(doc => doc.name); 

            setTotalReports(reportNames.length);
            console.log(`Số lượng ID tìm được: ${reportNames.length}`);

            if (reportNames.length === 0) {
                setTongKhoiAData({});
                setTongBangLoiData([]);
                setLoading(false);
                return;
            }

            // BƯỚC 2: Lấy chi tiết từng báo cáo (GET DOC)
            const detailPromises = reportNames.map(name => 
                // 🟢 SỬA: Nối ID vào URL tuyệt đối
                fetch(`${DOCTYPE_API_URL}/${name}`, { headers: HEADERS })
                    .then(res => {
                        if (!res.ok) throw new Error(`Lỗi khi tải chi tiết ID: ${name}`);
                        return res.json();
                    })
                    .then(json => json.data)
            );

            const detailedReports = await Promise.all(detailPromises);

            // PHÂN LOẠI CA X VÀ CA Y (Dùng cho logic cột Đánh giá)
            const caXReport = detailedReports.find(r => r.ca_sx && r.ca_sx.trim() === 'Ca X');
            const caYReport = detailedReports.find(r => r.ca_sx && r.ca_sx.trim() === 'Ca Y');
            
            
            // 3. TỔNG HỢP DỮ LIỆU GỐC (Cộng dồn HOẶC Gộp chuỗi)
            let aggregatedKhoiA = {};
            let aggregatedLoi = [];

            detailedReports.forEach(report => {
                for (const key in report) {
                    if (typeof report[key] === 'string' && key === 'name') continue;
                    if (key === 'ds_loi') continue; 
                    if (EVALUATION_FIELDS.includes(key)) continue;
                    
                    // BỎ QUA các trường TỶ LỆ KHÔNG CẦN CỘNG DỒN
                    if (RECALCULATE_FIELDS.includes(key)) continue;

                    const reportValue = report[key];
                    const currentAggregatedValue = aggregatedKhoiA[key];

                    if (TEXT_AGGREGATION_FIELDS.includes(key)) {
                        // 🟢 LOGIC GỘP CHUỖI (Text Concatenation)
                        if (reportValue && reportValue.trim() !== '') {
                            const trimmedValue = reportValue.trim();
                            if (currentAggregatedValue) {
                                // Nối chuỗi, sử dụng dấu | làm phân cách
                                aggregatedKhoiA[key] = `${currentAggregatedValue} | ${trimmedValue}`;
                            } else {
                                // Giá trị đầu tiên
                                aggregatedKhoiA[key] = trimmedValue;
                            }
                        }
                    } else {
                        // 🟢 LOGIC CỘNG SỐ (Dành cho các trường còn lại)
                        const currentValue = parseFloat(reportValue) || 0;
                        aggregatedKhoiA[key] = (parseFloat(currentAggregatedValue) || 0) + currentValue;
                    }
                }

                // TỔNG HỢP BẢNG LỖI (Gộp tất cả)
                if (Array.isArray(report.ds_loi)) {
                    aggregatedLoi = aggregatedLoi.concat(report.ds_loi); 
                }
            });
            
            // 4. CHUYỂN DỮ LIỆU SỐ SANG CHUỖI VÀ TÍNH TOÁN LẠI TỶ LỆ
            for (const key in aggregatedKhoiA) {
                 // Chỉ chuyển các trường KHÔNG phải là gộp chuỗi sang chuỗi nếu chúng là số
                 if (!TEXT_AGGREGATION_FIELDS.includes(key) && !isNaN(aggregatedKhoiA[key])) {
                    aggregatedKhoiA[key] = aggregatedKhoiA[key].toString(); 
                }
            }
            
            // TÍNH TOÁN LẠI các trường % sau khi các giá trị đầu vào đã được cộng dồn
            aggregatedKhoiA = calculateAggregatedData(aggregatedKhoiA);

            // 5. XỬ LÝ LOGIC CỘT ĐÁNH GIÁ (Gộp Ca X và Ca Y)
            // 🟢 CẤU HÌNH: Các field chỉ lấy dữ liệu Ca Y (bỏ qua Ca X)
            const ONLY_CA_Y_FIELDS = ["oe7", "bt7"]; 

            EVALUATION_FIELDS.forEach(field => {
                const caX_value = (caXReport?.[field] || '').trim();
                const caY_value = (caYReport?.[field] || '').trim();
                
                // Kiểm tra: Nếu field nằm trong danh sách chỉ lấy Ca Y
                if (ONLY_CA_Y_FIELDS.includes(field)) {
                    aggregatedKhoiA[field] = caY_value; 
                } else {
                    // Logic cũ: Gộp cả 2 ca
                    aggregatedKhoiA[field] = `${caX_value}\n${caY_value}`;
                }
            });

            // -------------------------------------------------------------
            // 🔴 FORCE EMPTY: Đặt giá trị dm7 luôn rỗng tại đây
            // -------------------------------------------------------------
            aggregatedKhoiA['dm7'] = ""; 
            // 🟢 CHÈN THÊM LOGIC 6: TÍNH TRUNG BÌNH CỘNG CHO ng_9 NẾU LÀ TẦNG EERO
            if (viTri === "EERO") {
                let sum_ng9 = 0;
                let count_ng9 = 0;

                // Lấy giá trị của Ca X nếu có
                if (caXReport && caXReport.ng_9 && caXReport.ng_9.toString().trim() !== "") {
                    sum_ng9 += parseFloat(caXReport.ng_9);
                    count_ng9++;
                }

                // Lấy giá trị của Ca Y nếu có
                if (caYReport && caYReport.ng_9 && caYReport.ng_9.toString().trim() !== "") {
                    sum_ng9 += parseFloat(caYReport.ng_9);
                    count_ng9++;
                }

                // Tính trung bình (Làm tròn 1 chữ số thập phân)
                if (count_ng9 > 0) {
                    const avg_ng9 = sum_ng9 / count_ng9;
                    aggregatedKhoiA['ng_9'] = (Math.round(avg_ng9 * 10) / 10).toString();
                } else {
                    aggregatedKhoiA['ng_9'] = "";
                }
            }

            // Cập nhật state
            setTongKhoiAData(aggregatedKhoiA);
            setTongBangLoiData(aggregatedLoi);

        } catch (err) {
            console.error("Aggregation Error:", err);
            setError(`Lỗi khi tổng hợp dữ liệu: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    // --- EFFECT hook gọi hàm fetchAndAggregateData ---
    useEffect(() => {
        if (selectedDate && selectedViTri) { 
            fetchAndAggregateData(selectedDate, selectedViTri);
        } else {
            setTongKhoiAData({});
            setTongBangLoiData([]);
            setTotalReports(0);
        }
    }, [selectedDate, selectedViTri]);

    // --- RENDER ---
    return (
        <div className="p-4 bg-white rounded-xl shadow">
            
            <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h2 className="text-xl font-semibold text-gray-800">
                    📋 Tổng báo cáo ({selectedDate} - {selectedViTri}): <span className="text-blue-600">{totalReports}</span>
                </h2>
                <div className="flex items-center space-x-4">
                    {/* Bộ lọc NGÀY */}
                    <div className="flex items-center space-x-2">
                        <label className="text-sm font-medium text-gray-700">Chọn Ngày:</label>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="p-2 border border-gray-300 rounded-md shadow-sm"
                        />
                    </div>
                    
                    {/* Bộ lọc VỊ TRÍ */}
                    <div className="flex items-center space-x-2">
                        <label className="text-sm font-medium text-gray-700">Chọn Vị trí:</label>
                        <select
                            value={selectedViTri}
                            onChange={(e) => setSelectedViTri(e.target.value)}
                            className="p-2 border border-gray-300 rounded-md shadow-sm"
                        >
                            {VI_TRI_OPTIONS.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* HIỂN THỊ TRẠNG THÁI */}
            {loading && (
                <div className="text-center p-4 text-blue-600">Đang tải và tổng hợp dữ liệu...</div>
            )}
            {error && (
                <div className="text-center p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>
            )}
            
            {/* HIỂN THỊ DỮ LIỆU TỔNG HỢP */}
            {!loading && !error && totalReports === 0 && selectedDate && (
                <div className="text-center p-8 text-gray-500">
                    Không tìm thấy báo cáo nào vào ngày **{selectedDate}** tại vị trí **{selectedViTri}**.
                </div>
            )}
            
            {!loading && !error && totalReports > 0 && (
                <>
                    <KhoiA 
                    viTri={selectedViTri}
                        khoiAData={tongKhoiAData} 
                        bangLoiData={tongBangLoiData}
                        isReadOnly={true} 
                        onKhoiAChange={() => {}}
                        onBangLoiChange={() => {}}
                        onAddLoiRow={() => {}}
                        resetKey={0}
                    />
                </>
            )}
        </div>
    );
}