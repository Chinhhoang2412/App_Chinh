import React, { useState, useEffect, useMemo } from 'react';

// Khai báo hằng số API Token và Endpoint
const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";
const API_URL = "https://apps.htmp.vn:444/api/resource/Quan%20ly%20camera?fields=%5B%22name%22,%22kenh%22,%22ten_cam%22,%22ip%22,%22dau%22,%22goc_nhin%22%5D&limit_page_length=5000";

/**
 * Helper function để trích xuất và chuyển đổi phần số từ một chuỗi 
 * (ví dụ: 'DVR01', 'D1') thành số nguyên để sắp xếp.
 * @param {string | number | null | undefined} value 
 * @returns {number}
 */
const extractNumber = (value) => {
    if (!value) return 0;
    const valueString = String(value);
    // Tìm kiếm chuỗi số đầu tiên trong giá trị
    const match = valueString.match(/(\d+)/);
    // Trả về số nguyên, hoặc 0 nếu không tìm thấy (đảm bảo các giá trị không chuẩn được xử lý)
    return match ? parseInt(match[1], 10) : 0;
};

// Component con cho ô nhập lọc có nút xóa (ClearableFilterInput)
const ClearableFilterInput = ({ column, value, onChange, onClear }) => {
    return (
        <div className="mt-1 relative flex items-center">
            <input 
                type="text" 
                placeholder="Lọc..." 
                className={`w-full p-1 border rounded text-xs text-black ${value ? 'pr-6' : 'pr-2'}`}
                value={value} 
                onChange={(e) => onChange(column, e.target.value)} 
                onClick={(e) => e.stopPropagation()} 
            />
            {value && (
                <button
                    onClick={(e) => { 
                        e.stopPropagation(); 
                        onClear(column); 
                    }}
                    title={`Xóa lọc ${column}`}
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 p-1 text-gray-500 hover:text-red-600 transition duration-150 rounded-full flex items-center justify-center mr-1 focus:outline-none"
                >
                    {/* SVG icon cho dấu X */}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
            )}
        </div>
    );
};


const App = () => {
    const [cameraData, setCameraData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // --- STATE VÀ HÀM CHO CHỨC NĂNG LỌC ---
    const [filters, setFilters] = useState({
        kenh: '',
        ten_cam: '',
        ip: '',
        dau: '',
        goc_nhin: ''
    });
    
    const handleFilterChange = (column, value) => {
        setFilters(prev => ({ ...prev, [column]: value }));
    };

    const handleClearFilter = (column) => {
        setFilters(prev => ({ ...prev, [column]: '' }));
    };

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(API_URL, {
                    method: 'GET',
                    headers: {
                        'Authorization': `token ${API_TOKEN}`,
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    },
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(`Lỗi HTTP: ${response.status} - ${errorText.substring(0, 100)}...`);
                }

                const result = await response.json();
                
                if (result.data && Array.isArray(result.data)) {
                    setCameraData(result.data);
                } else if (Array.isArray(result)) {
                    setCameraData(result);
                } else {
                    setCameraData([]);
                    setError("Cấu trúc dữ liệu không hợp lệ. Vui lòng kiểm tra lại API.");
                }
            } catch (e) {
                console.error("Lỗi khi tải dữ liệu:", e);
                setError(`Không thể tải dữ liệu: ${e.message}`);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // --- LOGIC LỌC VÀ SẮP XẾP DỮ LIỆU BẰNG useMemo ---
    const sortedAndFilteredData = useMemo(() => {
        // 1. Áp dụng Lọc
        const filtered = cameraData.filter(item => {
            return Object.keys(filters).every(key => {
                if (!filters[key]) return true;
                const itemValue = item[key] ? item[key].toString().toLowerCase() : '';
                const filterValue = filters[key].toLowerCase();
                return itemValue.includes(filterValue);
            });
        });

        // 2. Áp dụng Sắp xếp phức hợp
        // Yêu cầu: 
        // a) Sắp xếp theo Đầu ghi (dau) tăng dần theo số (DVR01, DVR02, ...)
        // b) Trong cùng Đầu ghi, sắp xếp theo Kênh số (kenh) tăng dần theo số (D1, D2, ...)
        return filtered.sort((a, b) => {
            // Sắp xếp chính: Thuộc đầu ghi (dau)
            const dauA = extractNumber(a.dau);
            const dauB = extractNumber(b.dau);

            if (dauA !== dauB) {
                return dauA - dauB;
            }

            // Sắp xếp phụ: Kênh số (kenh)
            const kenhA = extractNumber(a.kenh);
            const kenhB = extractNumber(b.kenh);

            return kenhA - kenhB;
        });
    }, [cameraData, filters]);
    // --- KẾT THÚC LOGIC LỌC & SẮP XẾP ---

    const filteredCount = sortedAndFilteredData.length;

    return (
        <div className="min-h-screen bg-gray-50 p-0 sm:p-0 font-inter">
            <script src="https://cdn.tailwindcss.com"></script>
            <style>{`
                .font-inter { font-family: 'Inter', sans-serif; }
            `}</style>
            <div className="w-full mx-auto bg-white shadow-xl rounded-2xl p-4">
                {loading && (
                    <div className="flex justify-center items-center h-full">
                        <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className="ml-3 text-lg text-black">Đang tải dữ liệu...</p>
                    </div>
                )}

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl relative mb-6" role="alert">
                        <strong className="font-bold">Lỗi: </strong>
                        <span className="block sm:inline">{error}</span>
                        <p className="text-sm mt-2">Vui lòng kiểm tra API URL, Token và Quyền truy cập.</p>
                    </div>
                )}

                {!loading && !error && cameraData.length > 0 && (
                    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-lg max-h-[660px] overflow-y-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-blue-600 text-white sticky top-0 shadow-md">
                                <tr>
                                    {/* Cột 1: STT */}
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider w-12 rounded-tl-xl sticky top-0">
                                        STT
                                    </th>
                                    {/* Cột 2: Tên Camera (ten_cam) */}
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider sticky top-0">
                                        <div className="flex items-center">
                                            Tên Camera
                                        </div>
                                        <ClearableFilterInput 
                                            column="ten_cam" 
                                            value={filters['ten_cam']} 
                                            onChange={handleFilterChange} 
                                            onClear={handleClearFilter}
                                        />
                                    </th>
                                    {/* Cột 3: Thuộc đầu ghi (dau) */}
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider sticky top-0">
                                        <div className="flex items-center">
                                            Thuộc đầu ghi
                                        </div>
                                        <ClearableFilterInput 
                                            column="dau" 
                                            value={filters['dau']} 
                                            onChange={handleFilterChange} 
                                            onClear={handleClearFilter}
                                        />
                                    </th>
                                    {/* Cột 4: Kênh số (kenh) */}
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider sticky top-0">
                                        <div className="flex items-center">
                                            Kênh số
                                        </div>
                                        <ClearableFilterInput 
                                            column="kenh" 
                                            value={filters['kenh']} 
                                            onChange={handleFilterChange} 
                                            onClear={handleClearFilter}
                                        />
                                    </th>
                                    {/* Cột 5: Địa chỉ IP (ip) */}
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider sticky top-0">
                                        <div className="flex items-center">
                                            Địa chỉ IP
                                        </div>
                                        <ClearableFilterInput 
                                            column="ip" 
                                            value={filters['ip']} 
                                            onChange={handleFilterChange} 
                                            onClear={handleClearFilter}
                                        />
                                    </th>
                                    {/* Cột 6: Góc nhìn (goc_nhin) - Tùy chỉnh vị trí và kích thước */}
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider w-1/3 rounded-tr-xl sticky top-0">
                                        {/* DÒNG 1: Chỉ Tiêu đề */}
                                        <div className="flex items-center">
                                            Góc nhìn
                                        </div>
                                        {/* DÒNG 2: Input lọc + Số lượng */}
                                        <div className="flex justify-between items-center mt-1">
                                            <div className="w-[300px]">
                                                <ClearableFilterInput 
                                                    column="goc_nhin" 
                                                    value={filters['goc_nhin']} 
                                                    onChange={handleFilterChange} 
                                                    onClear={handleClearFilter}
                                                />
                                            </div>
                                            {/* Số lượng (phải, màu đỏ) */}
                                            <span className="text-lg font-semibold whitespace-nowrap text-yellow-300">
                                                Số lượng: {filteredCount}
                                            </span>
                                        </div>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {sortedAndFilteredData.length > 0 ? (
                                    sortedAndFilteredData.map((camera, index) => (
                                        <tr key={camera.name || index} className="hover:bg-gray-50 transition duration-150">
                                            {/* Cột 1: STT */}
                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-blackw-12">
                                                {index + 1}
                                            </td>
                                            {/* Cột 2: Tên Camera (ten_cam) */}
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-black">
                                                {camera.ten_cam}
                                            </td>
                                            {/* Cột 3: Thuộc đầu ghi (dau) */}
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-black">
                                                {camera.dau}
                                            </td>
                                            {/* Cột 4: Kênh số (kenh) */}
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-black">
                                                {camera.kenh}
                                            </td>
                                            {/* Cột 5: Địa chỉ IP (ip) */}
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-black">
                                                {camera.ip}
                                            </td>
                                            {/* Cột 6: Góc nhìn (goc_nhin) */}
                                            <td className="px-4 py-3 text-sm text-black w-1/3 break-words">
                                                {camera.goc_nhin}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="text-center py-10 text-black">
                                            Không tìm thấy dữ liệu camera nào phù hợp.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && cameraData.length === 0 && !error && (
                    <div className="flex flex-col items-center justify-center h-48 bg-gray-100 rounded-xl p-4">
                        <svg className="w-10 h-10 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        <p className="text-lg text-black">Không tìm thấy dữ liệu camera nào.</p>
                        <p className="text-sm text-gray-400 mt-1">Vui lòng kiểm tra lại API và Token đã cung cấp.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default App;