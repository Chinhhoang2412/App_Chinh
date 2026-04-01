import React, { useState, useEffect, useCallback, useMemo } from 'react';
// Sửa đường dẫn import theo yêu cầu
import CircularIcon from './CircularIcon.jsx'; 

// Cấu hình API
const FRAPPE_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";
const API_BASE_URL = 'https://apps.htmp.vn:444/api/resource';

// --- Cấu hình Field ---

// 1. Danh sách field cần lấy (Bỏ trang_thai để tránh lỗi 417)
const ALL_FETCH_FIELDS = [
    "name", "date", 
    "ma_nv2", "ten_nv2", // Thông tin người được đánh giá
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", 
    "target", "act", "danh_gia"
];

// 2. Danh sách field hiển thị
const VISIBLE_API_FIELDS = [
    "ma_nv2", "ten_nv2", 
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", 
    "target", "act", "danh_gia"
];

// 3. Mapping tên cột (Theo danh sách Đổ nhựa bạn gửi)
const DISPLAY_HEADERS_MAP = {
    "ma_nv2": "Mã nhân viên",
    "ten_nv2": "Tên nhân viên",
    "a1": "Bàn giao ca", 
    "a2": "Thao tác Handy", 
    "a3": "In tem", 
    "a4": "Ghi chép DL", 
    "a5": "Đổ nhựa",       // Khác với file Thay gate
    "a6": "VS máy sấy",    // Khác với file Thay gate
    "a7": "Thay gate",     // Khác với file Thay gate
    "a8": "VS MXC",        // Khác với file Thay gate
    "a9": "Sấy nhựa TK", 
    "a10": "Trộn nhựa",
    "target": "Target", 
    "act": "Act", 
    "danh_gia": "Đánh giá",
};

export default function NvlDoNhua({ selectedYear: propSelectedYear }) {
    const [currentYearFilter, setCurrentYearFilter] = useState('2025'); 
    const [mainTableData, setMainTableData] = useState([]); 
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState(null);
    const [yearError, setYearError] = useState(null); 

    // Các cột chữ to
    const LARGE_TEXT_BODY_FIELDS = useMemo(() => ["ma_nv2", "ten_nv2", "target", "act"], []);
    
    // Các cột hiển thị icon tròn
    const CIRCULAR_ICON_FIELDS = useMemo(() => [
        "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10"
    ], []);
    
    // Các cột tô màu xanh lá (Kỹ năng)
    const GREEN_COLUMN_FIELDS = useMemo(() => [
        "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10"
    ], []);

    // Độ rộng cột
    const COLUMN_WIDTHS = useMemo(() => {
        const widths = [];
        widths.push({ key: 'stt', width: 'w-10' }); 
        widths.push({ key: 'ma_nv2', width: 'w-24' }); 
        widths.push({ key: 'ten_nv2', width: 'w-40' }); 
        for (let i = 1; i <= 10; i++) {
            widths.push({ key: `a${i}`, width: 'w-16' }); 
        }
        widths.push({ key: 'target', width: 'w-16' }); 
        widths.push({ key: 'act', width: 'w-16' });
        widths.push({ key: 'danh_gia', width: 'w-20' }); 
        return widths;
    }, []);

    const currentDoctypeConfig = useMemo(() => ({
        api: "SKMT Nvl do nhua", 
        fields: ALL_FETCH_FIELDS,
        visibleFields: VISIBLE_API_FIELDS,
        headersMap: DISPLAY_HEADERS_MAP
    }), []);
    
    // Logic Lọc (Chỉ lọc theo Năm)
    const filterData = useCallback((records, yearFilter) => {
        if (!records || records.length === 0) return [];
        
        let filteredRecords = records;

        // Lọc theo năm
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

    // Hàm gọi API
    const fetchData = useCallback(async (yearFilter) => {
        setLoading(true);
        setApiError(null);
        setYearError(null); 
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
                console.error("API Error URL:", listUrl);
                throw new Error(`Lỗi HTTP: ${listRes.status}. Kiểm tra tên Doctype "SKMT Nvl do nhua"`);
            }
            
            const listJson = await listRes.json();
            const allRecords = listJson.data || [];

            const finalData = filterData(allRecords, yearFilter);
            
            if (finalData.length === 0) {
                if (yearFilter !== 'Tất cả') {
                    setYearError(`⚠ Không tìm thấy bản ghi nào trong năm ${yearFilter}.`);
                } else if (allRecords.length > 0) {
                    setApiError(`⚠ Không có dữ liệu hiển thị.`);
                }
            }
            
            setMainTableData(finalData);

        } catch (err) {
            console.error("Lỗi khi tải dữ liệu:", err);
            setApiError(`${err.message}`);
        } finally {
            setLoading(false);
        }
    }, [currentDoctypeConfig, filterData]); 

    useEffect(() => {
        fetchData(currentYearFilter);
    }, [fetchData, currentYearFilter]); 

    // Tính toán OK/NG
    const { countOK, countNG } = useMemo(() => {
        let ok = 0;
        let ng = 0;
        mainTableData.forEach(record => {
            const danhGia = String(record.danh_gia || '').toUpperCase().trim();
            if (danhGia === 'OK') ok += 1;
            else if (danhGia === 'NG') ng += 1;
        });
        return { countOK: ok, countNG: ng };
    }, [mainTableData]);

    const handleYearChange = (event) => setCurrentYearFilter(event.target.value);

    return (
        <div className="flex flex-col h-full">
            {/* Loading / Error */}
            {loading && <p className="text-center text-blue-600">Đang tải dữ liệu...</p>}
            {apiError && <p className="text-center text-red-600 font-bold">⚠ {apiError}</p>}
            
            {/* Header Thống kê & Filter */}
            {!loading && !apiError && (
                <div className="mb-4 border-b border-gray-300 pb-2"> 
                    <div className="flex justify-between items-start">
                        <div className="flex flex-col">
                            <div className="flex items-center space-x-6 text-xl font-bold leading-relaxed mb-2"> 
                                <div className="text-blue-600">
                                    Đạt: <span className="text-2xl text-blue-600 font-extrabold">{countOK}</span>
                                </div>
                                <div className="text-red-600">
                                    Không đạt: <span className="text-2xl text-red-600 font-extrabold">{countNG}</span>
                                </div>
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
                            {yearError && (
                                <p className="text-red-600 font-bold text-sm -mt-1 ml-[calc(300px)]"> 
                                    {yearError}
                                </p>
                            )}
                        </div>
                        <div>
                             <img src="/daotao-chugiai.png" alt="Chú giải" className="h-20 object-contain" />
                        </div>
                    </div>
                </div>
            )}

            {/* Table */}
            {!loading && !apiError && mainTableData.length > 0 ? (
                <div className="overflow-x-auto shadow-xl rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-300 bg-white table-fixed">
                        <colgroup>
                            <col key="stt" className={COLUMN_WIDTHS.find(c => c.key === 'stt')?.width || ''} /> 
                            {currentDoctypeConfig.visibleFields.map(headerKey => (
                                <col key={headerKey} className={COLUMN_WIDTHS.find(c => c.key === headerKey)?.width || ''} />
                            ))}
                        </colgroup>
                        <thead className="bg-gray-100 sticky top-0 shadow-sm">
                            <tr>
                                <th className="px-2 py-1 text-left text-[9px] font-bold text-black uppercase tracking-wider border-r border-gray-400">STT</th>
                                {currentDoctypeConfig.visibleFields.map(headerKey => (
                                    <th 
                                        key={headerKey} 
                                        className={`px-2 py-1 text-left font-bold uppercase tracking-wider border-r border-gray-400 ${
                                            LARGE_TEXT_BODY_FIELDS.includes(headerKey) ? 'text-[9px]' : 'text-[8px]'
                                        } ${GREEN_COLUMN_FIELDS.includes(headerKey) ? 'bg-green-100 text-green-700' : 'text-black'}`}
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
                                        
                                        // Xử lý màu sắc
                                        let extraClass = 'text-black'; 
                                        if (GREEN_COLUMN_FIELDS.includes(headerKey)) {
                                            extraClass = 'bg-green-50 text-green-700 font-medium';
                                        } else if (headerKey === 'danh_gia') {
                                            if (cellValue.toUpperCase() === 'OK') extraClass = 'text-blue-600 font-bold';
                                            else if (cellValue.toUpperCase() === 'NG') extraClass = 'text-red-600 font-bold';
                                        }
                                        
                                        const sizeClass = LARGE_TEXT_BODY_FIELDS.includes(headerKey) ? 'text-[11px]' : 'text-[10px]';

                                        return (
                                            <td key={headerKey} className={`px-2 py-1 whitespace-nowrap border-r border-gray-400 ${sizeClass} ${extraClass}`}>
                                                {CIRCULAR_ICON_FIELDS.includes(headerKey) ? (
                                                    <div className="flex items-center justify-center h-full">
                                                        <CircularIcon value={parseInt(row[headerKey], 10)} size={16} /> 
                                                    </div>
                                                ) : cellValue}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                !loading && !apiError && !yearError && (
                    <p className="text-center text-gray-500 mt-8">Không tìm thấy dữ liệu nào.</p>
                )
            )}
        </div>
    );
}