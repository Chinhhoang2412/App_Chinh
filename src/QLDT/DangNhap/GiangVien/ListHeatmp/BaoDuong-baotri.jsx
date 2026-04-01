import React, { useState, useEffect, useCallback, useMemo } from 'react';
// Import CircularIcon từ file bên ngoài (Tuyệt đối không sửa đổi)
import CircularIcon from './CircularIcon.jsx'; 


// Cấu hình API
const FRAPPE_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";
// SỬ DỤNG CÙNG BASE URL
const API_BASE_URL = 'http://apps.htmp.vn:8000/api/resource'; 

// --- Cấu hình Field CỤ THỂ CHO BẢO TRÌ KHUÔN ---

// Danh sách tất cả các trường cần lấy từ API
const ALL_FETCH_FIELDS = [
    "name", "date", "ma_nv1", "tên_nv_đánh_giá", "ma_nv2", "ten_nv2", "ngay_vao", 
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "target", "act", "danh_gia"
];

// Danh sách các trường được HIỂN THỊ trong bảng (ĐÃ BỎ ma_nv1, tên_nv_đánh_giá)
const VISIBLE_API_FIELDS = [
    "ma_nv2", "ten_nv2", "ngay_vao", 
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", 
    "target", "act", "danh_gia"
];

// Ánh xạ các trường API sang tên hiển thị bằng tiếng Việt
const DISPLAY_HEADERS_MAP = {
    "ma_nv2": "Mã NV",
    "ten_nv2": "Tên NV",
    "ngay_vao": "Ngày vào công ty",
    "a1": "Tĩnh khuôn 2 tấm",
    "a2": "Tĩnh khuôn 3 tấm",
    "a3": "Động pin đẩy thẳng",
    "a4": "Động có slider",
    "a5": "Động có đẩy xiên",
    "a6": "Khuôn có core dầu",
    "a7": "Bộ hot runner",
    "target": "Target",
    "act": "Act",
    "danh_gia": "Đánh giá",
};

// --- Component Chính BaoDuongBaotri ---

export default function BaoDuongBaotri({ selectedYear: propSelectedYear }) {
    // State cho việc lọc năm
    const [currentYearFilter, setCurrentYearFilter] = useState(String(new Date().getFullYear())); 
    
    const [mainTableData, setMainTableData] = useState([]); 
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState(null);
    const [yearError, setYearError] = useState(null); 

    // Danh sách các trường có kích thước chữ lớn hơn (11px)
    const LARGE_TEXT_BODY_FIELDS = useMemo(() => ["ma_nv2", "ten_nv2", "ngay_vao", "target", "act"], []);
    
    // Xác định các trường sẽ hiển thị dưới dạng CircularIcon (a1 đến a7)
    const CIRCULAR_ICON_FIELDS = useMemo(() => [
        "a1", "a2", "a3", "a4", "a5", "a6", "a7"
    ], []);

    // Định nghĩa độ rộng cột cho <colgroup>
    const COLUMN_WIDTHS = useMemo(() => {
        const widths = [];
        widths.push({ key: 'stt', width: 'w-10' }); 
        widths.push({ key: 'ma_nv2', width: 'w-20' }); 
        widths.push({ key: 'ten_nv2', width: 'w-36' }); 
        widths.push({ key: 'ngay_vao', width: 'w-24' }); 
        
        // 7 cột kỹ năng
        for (let i = 1; i <= 7; i++) {
            widths.push({ key: `a${i}`, width: 'w-20' }); 
        }
        widths.push({ key: 'target', width: 'w-16' }); 
        widths.push({ key: 'act', width: 'w-16' });
        widths.push({ key: 'danh_gia', width: 'w-16' }); 
        return widths;
    }, []);

    // Cấu hình Doctype
    const currentDoctypeConfig = useMemo(() => ({
        api: "SKMT bao tri khuon", 
        fields: ALL_FETCH_FIELDS,
        visibleFields: VISIBLE_API_FIELDS,
        headersMap: DISPLAY_HEADERS_MAP
    }), []);
    
    // Tạo danh sách năm tự động 
    const getYearOptions = () => {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let i = currentYear - 2; i <= currentYear + 1; i++) {
            years.push(String(i));
        }
        return years.sort((a, b) => b - a); 
    };
    
    const YEAR_OPTIONS = useMemo(() => getYearOptions(), []);

    // Hàm lọc dữ liệu trên client-side
    const filterData = useCallback((records, yearFilter) => {
        if (!records || records.length === 0) return [];
        
        let filteredRecords = records;
        
        if (yearFilter && yearFilter !== 'Tất cả') {
            filteredRecords = filteredRecords.filter(record => {
                const dateString = String(record.date || '');
                let recordYear = null;
                if (dateString.length >= 4) {
                    recordYear = dateString.substring(0, 4); 
                }
                return recordYear && recordYear === String(yearFilter);
            });
        }

        return filteredRecords;
    }, []);

    // Hàm tải dữ liệu API
    const fetchData = useCallback(async (yearFilter) => {
        setLoading(true);
        setApiError(null);
        setYearError(null); 
        setMainTableData([]);

        const authHeaders = { 
            'Authorization': `token ${FRAPPE_TOKEN}`,
            'Content-Type': 'application/json' 
        };
        
        const { fields } = currentDoctypeConfig;
        const encodedFields = JSON.stringify(fields);
        
        const doctypeName = currentDoctypeConfig.api; // SKMT bao tri khuon
        const encodedDoctypeName = encodeURIComponent(doctypeName); 
        
        const listUrl = `${API_BASE_URL}/${encodedDoctypeName}?fields=${encodedFields}`; 

        try {
            const listRes = await fetch(listUrl, { headers: authHeaders });
            
            if (!listRes.ok) {
                const errorText = await listRes.text();
                throw new Error(`Lỗi HTTP: ${listRes.status}. Phản hồi: ${errorText.substring(0, 100)}... (Kiểm tra Doctype: ${doctypeName})`);
            }
            
            const listJson = await listRes.json();
            const allRecords = listJson.data || [];

            const finalData = filterData(allRecords, yearFilter);
            
            if (finalData.length === 0) {
                if (allRecords.length > 0) {
                    setYearError(`⚠ Không tìm thấy bản ghi nào trong năm ${yearFilter}.`);
                } else {
                    setApiError(`⚠ Không tìm thấy dữ liệu nào từ API. Vui lòng kiểm tra API BASE URL và API Token.`);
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

    // TÍNH TOÁN SỐ LƯỢNG OK / NG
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

    // HÀM XỬ LÝ CHỌN NĂM
    const handleYearChange = (event) => {
        setCurrentYearFilter(event.target.value);
    };

    return (
        <div className="flex flex-col h-full">
            
            {/* --- Trạng thái Loading / Lỗi API Chung --- */}
            {loading && <p className="text-center text-blue-600">Đang tải dữ liệu...</p>}
            {apiError && <p className="text-center text-red-600 font-bold">⚠ {apiError}</p>}
            
            {/* --- HIỂN THỊ THỐNG KÊ OK/NG VÀ SELECT NĂM --- */}
            {!loading && !apiError && (
                <div className="mb-4 border-b border-gray-300 pb-2"> 
                    
                    <div className="flex justify-between items-start">
                        {/* KHỐI BÊN TRÁI: THỐNG KÊ + SELECT */}
                        <div className="flex flex-col">
                            
                            {/* Dòng 1: Thống kê OK/NG */}
                            <div className="flex items-center space-x-6 text-xl font-bold leading-relaxed mb-2"> 
                                
                                <div className="text-blue-600">
                                    Đạt: <span className="text-2xl text-blue-600 font-extrabold">{countOK}</span>
                                </div>
                                
                                <div className="text-red-600">
                                    Không đạt: <span className="text-2xl text-red-600 font-extrabold">{countNG}</span>
                                </div>
                                
                                {/* 🚀 SELECT CHỌN NĂM */}
                                <div className="flex items-center space-x-2">
                                    <label htmlFor="year-select" className="text-gray-700 font-normal">Chọn Năm:</label>
                                    <select
                                        id="year-select"
                                        value={currentYearFilter}
                                        onChange={handleYearChange}
                                        className="border border-gray-300 rounded-md p-2 text-xl h-10 bg-white font-normal focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        {YEAR_OPTIONS.map(year => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* DÒNG 2: THÔNG BÁO LỖI LỌC NĂM */}
                            {yearError && (
                                <p className="text-red-600 font-bold text-sm -mt-1 ml-[calc(300px)]"> 
                                    {yearError}
                                </p>
                            )}
                        </div>
                        
                        {/* KHỐI BÊN PHẢẢI: ẢNH CHÚ GIẢI */}
                        <div>
                             <img 
                                src="/daotao-chugiai.png" 
                                alt="Chú giải Đào tạo" 
                                className="h-20 object-contain" 
                            />
                        </div>
                    </div>
                </div>
            )}
            {/* ----------------------------------------------------------------- */}

            {/* --- Hiển thị Bảng --- */}
            {!loading && !apiError && mainTableData.length > 0 ? (
                <div className="overflow-x-auto shadow-xl rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-300 bg-white table-fixed">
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
                                    <td className="px-2 py-1 whitespace-nowrap text-[9px] text-black border-r border-gray-400">
                                        <div className="flex items-center justify-center h-full">{rowIndex + 1}</div>
                                    </td>
                                    {currentDoctypeConfig.visibleFields.map((headerKey) => {
                                        const cellValue = row[headerKey] !== undefined && row[headerKey] !== null ? String(row[headerKey]) : "—";
                                        
                                        // Logic tô màu cho cột 'danh_gia'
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
                                                className={`px-2 py-1 whitespace-nowrap border-r border-gray-400 ${sizeClass} ${colorClass} ${
                                                    CIRCULAR_ICON_FIELDS.includes(headerKey) || ['target', 'act', 'danh_gia', 'ngay_vao'].includes(headerKey) ? 'text-center' : 'text-left'
                                                }`}
                                            >
                                                {CIRCULAR_ICON_FIELDS.includes(headerKey) ? (
                                                    <div className="flex items-center justify-center h-full">
                                                        {/* --- ÁP DỤNG LOGIC CIRCULARICON: TRUYỀN GIÁ TRỊ 0-4 TRỰC TIẾP --- */}
                                                        <CircularIcon 
                                                            // Đảm bảo giá trị là số nguyên (Int)
                                                            value={parseInt(row[headerKey], 10)} 
                                                            size={18}
                                                        />
                                                        {/* ----------------------------------------------------------------- */}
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
                // Thông báo không tìm thấy dữ liệu chung
                !loading && !apiError && !yearError && (
                    <p className="text-center text-gray-500 mt-8">
                        Không tìm thấy dữ liệu nào.
                    </p>
                )
            )}
        </div>
    );
}