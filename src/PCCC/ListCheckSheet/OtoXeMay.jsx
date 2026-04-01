import React from 'react';
import { PlaceholderImage, getFileUrl } from './commonUtils'; 

export const detailSchema = [
    // --- THÔNG TIN CHUNG ---
    { fieldname: 'bp_kt', label: 'Bộ phận kiểm tra : Phòng cải tiến', fieldtype: 'Heading', skipRender: true },
    
    { fieldname: 'ma_nv', label: 'Mã nhân viên kiểm tra', fieldtype: 'Link', span: 1 },
    { fieldname: 'ten_nv', label: 'Người kiểm tra', fieldtype: 'Data', span: 1 },
    { fieldname: 'ma_nv1', label: 'Mã nhân viên PIC', fieldtype: 'Link', span: 1 }, // Fieldname là 'ma_nv1'
    { fieldname: 'ok', label: 'Số lượng OK', fieldtype: 'Int', span: 1 },
    { fieldname: 'bo_phan', label: 'Bộ phận được kiểm tra', fieldtype: 'Link', span: 1 },
    { fieldname: 'ng', label: 'Số lượng NG', fieldtype: 'Int', span: 1 },
    { fieldname: 'date', label: 'Ngày', fieldtype: 'Date', span: 1 },
    { fieldname: 'van_de', label: 'Số vấn đề', fieldtype: 'Int', span: 1 },

    // --- CHECKLIST ---
    { fieldname: 'section_break_ehdy', fieldtype: 'Section Break', label: 'Nội dung kiểm tra' },

    // Cột Trái
    { fieldname: '1a', label: 'Xe không rò rỉ xăng, dầu hoặc chất dễ cháy', fieldtype: 'Heading' },
    { fieldname: '1b', label: 'Không thấy dầu loang, không có mùi xăng/dầu', fieldtype: 'Check' },

    { fieldname: '2a', label: 'Bình ắc quy chắc chắn, không rò điện, đầu cực sạch', fieldtype: 'Heading' },
    { fieldname: '2b', label: 'Ắc quy cố định tốt, không bị rò axit', fieldtype: 'Check' },

    { fieldname: '3a', label: 'Không có dây điện bị hở, chảy nhựa hoặc nối tạm', fieldtype: 'Heading' },
    { fieldname: '3b', label: 'Dây bọc kỹ, không nối quấn băng keo tạm', fieldtype: 'Check' },

    { fieldname: '4a', label: 'Ống dẫn nhiên liệu không nứt, vỡ hoặc lỏng khớp nối', fieldtype: 'Heading' },
    { fieldname: '4b', label: 'Không chảy xăng/dầu ra ngoài', fieldtype: 'Check' },

    { fieldname: '5a', label: 'Khu vực khoang máy không có rác, giấy, vải dễ cháy', fieldtype: 'Heading' },
    { fieldname: '5b', label: 'Khoang sạch, không để khăn/giấy lau máy', fieldtype: 'Check' },

    { fieldname: '6a', label: 'Không tự ý lắp thiết bị sinh nhiệt (bếp điện, biến áp...)', fieldtype: 'Heading' },
    { fieldname: '6b', label: 'Không gắn thêm thiết bị tiêu thụ điện/dễ sinh nhiệt', fieldtype: 'Check' },

    { fieldname: '7a', label: 'Bình chữa cháy tại bãi để xe nếu có còn hạn sử dụng', fieldtype: 'Heading' },
    { fieldname: '7b', label: 'Bình còn tem, kim đồng hồ ở vùng xanh', fieldtype: 'Check' },

    { fieldname: '8a', label: 'Không đậu xe gần khu vực có nguồn lửa, hàn cắt, hóa chất, chất dễ cháy', fieldtype: 'Heading' },
    { fieldname: '8b', label: 'Cách 5-8m nguồn nhiệt và chất cháy', fieldtype: 'Check' },

    // Cột Phải
    { fieldname: 'column_break_dkwa', fieldtype: 'Column Break' },

    { fieldname: '9a', label: 'Không để xe nổ khi xuống khỏi xe', fieldtype: 'Heading' },
    { fieldname: '9b', label: 'Tắt máy rút chìa khóa khi rời xe', fieldtype: 'Check' },

    { fieldname: '10a', label: 'Không tự ý đấu nối điện ngoài thiết kế xe', fieldtype: 'Heading' },
    { fieldname: '10b', label: 'Chỉ sửa chữa theo hướng dẫn kỹ thuật', fieldtype: 'Check' },

    { fieldname: '11a', label: 'Khu vực đỗ xe có biển cấm lửa, nội quy an toàn PCCC', fieldtype: 'Heading' },
    { fieldname: '11b', label: 'Có bảng hướng dẫn PCCC treo rõ ràng', fieldtype: 'Check' },

    { fieldname: '12a', label: 'Có kiểm tra định kỳ và nhật ký theo dõi an toàn', fieldtype: 'Heading' },
    { fieldname: '12b', label: 'Ghi nhật ký/phiếu kiểm tra theo tuần/tháng', fieldtype: 'Check' },

    // --- BẢNG VẤN ĐỀ ---
    { fieldname: 'section_break_rpxk', fieldtype: 'Section Break' },
    { fieldname: 'ds_vd', label: 'Danh sách vấn đề', fieldtype: 'Table' },
];

export const renderIssueTableDetails = (data) => {
    // Copy Logic Table giống hệt các file trước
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
    issueDetailSchema.forEach(field => { if (field.col) columnsData[field.col - 1].push(field); });

    const renderFieldContent = (field, value) => {
        const isImage = field.fieldtype === 'Attach' || field.fieldtype === 'Attach Image';
        if (isImage && value) {
            return <PlaceholderImage src={getFileUrl(value)} alt={field.label} className="max-h-36 w-auto rounded border border-gray-200 shadow-sm mx-auto" />;
        }
        if (!value) return <span className="text-gray-500 italic">N/A</span>;
        return <span className="whitespace-pre-wrap font-medium">{value}</span>;
    };

    return (
        <div className="border border-red-300 rounded-lg p-3 mt-3 bg-white shadow-md">
            <div className="grid grid-cols-5 gap-1 border border-gray-300">
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Vấn đề / Phân loại</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Ảnh Hiện Trạng</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Khắc Phục / PIC</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Hạn định / Tiến độ</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100">Ảnh Sau Khắc Phục</div>
                {columnsData.map((col, colIndex) => (
                    <div key={`col-data-${colIndex}`} className="col-span-1 border-r last:border-r-0 flex flex-col justify-stretch">
                        <div className="p-2 border-b border-gray-200 min-h-[50%] flex flex-col justify-center">
                            {col.filter(f => f.row === 1).map(field => (
                                <div key={field.fieldname} className={`text-center ${field.rowSpan === 2 ? 'row-span-2' : ''}`}>
                                    <p className="text-xs font-medium text-gray-600 mb-1">{field.label}</p>
                                    {renderFieldContent(field, data[field.fieldname])}
                                </div>
                            ))}
                        </div>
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