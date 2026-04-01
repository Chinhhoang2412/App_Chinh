import React, { useState, useEffect, useCallback, useMemo } from 'react';
import CircularIcon from './CircularIcon.jsx'; // Kết nối với component CircularIcon đã có sẵn


// Cấu hình API CircularIcon 
const FRAPPE_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";
const API_BASE_URL = 'https://apps.htmp.vn:444/api/resource'; // Giữ nguyên API_BASE_URL của bạn

// --- Cấu hình Field ---

// Danh sách tất cả các trường cần lấy từ API (cần cho cả hiển thị và lọc)
const ALL_FETCH_FIELDS = [
    "name", "ma_nv", "ten_nv", "trang_thai", "chuc_danh", "date", "ca_sx", 
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", 
    "a13", 
    "target", "act", "danh_gia"
];

// Danh sách các trường được HIỂN THỊ trong bảng 
const VISIBLE_API_FIELDS = [
    "ma_nv", "ten_nv", "chuc_danh", "ca_sx", 
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", 
    "a13", 
    "target", "act", "danh_gia"
];

// Ánh xạ các trường API sang tên hiển thị bằng tiếng Việt
const DISPLAY_HEADERS_MAP = {
    "ma_nv": "Mã nhân viên", "ten_nv": "Tên nhân viên", "chuc_danh": "Chức danh", "ca_sx": "Ca SX",
    "a1": "Sử dụng màn hình OI", "a2": "Viết báo cáo nhỏ", "a3": "Set up lưới in bằng tay",
    "a4": "Set up máy in", "a5": "In tay", "a6": "Vận hành máy in", "a7": "Sửa chữa lưới in",
    "a8": "Ngoại quan", "a9": "Dán tape", "a10": "Gia công phụ", "a11": "Setup máy hot",
    "a12": "Hot", "a13": "Lắp ráp",
    "target": "Target", "act": "Act", "danh_gia": "Đánh giá",
};

export default function SanXuatInHot({ selectedYear: propSelectedYear }) {
    // 1. STATE MỚI: State cho việc lọc năm, mặc định là '2025'
    const [currentYearFilter, setCurrentYearFilter] = useState('2025'); 
    
    const [mainTableData, setMainTableData] = useState([]); 
    const [loading, setLoading] = useState(false);
    // 2. STATE LỖI TÁCH RỜI: Tách lỗi API chung và lỗi lọc năm cụ thể
    const [apiError, setApiError] = useState(null);
    const [yearError, setYearError] = useState(null); 

    // Danh sách các trường có kích thước chữ lớn hơn (11px)
    const LARGE_TEXT_BODY_FIELDS = useMemo(() => ["ma_nv", "ten_nv", "chuc_danh", "ca_sx", "target", "act"], []);
    
    // Xác định các trường sẽ hiển thị dưới dạng CircularIcon (a1 đến a13)
    const CIRCULAR_ICON_FIELDS = useMemo(() => [
        "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13"
    ], []);

    // Định nghĩa độ rộng cột cho <colgroup>
    const COLUMN_WIDTHS = useMemo(() => {
        const widths = [];
        
        widths.push({ key: 'stt', width: 'w-10' }); 
        widths.push({ key: 'ma_nv', width: 'w-20' }); 
        widths.push({ key: 'ten_nv', width: 'w-36' }); 
        widths.push({ key: 'chuc_danh', width: 'w-24' }); 
        widths.push({ key: 'ca_sx', width: 'w-16' }); 

        // 13 cột A1-A13
        for (let i = 1; i <= 13; i++) {
            widths.push({ key: `a${i}`, width: 'w-20' }); 
        }

        widths.push({ key: 'target', width: 'w-16' }); 
        widths.push({ key: 'act', width: 'w-16' });
        widths.push({ key: 'danh_gia', width: 'w-16' }); 

        return widths;
    }, []);

    // Sử dụng useMemo để tránh re-render không cần thiết
    const currentDoctypeConfig = useMemo(() => ({
        // Tên Doctype chính xác
        api: "SKMT San xuat inhot", 
        fields: ALL_FETCH_FIELDS,
        visibleFields: VISIBLE_API_FIELDS,
        headersMap: DISPLAY_HEADERS_MAP
    }), []);
    
    // Hàm lọc dữ liệu trên client-side (giữ nguyên logic)
    const filterData = useCallback((records, yearFilter) => {
        if (!records || records.length === 0) return [];
        
        let filteredRecords = records;

        // 1. Lọc theo trạng thái: Bắt buộc chỉ lấy "Bình thường"
        filteredRecords = records.filter(record => record.trang_thai === 'Bình thường');

        // 2. Lọc theo năm (trích xuất 4 ký tự đầu tiên từ trường 'date')
        if (yearFilter && yearFilter !== 'Tất cả') {
            filteredRecords = filteredRecords.filter(record => {
                const dateString = String(record.date || '');
                
                let recordYear = null;

                // Trích xuất năm từ định dạng YYYY-MM-DD
                if (dateString.length >= 4) {
                    recordYear = dateString.substring(0, 4); 
                }
                
                return recordYear && recordYear === String(yearFilter);
            });
        }

        return filteredRecords;
    }, []);

    // Hàm tải dữ liệu API (Cập nhật logic lỗi)
    const fetchData = useCallback(async (yearFilter) => {
        setLoading(true);
        setApiError(null);
        setYearError(null); // Reset lỗi năm
        setMainTableData([]);

        const authHeaders = { 
            'Authorization': `token ${FRAPPE_TOKEN}`,
            'Content-Type': 'application/json' 
        };
        
        const { api, fields } = currentDoctypeConfig;

        const encodedFields = JSON.stringify(fields);
        const encodedDoctypeName = encodeURIComponent(api); 
        
        const listUrl = `${API_BASE_URL}/${encodedDoctypeName}?fields=${encodedFields}&limit_page_length=500`;

        try {
            const listRes = await fetch(listUrl, { headers: authHeaders });
            
            if (!listRes.ok) {
                // Lỗi API nghiêm trọng
                throw new Error(`Lỗi HTTP: ${listRes.status}. Vui lòng kiểm tra API Token hoặc Doctype name.`);
            }
            
            const listJson = await listRes.json();
            const allRecords = listJson.data || [];

            // Áp dụng bộ lọc cho dữ liệu nhận được
            const finalData = filterData(allRecords, yearFilter);
            
            if (finalData.length === 0) {
                if (yearFilter !== 'Tất cả') {
                    // Set lỗi lọc năm
                    setYearError(`⚠ Không tìm thấy bản ghi "Bình thường" nào trong năm ${yearFilter}.`);
                } else if (allRecords.length > 0) {
                    setApiError(`⚠ Không tìm thấy bản ghi có trạng thái "Bình thường".`);
                }
            }
            
            setMainTableData(finalData);

        } catch (err) {
            console.error("Lỗi khi tải dữ liệu:", err);
            setApiError(`Lỗi kết nối hoặc API: ${err.message}.`);
        } finally {
            setLoading(false);
        }
    }, [currentDoctypeConfig, filterData]); 

    // Tải dữ liệu khi currentYearFilter thay đổi
    useEffect(() => {
        fetchData(currentYearFilter);
    }, [fetchData, currentYearFilter]); 

    // 3. LOGIC TÍNH TOÁN OK/NG
    const { countOK, countNG } = useMemo(() => {
        let ok = 0;
        let ng = 0;

        mainTableData.forEach(record => {
            const danhGia = String(record.danh_gia || '').toUpperCase().trim();
            if (danhGia === 'OK') {
                ok += 1;
            } else if (danhGia === 'NG') {
                ng += 1;
            }
        });

        return { countOK: ok, countNG: ng };
    }, [mainTableData]);

    // 4. HÀM XỬ LÝ CHỌN NĂM
    const handleYearChange = (event) => {
        setCurrentYearFilter(event.target.value);
    };


    return (
        <div className="flex flex-col h-full">
            
            {/* --- Trạng thái Loading / Lỗi API Chung --- */}
            {loading && <p className="text-center text-blue-600">Đang tải dữ liệu...</p>}
            {apiError && <p className="text-center text-red-600 font-bold">⚠ {apiError}</p>}
            
            {/* 5. KHỐI HIỂN THỊ THỐNG KÊ, SELECT VÀ ẢNH (ĐÃ CHỈNH SỬA) */}
            {!loading && !apiError && (
                <div className="mb-4 border-b border-gray-300 pb-2"> 
                    
                    <div className="flex justify-between items-start">
                        {/* KHỐI BÊN TRÁI: THỐNG KÊ + SELECT */}
                        <div className="flex flex-col">
                            {/* Dòng 1: Thống kê OK/NG (text-xl to hơn, items-center để căn giữa) */}
                            <div className="flex items-center space-x-6 text-xl font-bold leading-relaxed mb-2"> 
                                
                                 <div className="text-blue-600">
                                    Đạt: <span className="text-2xl text-blue-600 font-extrabold">{countOK}</span>
                                </div>
                                {/* 🎯 NV NG */}
                                <div className="text-red-600">
                                    Không đạt: <span className="text-2xl text-red-600 font-extrabold">{countNG}</span>
                                </div>
                                
                                {/* 🚀 SELECT CHỌN NĂM (Font to và căn giữa) */}
                                <div className="flex items-center space-x-2">
                                    <label htmlFor="year-select" className="text-gray-700 font-normal">Chọn Năm:</label>
                                    <select
                                        id="year-select"
                                        value={currentYearFilter}
                                        onChange={handleYearChange}
                                        className="border border-gray-300 rounded-md p-2 text-xl h-10 bg-white font-normal focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="2024">2024</option>
                                        <option value="2025">2025</option>
                                        <option value="2026">2026</option>
                                    </select>
                                </div>
                            </div>

                            {/* DÒNG 2: THÔNG BÁO LỖI LỌC NĂM (ĐẶT NGAY DƯỚI DÒNG CHỌN NĂM) */}
                            {yearError && (
                                <p className="text-red-600 font-bold text-sm -mt-1 ml-[calc(300px)]"> 
                                    {yearError}
                                </p>
                            )}
                        </div>
                        
                        {/* KHỐI BÊN PHẢI: ẢNH CHÚ GIẢI (h-20 = gấp đôi) */}
                        <div>
                             <img 
                                src="/daotao-chugiai.png" 
                                alt="Chú giải Đào tạo" 
                                className="h-20 object-contain" // Tăng kích thước ảnh
                            />
                        </div>
                    </div>
                </div>
            )}
            {/* ----------------------------------------------------------------- */}
            
            {/* --- Hiển thị Bảng --- */}
            {!loading && !apiError && mainTableData.length > 0 ? (
                <div className="overflow-x-auto shadow-xl rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-300 bg-white **table-fixed**">
                        
                        <colgroup>
                            {/* STT */}
                            <col key="stt" className={COLUMN_WIDTHS.find(c => c.key === 'stt')?.width || ''} /> 
                            {/* Các cột hiển thị */}
                            {currentDoctypeConfig.visibleFields.map(headerKey => (
                                <col 
                                    key={headerKey} 
                                    className={COLUMN_WIDTHS.find(c => c.key === headerKey)?.width || ''} 
                                />
                            ))}
                        </colgroup>
                        
                        <thead className="bg-gray-100 sticky top-0 shadow-sm">
                            <tr>
                                <th className="px-2 py-1 text-left text-[9px] font-bold text-black uppercase tracking-wider border-r border-gray-400">STT</th>
                                {currentDoctypeConfig.visibleFields.map(headerKey => (
                                    <th 
                                        key={headerKey} 
                                        className={`px-2 py-1 text-left font-bold text-black uppercase tracking-wider border-r border-gray-400 ${
                                            LARGE_TEXT_BODY_FIELDS.includes(headerKey) ? 'text-[9px]' : 'text-[8px]'
                                        }`}
                                    >
                                        {currentDoctypeConfig.headersMap[headerKey] || headerKey}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-300">
                            {mainTableData.map((row, rowIndex) => (
                                <tr key={row.name || rowIndex} className="hover:bg-blue-50 transition duration-100">
                                    <td className="px-2 py-1 whitespace-nowrap text-[9px] text-black border-r border-gray-400">{rowIndex + 1}</td>
                                    {currentDoctypeConfig.visibleFields.map((headerKey) => {
                                        
                                        const cellValue = row[headerKey] !== undefined && row[headerKey] !== null ? String(row[headerKey]) : "—";
                                        
                                        let colorClass = 'text-black'; 
                                        if (headerKey === 'danh_gia') {
                                            if (cellValue.toUpperCase() === 'OK') {
                                                colorClass = 'text-blue-600 font-bold'; 
                                            } else if (cellValue.toUpperCase() === 'NG') {
                                                colorClass = 'text-red-600 font-bold'; 
                                            } else {
                                                colorClass = 'text-black'; 
                                            }
                                        }

                                        const sizeClass = LARGE_TEXT_BODY_FIELDS.includes(headerKey) ? 'text-[11px]' : 'text-[10px]';

                                        return (
                                            <td 
                                                key={headerKey} 
                                                className={`px-2 py-1 whitespace-nowrap border-r border-gray-400 ${sizeClass} ${colorClass}`}
                                            >
                                                {/* HIỂN THỊ ICON NẾU LÀ CÁC TRƯỜNG A1 ĐẾN A13 */}
                                                {CIRCULAR_ICON_FIELDS.includes(headerKey) ? (
                                                    <div className="flex items-center justify-center h-full"> 
                                                        <CircularIcon value={parseInt(row[headerKey], 10)} size={16} /> 
                                                    </div>
                                                ) : (
                                                    cellValue
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                // Hiển thị thông báo không tìm thấy dữ liệu chung
                !loading && !apiError && !yearError && (
                    <p className="text-center text-gray-500 mt-8">
                        Không tìm thấy dữ liệu "Bình thường" nào.
                    </p>
                )
            )}
        </div>
    );
}