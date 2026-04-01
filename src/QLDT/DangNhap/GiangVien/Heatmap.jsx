import React, { useState } from "react";

// --- 1. IMPORT COMPONENT CŨ (SẢN XUẤT) ---
import SanxuatSx from './ListHeatmp/SanXuat-sx';
import SanXuatEero from "./ListHeatmp/SanXuat-eero";
import SanXuatInHot from "./ListHeatmp/SanXuat-inhot"; 
import SanXuatInsert from "./ListHeatmp/SanXuat-insert"; 

// --- 2. IMPORT COMPONENT CŨ (BẢO DƯỠNG) ---
import BaoDuongLop1 from "./ListHeatmp/BaoDuong-chuanbi";
import BaoDuongLop2 from "./ListHeatmp/BaoDuong-baotri";
import BaoDuongLop3 from "./ListHeatmp/BaoDuong-xuly";
import BaoDuongLop4 from "./ListHeatmp/BaoDuong-sua";

// --- 3. IMPORT MỚI CHO NGUYÊN VẬT LIỆU (NEW) ---
// (Lưu ý: Bạn nhớ tạo file đúng tên trong folder ListHeatmp)
import NvlDoNhua from "./ListHeatmp/Nvl_donhua";
import NvlThayGate from "./ListHeatmp/Nvl_thaygate";
import NvlVsMay from "./ListHeatmp/Nvl_vsmay";

export default function Heatmap() {

    // Dữ liệu danh mục
    const DUMMY_DOCTYPES = [
        // === MỤC 1: SẢN XUẤT ===
        { 
            id: 1, 
            name: "Sản Xuất", 
            key: "line_1", 
            children: [
                { id: 1.1, name: "Đúc", key: "child_a_san_xuat", isApi: true },
                { id: 1.2, name: "EERO", key: "child_b_eero", isApi: true },
                { id: 1.3, name: "In-hot", key: "child_c_inhot", isApi: true },
                { id: 1.4, name: "Insert", key: "child_d_insert", isApi: true },
            ]
        },
        // === MỤC 2: BẢO DƯỠNG ===
        { 
            id: 2, 
            name: "Bảo dưỡng", 
            key: "line_2", 
            children: [
                { id: 2.1, name: "Chuẩn bị khuôn sản xuất", key: "child_bd_1", isApi: true },
                { id: 2.2, name: "Bảo trì khuôn", key: "child_bd_2", isApi: true },
                { id: 2.3, name: "Xử lý khuôn phát sinh NG", key: "child_bd_3", isApi: true },
                { id: 2.4, name: "Sửa khuôn", key: "child_bd_4", isApi: true },
            ]
        },
        // === MỤC 3: NGUYÊN VẬT LIỆU (NEW) ===
        { 
            id: 3, 
            name: "Nguyên Vật Liệu", 
            key: "line_3", 
            children: [
                { id: 3.1, name: "Đổ nhựa", key: "child_nvl_donhua", isApi: true },
                { id: 3.2, name: "Thay GATE", key: "child_nvl_thaygate", isApi: true },
                { id: 3.3, name: "Vệ sinh máy", key: "child_nvl_vsmay", isApi: true },
            ]
        },
    ];
    
    const AVAILABLE_YEARS = ['Tất cả', 2024, 2025, 2026];

    const [doctypes] = useState(DUMMY_DOCTYPES);
    const [selectedDoctype, setSelectedDoctype] = useState(DUMMY_DOCTYPES[0].children[0]); 
    const [expandedKeys, setExpandedKeys] = useState({ [DUMMY_DOCTYPES[0].key]: true }); 
    const [selectedYear, setSelectedYear] = useState(AVAILABLE_YEARS[0]); 

    const handleNhapClick = () => {
        console.log("Mở trang nhập liệu.");
        window.open("https://apps.htmp.vn:444/app/qldt", "_blank");
    };

    const handleItemClick = (item) => {
            setSelectedDoctype(item);
            if (item.children) {
                setExpandedKeys(prev => ({
                    ...prev,
                    [item.key]: !prev[item.key]
                }));
            }
    };

    const renderDoctypeItem = (item, isChild = false) => {
        const isSelected = selectedDoctype && selectedDoctype.key === item.key;
        const isExpanded = item.children && expandedKeys[item.key];
        const hasChildren = item.children && item.children.length > 0;
        
        return (
            <React.Fragment key={item.key}>
                <div
                    onClick={() => handleItemClick(item)}
                    className={`p-3 cursor-pointer transition duration-150 flex items-center justify-between ${
                        isChild ? 'pl-8 text-sm' : 'font-semibold'
                    } ${
                        isSelected
                            ? 'bg-blue-300 text-blue-900 font-bold border-l-4 border-blue-600' 
                            : 'hover:bg-blue-200 text-blue-800'
                    }`}
                >
                    <span className="truncate">{item.name}</span>
                    {hasChildren && (
                        <span className="text-blue-600 transform transition duration-200">
                            {isExpanded ? '▼' : '►'}
                        </span>
                    )}
                </div>
                
                {hasChildren && isExpanded && (
                    <div className="bg-blue-50">
                        {item.children.map(child => renderDoctypeItem(child, true))}
                    </div>
                )}
            </React.Fragment>
        );
    };

    // --- 4. CẬP NHẬT RENDER DATA ---
    const renderDataComponent = () => {
        if (!selectedDoctype) return <p className="text-center text-gray-500 mt-8">Vui lòng chọn một mục dữ liệu.</p>;
        
        // -- KHỐI SẢN XUẤT --
        if (selectedDoctype.key === "child_a_san_xuat") return <SanxuatSx selectedYear={selectedYear} />;
        if (selectedDoctype.key === "child_b_eero") return <SanXuatEero selectedYear={selectedYear} />;
        if (selectedDoctype.key === "child_c_inhot") return <SanXuatInHot selectedYear={selectedYear} />;
        if (selectedDoctype.key === "child_d_insert") return <SanXuatInsert selectedYear={selectedYear} />;

        // -- KHỐI BẢO DƯỠNG --
        if (selectedDoctype.key === "child_bd_1") return <BaoDuongLop1 selectedYear={selectedYear} />;
        if (selectedDoctype.key === "child_bd_2") return <BaoDuongLop2 selectedYear={selectedYear} />;
        if (selectedDoctype.key === "child_bd_3") return <BaoDuongLop3 selectedYear={selectedYear} />;
        if (selectedDoctype.key === "child_bd_4") return <BaoDuongLop4 selectedYear={selectedYear} />;

        // -- KHỐI NGUYÊN VẬT LIỆU (NEW) --
        if (selectedDoctype.key === "child_nvl_donhua") return <NvlDoNhua selectedYear={selectedYear} />;
        if (selectedDoctype.key === "child_nvl_thaygate") return <NvlThayGate selectedYear={selectedYear} />;
        if (selectedDoctype.key === "child_nvl_vsmay") return <NvlVsMay selectedYear={selectedYear} />;

        return (
            <div className="text-center text-gray-500 mt-8 p-4 bg-gray-50 rounded-lg">
                    <p>Vui lòng ấn chọn</p>
                    
            </div>
        );
    };

    return (
        <div className="flex w-full h-[600px] overflow-hidden font-sans">
            
            {/* Khối A (Trái) - Danh sách Doctypes */}
            <div 
                className="bg-blue-100 border-r border-blue-300 flex-none flex flex-col" 
                style={{ width: "250px", height: "100%" }} 
            >
                {/* Header Khối A */}
                <div className="flex justify-between items-center p-2 border-b border-blue-300 bg-blue-200 flex-none">
                    <h2 className="text-md font-bold text-blue-800">
                        Danh sách
                    </h2>
                    <button
                        onClick={handleNhapClick}
                        className="bg-green-600 hover:bg-green-700 text-white text-xs font-semibold py-1 px-2 rounded-lg shadow-md transition duration-150 hover:shadow-lg"
                    >
                        Nhập
                    </button>
                </div>

                {/* Nội dung Danh sách Doctype */}
                <div className="flex-grow overflow-y-auto">
                    {doctypes.map(dt => renderDoctypeItem(dt))}
                </div>
            </div>

            {/* Khối B (Phải) - Hiển thị Bảng Cha */}
            <div 
                className="bg-white flex-grow p-4 overflow-auto" 
                style={{ height: "100%" }} 
            >
                <div className="flex justify-between items-center mb-4">
                      {/* Chỗ này để tiêu đề hoặc filter nếu cần */}
                </div>

                {renderDataComponent()}

            </div>
            
        </div>
    );
}