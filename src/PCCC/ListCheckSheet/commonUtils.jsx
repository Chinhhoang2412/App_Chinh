import React from 'react';

// --- I. HẰNG SỐ CẤU HÌNH API ---
// MOCK TOKEN VÀ URL (Dữ liệu từ code gốc)
export const token = 'token 422e900aa1fee43:d0cc88ed0f4c948';
export const baseUrl = 'https://apps.htmp.vn:444'; 

// Hàm lấy URL đầy đủ cho file
export const getFileUrl = (fileName) => {
    if (!fileName) return null;
    // Nếu là URL đầy đủ (ví dụ: http/https) thì trả về nguyên bản
    if (fileName.startsWith('http')) return fileName;
    // Ngược lại, nối với baseUrl
    return `${baseUrl}${fileName.startsWith('/') ? '' : '/'}${fileName}`; 
};

// --- II. REACT COMPONENT/UTILS ---
// Hàm giả lập/placeholder cho hình ảnh 
export const PlaceholderImage = ({ alt, src, className, onError }) => {
    // Logic xử lý lỗi: Thay thế ảnh bị lỗi bằng placeholder màu đỏ
    const handleError = (e) => { 
        e.target.onerror = null; 
        e.target.src = "https://placehold.co/120x80/E53E3E/FFFFFF?text=Lỗi+Ảnh"; 
    };

    return (
        <img 
            src={src} 
            alt={alt} 
            className={className}
            // Sử dụng onError từ props nếu có, nếu không thì dùng handleError mặc định
            onError={onError || handleError} 
        />
    );
};