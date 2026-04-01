import React from 'react';
// Giả định: file commonUtils.js nằm cùng cấp thư mục
import { PlaceholderImage, getFileUrl } from './commonUtils'; 

export const detailSchema = [
    // --- 1. THÔNG TIN CHUNG (Header) ---
    { fieldname: 'bp_kt', label: 'Bộ phận kiểm tra : Phòng cải tiến', fieldtype: 'Heading', skipRender: true },
    
    // Các trường thông tin chung (span: 1 để hiển thị ở khối trên cùng)
    { fieldname: 'ma_nv', label: 'Mã nhân viên đánh giá', fieldtype: 'Link', span: 1 },
    { fieldname: 'ten_nv', label: 'Người đánh giá', fieldtype: 'Data', span: 1 },
    { fieldname: 'ma_nv2', label: 'Mã PIC bộ phận', fieldtype: 'Link', span: 1 },
    { fieldname: 'ok', label: 'Số lượng OK', fieldtype: 'Int', span: 1 },
    { fieldname: 'bp', label: 'Bộ phận được kiểm tra', fieldtype: 'Link', span: 1 },
    { fieldname: 'ng', label: 'Số lượng NG', fieldtype: 'Int', span: 1 },
    { fieldname: 'date', label: 'Ngày', fieldtype: 'Date', span: 1 },
    { fieldname: 'van_de', label: 'Số vấn đề', fieldtype: 'Int', span: 1 },

    // --- 2. NỘI DUNG KIỂM TRA (Checklist) ---
    { fieldname: 'section_break_ehdy', fieldtype: 'Section Break', label: 'Nội dung kiểm tra' },

    // Cột trái
    { fieldname: '1a', label: 'Máy đặt nơi thông thoáng, cách xa vật dễ cháy ≥1.5m', fieldtype: 'Heading' },
    { fieldname: '1b', label: 'Không gần gỗ, hóa chất, thùng carton', fieldtype: 'Check' },

    { fieldname: '2a', label: 'Có biển cảnh báo “CẤM LỬA – NGUY HIỂM ĐIỆN, CHÁY NỔ”', fieldtype: 'Heading' },
    { fieldname: '2b', label: 'Biển đặt dễ thấy, rõ ràng', fieldtype: 'Check' },

    { fieldname: '3a', label: 'Không tồn đọng dầu, mỡ, giẻ lau', fieldtype: 'Heading' },
    { fieldname: '3b', label: 'Nền sạch khô, không vũng dầu', fieldtype: 'Check' },

    { fieldname: '4a', label: 'Bình nhiên liệu không rò rỉ', fieldtype: 'Heading' },
    { fieldname: '4b', label: 'Nắp kín, không mùi dầu', fieldtype: 'Check' },

    { fieldname: '5a', label: 'Ống dẫn nhiên liệu không nứt, khớp nối chắc chắn', fieldtype: 'Heading' },
    { fieldname: '5b', label: 'Không hở, không lỏng', fieldtype: 'Check' },

    { fieldname: '6a', label: 'Dây điện an toàn, không nối tạm', fieldtype: 'Heading' },
    { fieldname: '6b', label: 'Không dùng băng keo, không tróc vỏ', fieldtype: 'Check' },

    { fieldname: '7a', label: 'Có tiếp địa đúng kỹ thuật', fieldtype: 'Heading' },
    { fieldname: '7b', label: 'Dây đồng tiếp địa cố định chắc', fieldtype: 'Check' },

    { fieldname: '8a', label: 'Ống xả cách nhiệt, không xì vào khu vực làm việc', fieldtype: 'Heading' },
    { fieldname: '8b', label: 'Không khí thải lọt vào trong', fieldtype: 'Check' },

    // Ngắt cột sang phải
    { fieldname: 'column_break_dkwa', fieldtype: 'Column Break' },

    { fieldname: '9a', label: 'Có bình chữa cháy CO₂ hoặc bột gần máy', fieldtype: 'Heading' },
    { fieldname: '9b', label: 'Trong bán kính 5m, dễ thao tác', fieldtype: 'Check' },

    { fieldname: '10a', label: 'Bình chữa cháy còn hạn kiểm định', fieldtype: 'Heading' },
    { fieldname: '10b', label: 'Tem còn hạn, kim chỉ vùng xanh', fieldtype: 'Check' },

    { fieldname: '11a', label: 'Không vận hành trong khu vực kín, thiếu gió', fieldtype: 'Heading' },
    { fieldname: '11b', label: 'Có quạt hút hoặc thông gió tự nhiên', fieldtype: 'Check' },

    { fieldname: '12a', label: 'Chỉ người được phân quyền vận hành', fieldtype: 'Heading' },
    { fieldname: '12b', label: 'Có danh sách hoặc thẻ phân công', fieldtype: 'Check' },

    { fieldname: '13a', label: 'Ngoại quan', fieldtype: 'Heading' },
    { fieldname: '13b', label: 'Không méo, vỡ bất thường, dây điện không rách hở', fieldtype: 'Check' },

    { fieldname: '14a', label: 'Có dán PIC SĐT', fieldtype: 'Heading' },
    { fieldname: '14b', label: 'Update mới đọc rõ', fieldtype: 'Check' },

    { fieldname: '15a', label: 'Có check sheet theo dõi hàng ngày', fieldtype: 'Heading' },
    { fieldname: '15b', label: 'Ghi chép đầy đủ , Có chữ ký người kiểm tra và người quản lý', fieldtype: 'Check' },

    // --- 3. BẢNG VẤN ĐỀ ---
    { fieldname: 'section_break_rpxk', fieldtype: 'Section Break' },
    { fieldname: 'ds_vd', label: 'Bảng vấn đề', fieldtype: 'Table' },
];

// COMPONENT HIỂN THỊ CHI TIẾT BẢNG CON (ds_vd) - GIỮ NGUYÊN STYLE CŨ
export const renderIssueTableDetails = (data) => {
    // Schema bảng con (Table Check sheet binh kho gaz mini - hoặc tên tương ứng trong DO)
    const issueDetailSchema = [
        { fieldname: 'hiện_trạng_vấn_đề', label: 'Hiện trạng vấn đề', fieldtype: 'Small Text', col: 1, row: 1 },
        { fieldname: 'pl', label: 'Phân loại vấn đề', fieldtype: 'Select', col: 1, row: 2 },
        { fieldname: 'anh_1', label: 'Ảnh hiện trạng', fieldtype: 'Attach', col: 2, row: 1, rowSpan: 2 },
        { fieldname: 'biện_pháp_khắc_phục', label: 'Biện pháp khắc phục', fieldtype: 'Small Text', col: 3, row: 1 },
        { fieldname: 'trach_nhiem', label: 'Trách nhiệm PIC', fieldtype: 'Link', col: 3, row: 2 },
        { fieldname: 'han_dinh', label: 'Hạn định', fieldtype: 'Data', col: 4, row: 1 },
        { fieldname: 'tien_do', label: 'Tiến độ', fieldtype: 'Select', col: 4, row: 2 },
        { fieldname: 'anh_2', label: 'Ảnh sau khắc phục', fieldtype: 'Attach Image', col: 5, row: 1, rowSpan: 2 },
    ];

    const columnsData = Array(5).fill(0).map(() => []);

    issueDetailSchema.forEach(field => {
        if (field.col) {
            columnsData[field.col - 1].push(field);
        }
    });

    const renderFieldContent = (field, value) => {
        const isImage = field.fieldtype === 'Attach' || field.fieldtype === 'Attach Image';
        
        if (isImage && value) {
            return (
                <PlaceholderImage 
                    src={getFileUrl(value)} 
                    alt={field.label} 
                    className="max-h-36 w-auto rounded border border-gray-200 shadow-sm mx-auto"
                />
            );
        }
        if (!value) return <span className="text-gray-500 italic">N/A</span>;
        
        return <span className="whitespace-pre-wrap font-medium">{value}</span>;
    };

    return (
        <div className="border border-red-300 rounded-lg p-3 mt-3 bg-white shadow-md">
            
            {/* 5 Cột chính, dùng grid-cols-5 */}
            <div className="grid grid-cols-5 gap-1 border border-gray-300">
                {/* Header Cột */}
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Vấn đề / Phân loại</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Ảnh Hiện Trạng</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Khắc Phục / PIC</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Hạn định / Tiến độ</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100">Ảnh Sau Khắc Phục</div>

                {/* Nội dung 5 Cột, 2 Hàng */}
                {columnsData.map((col, colIndex) => (
                    <div key={`col-data-${colIndex}`} className="col-span-1 border-r last:border-r-0 flex flex-col justify-stretch">
                        
                        {/* HÀNG 1 */}
                        <div className="p-2 border-b border-gray-200 min-h-[50%] flex flex-col justify-center">
                            {col.filter(f => f.row === 1).map(field => (
                                <div key={field.fieldname} className={`text-center ${field.rowSpan === 2 ? 'row-span-2' : ''}`}>
                                    <p className="text-xs font-medium text-gray-600 mb-1">{field.label}</p>
                                    {renderFieldContent(field, data[field.fieldname])}
                                </div>
                            ))}
                        </div>

                        {/* HÀNG 2 (Chỉ render nếu không có rowSpan: 2) */}
                        {col.find(f => f.rowSpan === 2) ? null : (
                            <div className="p-2 min-h-[50%] flex flex-col justify-center">
                                {col.filter(f => f.row === 2).map(field => (
                                    <div key={field.fieldname} className="text-center">
                                        <p className="text-xs font-medium text-gray-600 mb-1">{field.label}</p>
                                        {renderFieldContent(field, data[field.fieldname])}
                                    </div>
                                ))}
                            </div>
                        )}

                    </div>
                ))}
            </div>
        </div>
    );
};