import React, { useState, useEffect, useMemo } from 'react';

// Giả định: Các tiện ích chung (như PlaceholderImage, getFileUrl, baseUrl, token) đã được đưa vào file này.
import { PlaceholderImage, getFileUrl, baseUrl, token } from "./ListCheckSheet/commonUtils";

// Import các Check Sheet đã tách
import { detailSchema as BinhKhoGaMiniSchema, renderIssueTableDetails as renderBinhKhoGaMiniIssueTable } from './ListCheckSheet/BinhKhoGaMini'; 
import { detailSchema as MayBomSchema, renderIssueTableDetails as renderMayBomIssueTable } from './ListCheckSheet/MayBom';
import { detailSchema as MayBomDiezenSchema, renderIssueTableDetails as renderMayBomDiezenIssueTable } from './ListCheckSheet/MayBomDiezen';
import { detailSchema as MayPhatDienSchema, renderIssueTableDetails as renderMayPhatDienIssueTable } from './ListCheckSheet/MayphatdienDO';
import { detailSchema as TramDienSchema, renderIssueTableDetails as renderTramDienTable } from './ListCheckSheet/TramDienPCCC';
import { detailSchema as ThietBiNhietSchema, renderIssueTableDetails as renderThietBiNhietTable } from './ListCheckSheet/ThietBiSinhNhiet';
import { detailSchema as DungCuPCCCSchema, renderIssueTableDetails as renderDungCuPCCCTable } from './ListCheckSheet/DungCuPCCC';
import { detailSchema as PhongDieuKhienSchema, renderIssueTableDetails as renderPhongDieuKhienTable } from './ListCheckSheet/PhongDieuKhienTrungTam';
import { detailSchema as OtoXeMaySchema, renderIssueTableDetails as renderOtoXeMayTable } from './ListCheckSheet/OtoXeMay';
import { detailSchema as KhuCoKhiSchema, renderIssueTableDetails as renderKhuCoKhiTable } from './ListCheckSheet/KhuCoKhi';
import { detailSchema as KhuSacXeNangSchema, renderIssueTableDetails as renderKhuSacXeNangTable } from './ListCheckSheet/KhuSacXeNang';
import { detailSchema as KhoGasBinhLonSchema, renderIssueTableDetails as renderKhoGasBinhLonTable } from './ListCheckSheet/KhoGasBinhLon';
import { detailSchema as BinhCuuHoaSchema, renderIssueTableDetails as renderBinhCuuHoaTable } from './ListCheckSheet/BinhCuuHoa';
import { detailSchema as ChuongCuuHoaSchema, renderIssueTableDetails as renderChuongCuuHoaTable } from './ListCheckSheet/ChuongCuuHoa';

export function CheckSheet() {
    // 1. STATE MANAGEMENT & SETUP
    const [selectedDoctype, setSelectedDoctype] = useState("Check sheet binh kho gaz mini"); 
    const [listData, setListData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedRecord, setSelectedRecord] = useState(null);
    
    const [filters, setFilters] = useState({
        ten_nv: '',
        bo_phan: '',
        date: '',
    });
    const [activeFilterColumn, setActiveFilterColumn] = useState(null); 
    
    // Tông màu
    const COLOR_PRIMARY = 'red-600';
    const COLOR_LIGHT = 'red-100';
    const COLOR_DARK = 'red-800';

    const checksheetsList = [
        { name: "Check sheet binh kho gaz mini", displayName: "Check sheet bình khò gaz mini" },
        { name: "Check sheet kiem tra may bom PCCC", displayName: "Check sheet kiểm tra máy bơm PCCC" }, // THÊM DÒNG NÀY
        { name: "Check sheet kiem tra may bom dong co diezen PCCC", displayName: "Check sheet kiem tra may bom dong co diezen PCCC" },
        { name: "Check sheet kiem tra may phat dien chay dau DO", displayName: "Check sheet máy phát điện chạy dầu DO" },
        { name: "Check sheet kiem tra PCCC tram dien", displayName: "Check sheet kiểm tra PCCC trạm điện" },
        { name: "Check sheet kiem tra thiet bi sinh nhiet cam tay", displayName: "Check sheet thiết bị sinh nhiệt cầm tay" },
        { name: "Check sheet kiem tra dung cu PCCC", displayName: "Check sheet kiểm tra dụng cụ PCCC" },
        { name: "Check sheet phong dieu khien trung tam", displayName: "Check sheet phòng điều khiển trung tâm" },
        { name: "Check sheet danh gia o to xe may", displayName: "Check sheet đánh giá ô tô xe máy" },
        { name: "Check sheet danh gia khu co khi", displayName: "Check sheet đánh giá khu cơ khí" },
        { name: "Check sheet danh gia khu sac xe nang", displayName: "Check sheet đánh giá khu sạc xe nâng" },
        { name: "Tieu chuan danh gia may kho gaz binh lon", displayName: "Tiêu chuẩn đánh giá máy khò gaz bình lớn" },
        { name: "Check sheet kiem tra binh cuu hoa", displayName: "Check sheet kiểm tra bình cứu hỏa" },
        { name: "Checksheet kiem tra chuong cuu hoa", displayName: "Check sheet kiểm tra chuông cứu hỏa" }, // Chú ý: "Checksheet" viết liền theo URL bạn gửi
];
    
    // TẠO MAPPER cho Schema và Renderer (Quan trọng)
    const Schemas = useMemo(() => ({
        "Check sheet binh kho gaz mini": {
            detailSchema: BinhKhoGaMiniSchema,
            renderIssueTableDetails: renderBinhKhoGaMiniIssueTable,
        },
        "Check sheet kiem tra may bom PCCC": { // THÊM DÒNG NÀY
            detailSchema: MayBomSchema,
            renderIssueTableDetails: renderMayBomIssueTable,
        },
                "Check sheet kiem tra may bom dong co diezen PCCC": { // Tên Doctype phải KHỚP CHUẨN XÁC
            detailSchema: MayBomDiezenSchema,
            renderIssueTableDetails: renderMayBomDiezenIssueTable,
        },
        "Check sheet kiem tra may phat dien chay dau DO": { 
        detailSchema: MayPhatDienSchema,
        renderIssueTableDetails: renderMayPhatDienIssueTable,
        "Check sheet kiem tra PCCC tram dien": {
            detailSchema: TramDienSchema,
            renderIssueTableDetails: renderTramDienTable,
        },
        "Check sheet kiem tra thiet bi sinh nhiet cam tay": {
            detailSchema: ThietBiNhietSchema,
            renderIssueTableDetails: renderThietBiNhietTable,
        },
        "Check sheet kiem tra dung cu PCCC": {
            detailSchema: DungCuPCCCSchema,
            renderIssueTableDetails: renderDungCuPCCCTable,
        },
        "Check sheet phong dieu khien trung tam": {
        detailSchema: PhongDieuKhienSchema,
        renderIssueTableDetails: renderPhongDieuKhienTable,
    },
    "Check sheet danh gia o to xe may": {
        detailSchema: OtoXeMaySchema,
        renderIssueTableDetails: renderOtoXeMayTable,
    },
"Check sheet danh gia khu co khi": {
        detailSchema: KhuCoKhiSchema,
        renderIssueTableDetails: renderKhuCoKhiTable,
    },
    "Check sheet danh gia khu sac xe nang": {
        detailSchema: KhuSacXeNangSchema,
        renderIssueTableDetails: renderKhuSacXeNangTable,
    },
    "Tieu chuan danh gia may kho gaz binh lon": {
        detailSchema: KhoGasBinhLonSchema,
        renderIssueTableDetails: renderKhoGasBinhLonTable,
    },
    "Check sheet kiem tra binh cuu hoa": {
        detailSchema: BinhCuuHoaSchema,
        renderIssueTableDetails: renderBinhCuuHoaTable,
    },
    "Checksheet kiem tra chuong cuu hoa": {
        detailSchema: ChuongCuuHoaSchema,
        renderIssueTableDetails: renderChuongCuuHoaTable,
    },


    },
    }), []);


    const handleNhapClick = () => {
        window.open(`${baseUrl}/app/pccc`, "_blank");
    };
    
    // Các hàm xử lý filter/toggle/close giữ nguyên
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const toggleFilter = (columnKey) => {
        setActiveFilterColumn(prev => prev === columnKey ? null : columnKey);
    };

    const handleDoubleClickToClose = () => {
        setSelectedRecord(null);
    };


    // 2. DATA FETCHING (List Data for Block B) - GIỮ NGUYÊN LOGIC
    useEffect(() => {
        // Logic Fetch List Data giữ nguyên (dùng selectedDoctype và filters)
        // ... (phần này giữ nguyên như code cũ của bạn)
        if (!selectedDoctype) { setListData([]); return; }
        const fetchListData = async () => {
            setLoading(true);
            setError(null);
            setSelectedRecord(null); 
            
            const fields = ["name", "ten_nv", "bo_phan", "date", "ok", "ng", "van_de"];
            const encodedDoctype = encodeURIComponent(selectedDoctype); 
            
            const apiFilters = [];
            if (filters.ten_nv) {
                apiFilters.push(`["ten_nv", "like", "%${filters.ten_nv}%"]`);
            }
            if (filters.bo_phan) {
                apiFilters.push(`["bo_phan", "like", "%${filters.bo_phan}%"]`);
            }
            if (filters.date) {
                apiFilters.push(`["date", ">=", "${filters.date}"]`); 
            }
            
            let listUrl = `${baseUrl}/api/resource/${encodedDoctype}?fields=${JSON.stringify(fields)}&order_by=date%20desc&limit=20`;
            
            if (apiFilters.length > 0) {
                const filtersQuery = `&filters=[${apiFilters.join(', ')}]`;
                listUrl += filtersQuery;
            }
            
            try {
                const res = await fetch(listUrl, { headers: { Authorization: token } });
                
                if (!res.ok) {
                    throw new Error(`Lỗi ${res.status}: Không thể tải dữ liệu Check Sheet.`);
                }
                
                const json = await res.json();
                setListData(json.data || []);
            } catch (err) {
                console.error("Fetch CheckSheet List Error:", err);
                setError(`Lỗi tải dữ liệu: ${err.message}. Đảm bảo VPN được kết nối.`);
            } finally {
                setLoading(false);
            }
        };

        fetchListData();
    }, [selectedDoctype, filters]); 

    // Function để lấy chi tiết bản ghi
    const fetchRecordDetails = async (recordName) => {
        // Logic Fetch Detail giữ nguyên
        // ... (phần này giữ nguyên như code cũ của bạn)
        setLoading(true);
        setError(null);
        
        const encodedDoctype = encodeURIComponent(selectedDoctype); 
        const recordUrl = `${baseUrl}/api/resource/${encodedDoctype}/${encodeURIComponent(recordName)}`;
        
        try {
            const res = await fetch(recordUrl, { headers: { Authorization: token } });
            
            if (!res.ok) {
                throw new Error(`Lỗi ${res.status}: Không thể tải chi tiết bản ghi.`);
            }
            
            const json = await res.json();
            setSelectedRecord(json.data || null);

        } catch (err) {
            console.error("Fetch CheckSheet Detail Error:", err);
            setError(`Lỗi tải chi tiết: ${err.message}. Đảm bảo VPN được kết nối.`);
            setSelectedRecord(null);
        } finally {
            setLoading(false);
        }
    };
    
    // COMPONENT HIỂN THỊ CHI TIẾT BẢN GHI (DetailView)
    const DetailView = () => {
        if (!selectedRecord) return null;
        
        // --- CẬP NHẬT: Lấy Schema và Renderer tương ứng ---
        const sheetConfig = Schemas[selectedDoctype];
        if (!sheetConfig) {
            return <p className="text-red-500">Không tìm thấy cấu hình chi tiết cho loại Check Sheet này.</p>;
        }

        const detailSchema = sheetConfig.detailSchema;
        const renderIssueTableDetails = sheetConfig.renderIssueTableDetails;
        // ----------------------------------------------------

        let currentColumnFields = [];
        let isBuildingColumn2 = false; 
        const columns = [];
        
        const generalFields = detailSchema.filter(f => f.span > 0);

        const renderGeneralInfo = () => (
            // Logic giữ nguyên
            <div key="general-info-row" className="flex flex-col items-start gap-y-1 p-3 mb-4 border border-red-300 rounded-lg bg-red-50">
                <span className="text-sm font-semibold text-red-800">Bộ phận kiểm tra: Phòng cải tiến</span> 
                <div className="flex flex-wrap items-center justify-start gap-x-6 gap-y-2">
                    <div className="flex items-center space-x-1">
                        <span className="text-sm font-semibold text-gray-700 whitespace-nowrap">Người kiểm tra:</span>
                        <span className="text-sm font-bold text-gray-900">{selectedRecord.ten_nv || 'N/A'}</span>
                    </div>
                    {generalFields.filter(f => f.fieldname !== 'ten_nv').map(field => {
                        const value = selectedRecord[field.fieldname];
                        const displayValue = field.fieldname === 'date' ? (value ? new Date(value).toLocaleDateString('vi-VN') : 'N/A') : (value || 'N/A');
                        
                        return (
                            <div key={field.fieldname} className="flex items-center space-x-1">
                                <span className="text-sm font-semibold text-gray-700 whitespace-nowrap">{field.label}:</span>
                                <span className={`text-sm font-bold ${field.fieldname === 'van_de' ? 'text-red-700' : 'text-gray-900'}`}>{displayValue}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        );

        detailSchema.forEach((field, index) => {
            if (field.span > 0 || field.skipRender) return; 

            if (field.fieldtype === 'Column Break') {
                if (currentColumnFields.length > 0) {
                    columns.push(<div key={`col-0`} className="p-1 w-1/2">{currentColumnFields}</div>);
                }
                currentColumnFields = [];
                isBuildingColumn2 = true;
                return;
            }
            
            if (field.fieldtype === 'Section Break') {
                if (currentColumnFields.length > 0) {
                    columns.push(<div key={`col-content-${index}`} className={`p-1 ${isBuildingColumn2 ? 'w-1/2' : 'w-full'}`}>{currentColumnFields}</div>);
                }
                
                if (field.label) {
                    columns.push(<div key={`section-label-${index}`} className="w-full mt-4 border-t border-red-300 pt-2">
                        <h4 className={`text-base font-bold text-${COLOR_PRIMARY}`}>{field.label}</h4>
                    </div>);
                } else {
                    columns.push(<div key={`section-${index}`} className="w-full h-4"></div>); 
                }
                
                currentColumnFields = [];
                isBuildingColumn2 = false; 
                return;
            }

            if (field.fieldtype === 'Heading' || field.fieldtype === 'Check' || field.fieldtype === 'Table') {
                const value = selectedRecord[field.fieldname];

                if (field.fieldtype === 'Table') {
                    if (value && value.length > 0) {
                        columns.push(
                            <div key={field.fieldname} className="w-full mt-4 p-1">
                                <p className={`text-sm font-semibold mb-2 text-${COLOR_PRIMARY} border-b pb-1`}>Danh sách vấn đề ({value.length} mục)</p>
                                {value.map((item, tableIndex) => (
                                    <div key={tableIndex} className="mb-4">
                                        <p className="font-medium text-sm text-gray-800 bg-red-50 p-2 rounded-t">
                                            {tableIndex + 1}. Chi tiết kiểm tra: <span className="text-red-700">{item.item || item[Object.keys(item)[0]] || 'N/A'}</span>
                                        </p>
                                        {/* SỬ DỤNG RENDERER ĐƯỢC LOAD TỪ SCHEMAS */}
                                        {renderIssueTableDetails(item)} 
                                    </div>
                                ))}
                            </div>
                        );
                    }
                    return; 
                }

                currentColumnFields.push(
                    <div key={field.fieldname} className="mb-2">
                        {field.fieldtype === 'Heading' && (
                            <p className={`text-sm font-semibold mt-3 mb-1 text-${COLOR_PRIMARY}`}>{field.label}</p>
                        )}
                        {field.fieldtype === 'Check' && (
                            <div className="flex items-center space-x-2 bg-white p-2 rounded border border-gray-200 shadow-sm">
                                <span className={`text-lg ${selectedRecord[field.fieldname] ? 'text-green-600' : 'text-red-600'}`}>
                                    {selectedRecord[field.fieldname] ? '✓' : '✗'}
                                </span>
                                <p className="text-sm text-gray-800">{field.label}</p>
                            </div>
                        )}
                    </div>
                );
            }
        });

        if (currentColumnFields.length > 0) {
            columns.push(<div key={`col-final`} className={`p-1 ${isBuildingColumn2 ? 'w-1/2' : 'w-full'}`}>{currentColumnFields}</div>);
        }

        return (
            <div className={`p-4 border border-${COLOR_PRIMARY} rounded-lg bg-${COLOR_LIGHT}/50`} onDoubleClick={handleDoubleClickToClose}>
                <div className="flex justify-between items-center mb-4">
                    <h4 className="text-xl font-bold text-red-700">Chi Tiết Bản Ghi: {selectedRecord.name}</h4>
                    <button 
                        onClick={() => setSelectedRecord(null)} 
                        className={`p-1 bg-${COLOR_PRIMARY} hover:bg-red-700 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm shadow-md`}
                    >
                        &times; 
                    </button>
                </div>
                
                {renderGeneralInfo()}
                
                <div className="flex flex-wrap mt-4 border-t border-red-300 pt-2">
                    {columns}
                </div>
                
                <p className='text-xs text-center text-gray-600 mt-4 italic'>Nháy đúp vào khoảng trống bất kỳ để quay lại danh sách.</p>
            </div>
        );
    };


    // 3. MAIN RENDER LOGIC
    return (
        <div className="flex flex-col mt-0 px-2">
            <div className="flex w-full" style={{ height: '600px' }}>
                
                {/* BLOCK A: Danh sách Check Sheet - Giữ nguyên */}
                <div 
                    className={`p-0 bg-white border border-${COLOR_PRIMARY} overflow-y-auto flex flex-col`} 
                    style={{ width: '300px', minWidth: '300px' }} 
                >
                    <div className={`flex justify-between items-center p-2 border-b border-${COLOR_PRIMARY} bg-${COLOR_LIGHT} sticky top-0 z-10 shadow-sm`}>
                        <h3 className={`font-semibold text-lg text-${COLOR_DARK}`}>Danh sách</h3>
                        <button
                            onClick={handleNhapClick}
                            className={`px-3 py-1 text-sm font-bold text-white bg-${COLOR_PRIMARY} rounded-full shadow-md hover:bg-red-700 transition duration-150`}
                        >
                            Nhập
                        </button>
                    </div>
                    {/* Nội dung Block A: Danh sách các Check Sheet */}
                    <div className="flex-grow">
                        {checksheetsList.map((cs) => (
                            <button
                                key={cs.name}
                                onClick={() => {
                                    setSelectedDoctype(cs.name);
                                    setSelectedRecord(null);
                                }}
                                className={`w-full text-left p-3 text-sm border-b transition duration-100 ${
                                    selectedDoctype === cs.name ? `bg-red-300 font-bold text-${COLOR_DARK} shadow-inner` : 'text-gray-700 hover:bg-red-50'
                                }`}
                            >
                                {cs.displayName}
                            </button>
                        ))}
                    </div>
                </div>

                {/* BLOCK B: Chi tiết Danh sách Record và View Detail - Giữ nguyên */}
                <div 
                    className="flex-1 p-2 bg-white border border-gray-300 shadow-lg overflow-y-auto"
                >
                    {selectedRecord ? (
                        <DetailView /> 
                    ) : (
                        <>
                            {loading && <p className="text-center text-gray-500 mt-8">Đang tải dữ liệu...</p>}
                            {error && <p className="text-center text-red-500 font-medium mt-8">{error}</p>}
                            
                            {!loading && !error && listData.length > 0 && (
                                <div className="bg-white p-0">
                                    <table className="min-w-full text-sm border-collapse table-fixed">
                                        <thead className="sticky top-0 bg-red-100 shadow">
                                            <tr>
                                                <th className="py-2 px-1 border-b text-center text-red-900" style={{ width: '5%' }}>STT</th>
                                                <th className="py-2 px-2 border-b text-left text-red-900 relative" style={{ width: '25%' }}>
                                                    <button onClick={() => toggleFilter('ten_nv')} className="flex items-center group/filter">
                                                        Người kiểm tra
                                                        <svg className={`w-3 h-3 ml-1 transition-colors ${activeFilterColumn === 'ten_nv' ? 'text-red-700' : 'text-gray-500 group-hover/filter:text-red-700'}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                            <path d="M5.5 8.5h9L10 3.5 5.5 8.5zM14.5 11.5h-9l4.5 5 4.5-5z" />
                                                        </svg>
                                                    </button>
                                                </th>
                                                <th className="py-2 px-2 border-b text-left text-red-900 relative" style={{ width: '20%' }}>
                                                    <button onClick={() => toggleFilter('bo_phan')} className="flex items-center group/filter">
                                                        Bộ phận
                                                        <svg className={`w-3 h-3 ml-1 transition-colors ${activeFilterColumn === 'bo_phan' ? 'text-red-700' : 'text-gray-500 group-hover/filter:text-red-700'}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                            <path d="M5.5 8.5h9L10 3.5 5.5 8.5zM14.5 11.5h-9l4.5 5 4.5-5z" />
                                                        </svg>
                                                    </button>
                                                </th>
                                                <th className="py-2 px-2 border-b text-center text-red-900 relative" style={{ width: '15%' }}>
                                                    <button onClick={() => toggleFilter('date')} className="flex items-center justify-center group/filter">
                                                        Ngày
                                                        <svg className={`w-3 h-3 ml-1 transition-colors ${activeFilterColumn === 'date' ? 'text-red-700' : 'text-gray-500 group-hover/filter:text-red-700'}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                            <path d="M5.5 8.5h9L10 3.5 5.5 8.5zM14.5 11.5h-9l4.5 5 4.5-5z" />
                                                        </svg>
                                                    </button>
                                                </th>
                                                <th className="py-2 px-1 border-b text-center text-red-900" style={{ width: '8%' }}>OK</th>
                                                <th className="py-2 px-1 border-b text-center text-red-900" style={{ width: '8%' }}>NG</th>
                                                <th className="py-2 px-1 border-b text-center text-red-900" style={{ width: '8%' }}>Số VĐ</th> 
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {/* Hàng LỌC */}
                                            {activeFilterColumn && (
                                                <tr className="bg-red-50 border-b border-red-200">
                                                    <td className="py-1 px-1" colSpan="1"></td> 
                                                    <td className="py-1 px-1 relative" colSpan="1">
                                                        {activeFilterColumn === 'ten_nv' && (
                                                            <input 
                                                                type="text" 
                                                                value={filters.ten_nv}
                                                                onChange={(e) => handleFilterChange('ten_nv', e.target.value)}
                                                                placeholder="Lọc tên..."
                                                                className="p-1 text-xs border border-red-300 rounded focus:ring-red-500 focus:border-red-500"
                                                                style={{ width: '100%' }}
                                                            />
                                                        )}
                                                    </td>
                                                    <td className="py-1 px-1 relative" colSpan="1">
                                                        {activeFilterColumn === 'bo_phan' && (
                                                            <input 
                                                                type="text" 
                                                                value={filters.bo_phan}
                                                                onChange={(e) => handleFilterChange('bo_phan', e.target.value)}
                                                                placeholder="Lọc bộ phận..."
                                                                className="p-1 text-xs border border-red-300 rounded focus:ring-red-500 focus:border-red-500"
                                                                style={{ width: '100%' }}
                                                            />
                                                        )}
                                                    </td>
                                                    <td className="py-1 px-1 relative" colSpan="1">
                                                        {activeFilterColumn === 'date' && (
                                                            <input 
                                                                type="date" 
                                                                value={filters.date}
                                                                onChange={(e) => handleFilterChange('date', e.target.value)}
                                                                placeholder="Lọc từ ngày..."
                                                                className="p-1 text-xs border border-red-300 rounded focus:ring-red-500 focus:border-red-500"
                                                                style={{ width: '100%' }}
                                                            />
                                                        )}
                                                    </td>
                                                    <td colSpan="3" className="py-1 px-1 text-right">
                                                        {activeFilterColumn && (filters.ten_nv || filters.bo_phan || filters.date) && (
                                                            <button 
                                                                onClick={() => setFilters({ ten_nv: '', bo_phan: '', date: '' })} 
                                                                className="text-xs text-red-600 hover:underline"
                                                            >
                                                                Xóa tất cả lọc
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            )}
                                            {listData.map((record, index) => (
                                                <tr 
                                                    key={record.name} 
                                                    className="border-b hover:bg-red-100 cursor-pointer"
                                                    onClick={() => fetchRecordDetails(record.name)}
                                                >
                                                    <td className="py-2 px-1 text-center">{index + 1}</td>
                                                    <td className="py-2 px-2 text-left text-xs truncate">{record.ten_nv || 'N/A'}</td> 
                                                    <td className="py-2 px-2 text-left text-xs truncate">{record.bo_phan || 'N/A'}</td>
                                                    <td className="py-2 px-2 text-xs text-center">{record.date ? new Date(record.date).toLocaleDateString('vi-VN') : 'N/A'}</td>
                                                    <td className="py-2 px-1 text-center font-medium text-green-600">{record.ok || 0}</td>
                                                    <td className="py-2 px-1 text-center font-medium text-red-600">{record.ng || 0}</td>
                                                    <td className="py-2 px-1 text-center font-medium text-orange-600">{record.van_de || 0}</td> 
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                            
                            {!loading && !error && listData.length === 0 && (
                                <p className="text-center text-gray-500 mt-8">Chưa có bản ghi nào cho Check Sheet này.</p>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}