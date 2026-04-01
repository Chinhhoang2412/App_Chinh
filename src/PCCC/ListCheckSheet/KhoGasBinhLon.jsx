import React from 'react';
import { PlaceholderImage, getFileUrl } from './commonUtils'; 

export const detailSchema = [
    // --- THÔNG TIN CHUNG ---
    { fieldname: 'bp_kt', label: 'Bộ phận kiểm tra : Phòng cải tiến', fieldtype: 'Heading', skipRender: true },
    
    { fieldname: 'ma_nv', label: 'Mã nhân viên đánh giá', fieldtype: 'Link', span: 1 },
    { fieldname: 'người_kiểm_tra', label: 'Người kiểm tra', fieldtype: 'Data', span: 1 }, // CHÚ Ý: Field này có tiếng Việt
    { fieldname: 'ma_nv2', label: 'Mã PIC bộ phận', fieldtype: 'Link', span: 1 },
    { fieldname: 'ok', label: 'Số lượng OK', fieldtype: 'Int', span: 1 },
    { fieldname: 'bo_phan', label: 'Bộ phận được kiểm tra', fieldtype: 'Link', span: 1 },
    { fieldname: 'ng', label: 'Số lượng NG', fieldtype: 'Int', span: 1 },
    { fieldname: 'date', label: 'Ngày', fieldtype: 'Date', span: 1 },
    { fieldname: 'van_de', label: 'Số vấn đề', fieldtype: 'Int', span: 1 },

    // --- CHECKLIST ---
    { fieldname: 'section_break_ehdy', fieldtype: 'Section Break', label: 'Nội dung kiểm tra' },

    // Cột Trái
    { fieldname: '1a', label: 'Bình đặt nơi thông thoáng, cách xa nguồn lửa', fieldtype: 'Heading' },
    { fieldname: '1b', label: 'Không trong phòng kín, không gần bếp hàn', fieldtype: 'Check' },

    { fieldname: '2a', label: 'Bình đặt thẳng đứng, cố định chắc chắn', fieldtype: 'Heading' },
    { fieldname: '2b', label: 'Không nghiêng, không lăn lóc', fieldtype: 'Check' },

    { fieldname: '3a', label: 'Bình còn tem kiểm định, không rỉ sét, móp méo', fieldtype: 'Heading' },
    { fieldname: '3b', label: 'Tem còn hạn, không bị hư hỏng vỏ', fieldtype: 'Check' },

    { fieldname: '4a', label: 'Dây dẫn gas không bị nứt, lỏng, rò rỉ', fieldtype: 'Heading' },
    { fieldname: '4b', label: 'Đầu nối chắc chắn, dây mềm không gãy', fieldtype: 'Check' },

    { fieldname: '5a', label: 'Van điều áp hoạt động tốt', fieldtype: 'Heading' },
    { fieldname: '5b', label: 'Van không rít, không rò xì khí', fieldtype: 'Check' },

    { fieldname: '6a', label: 'Đầu khò sạch, tia lửa ổn định', fieldtype: 'Heading' },
    { fieldname: '6b', label: 'Không khè mạnh hoặc tắt bất thường', fieldtype: 'Check' },

    { fieldname: '7a', label: 'Có dụng cụ kiểm tra rò rỉ gas', fieldtype: 'Heading' },
    { fieldname: '7b', label: 'Bọt xà phòng hoặc máy dò rò có sẵn', fieldtype: 'Check' },

    { fieldname: '8a', label: 'Không sử dụng gần vật dễ cháy', fieldtype: 'Heading' },
    { fieldname: '8b', label: 'Cách vải, giấy, dung môi ≥5-8 m', fieldtype: 'Check' },

    // Cột Phải
    { fieldname: 'column_break_dkwa', fieldtype: 'Column Break' },

    { fieldname: '9a', label: 'Tắt gas, để nguội đầu khò sau dùng', fieldtype: 'Heading' },
    { fieldname: '9b', label: 'Luôn ngắt van sau sử dụng', fieldtype: 'Check' },

    { fieldname: '10a', label: 'Cách xa tủ điện, ổ cắm ≥1.5m', fieldtype: 'Heading' },
    { fieldname: '10b', label: 'Không gần bảng điện, máy lạnh', fieldtype: 'Check' },

    { fieldname: '11a', label: 'Có bình chữa cháy CO₂ hoặc bột gần đó', fieldtype: 'Heading' },
    { fieldname: '11b', label: 'Trong bán kính 5m, còn hạn', fieldtype: 'Check' },

    { fieldname: '12a', label: 'Chỉ người được huấn luyện được thao tác', fieldtype: 'Heading' },
    { fieldname: '12b', label: 'Có chứng nhận hoặc danh sách phê duyệt', fieldtype: 'Check' },

    { fieldname: '13a', label: 'Ngoại quan', fieldtype: 'Heading' },
    { fieldname: '13b', label: 'Không méo, vỡ bất thường', fieldtype: 'Check' },

    { fieldname: '14a', label: 'Có dán PIC SĐT', fieldtype: 'Heading' },
    { fieldname: '14b', label: 'Update mới đọc rõ', fieldtype: 'Check' },

    { fieldname: '15a', label: 'Có check sheet theo dõi hàng ngày', fieldtype: 'Heading' },
    { fieldname: '15b', label: 'Ghi chép đầy đủ , Có chữ ký người kiểm tra và người quản lý', fieldtype: 'Check' },

    // --- BẢNG VẤN ĐỀ ---
    { fieldname: 'section_break_rpxk', fieldtype: 'Section Break' },
    { fieldname: 'ds_vd', label: 'Bảng vấn đề', fieldtype: 'Table' },
];

export const renderIssueTableDetails = (data) => {
    // Logic render giống các file khác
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