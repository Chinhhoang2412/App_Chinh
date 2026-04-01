import React, { useState, useEffect, useMemo } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

// --- ĐỊNH NGHĨA MÀU CHỮ CHUNG VÀ CẤU HÌNH CHART.JS MẶC ĐỊNH ---
const CHART_TEXT_COLOR = '#000000'; 
ChartJS.defaults.color = CHART_TEXT_COLOR;

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const token = 'token 422e900aa1fee43:d0cc88ed0f4c948';

const CLASS_LIST_URL = "https://apps.htmp.vn:444/api/resource/Bang%20lop%20hoc?fields=[\"name\",\"trang_thai\",\"ngay_bd\",\"ten_kh\",\"ds_nv\"]&limit=1000";
const COURSE_LIST_URL = "https://apps.htmp.vn:444/api/resource/Bang%20khoa%20hoc?fields=[\"name\",\"ten_kh\"]&limit=1000";


// --- KHỐI A: ClassStatusByCourseChart (ĐÃ TẮT TIÊU ĐỀ NỘI BỘ CHARTJS) ---
const ClassStatusByCourseChart = () => {
    const [allClasses, setAllClasses] = useState([]);
    const [allCourses, setAllCourses] = useState([]);
    const [chartData, setChartData] = useState({ labels: [], datasets: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [availableYears, setAvailableYears] = useState([]);
    const [processedData, setProcessedData] = useState([]); 


    // 1. Fetch dữ liệu thô (Chỉ chạy 1 lần)
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setLoading(true);
                const [courseResponse, classResponse] = await Promise.all([
                    fetch(COURSE_LIST_URL, { headers: { 'Authorization': token } }),
                    fetch(CLASS_LIST_URL, { headers: { 'Authorization': token } })
                ]);
                if (!courseResponse.ok) throw new Error('Không thể tải danh sách Khóa học');
                if (!classResponse.ok) throw new Error('Không thể tải danh sách Lớp học');
                
                const [courseResult, classResult] = await Promise.all([
                    courseResponse.json(),
                    classResponse.json()
                ]);

                const classes = classResult.data || [];
                setAllClasses(classes);
                setAllCourses(courseResult.data || []);

                const years = new Set();
                classes.forEach(lop => {
                    if (lop.ngay_bd && typeof lop.ngay_bd === 'string') {
                        const year = parseInt(lop.ngay_bd.split('-')[0], 10);
                        if (!isNaN(year)) years.add(year);
                    }
                });
                const sortedYears = Array.from(years).sort((a, b) => b - a);
                setAvailableYears(sortedYears);
                
                if (sortedYears.length > 0) {
                    setSelectedYear(sortedYears[0]);
                } else {
                    setSelectedYear(new Date().getFullYear());
                }

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchInitialData();
    }, []);


    // 2. Xử lý dữ liệu khi năm hoặc dữ liệu thô thay đổi
    useEffect(() => {
        if (loading) return;
        
        const courseStatusMap = {};
        allCourses.forEach(c => {
            const courseName = c.ten_kh || c.name || 'Chưa xác định';
            courseStatusMap[courseName] = { completed: 0, pending: 0 };
        });

        allClasses.forEach(lop => {
            if (!lop.ngay_bd || typeof lop.ngay_bd !== 'string') return;
            const classYear = parseInt(lop.ngay_bd.split('-')[0], 10);
            
            if (classYear === selectedYear) {
                const courseName = lop.ten_kh || 'Chưa xác định';
                
                if (!courseStatusMap[courseName]) {
                    courseStatusMap[courseName] = { completed: 0, pending: 0 }; 
                }

                if (lop.trang_thai === 'Hoàn thành') {
                    courseStatusMap[courseName].completed++;
                } else if (lop.trang_thai === 'Chờ nhập điểm' || lop.trang_thai === 'Chờ xác nhận'|| lop.trang_thai === 'Chưa hoàn thành') {
                    courseStatusMap[courseName].pending++;
                }
            }
        });

        const combinedData = Object.keys(courseStatusMap)
            .map(name => ({
                name: name,
                completed: courseStatusMap[name].completed,
                pending: courseStatusMap[name].pending,
                total: courseStatusMap[name].completed + courseStatusMap[name].pending
            }))
            .filter(item => item.total > 0) 
            .sort((a, b) => b.total - a.total); 

        setProcessedData(combinedData);

        const labels = combinedData.map(item => item.name);
        const completedData = combinedData.map(item => item.completed);
        const pendingData = combinedData.map(item => item.pending);
        
        setChartData({
            labels: labels,
            datasets: [
                {
                    label: 'Đã hoàn thành ',
                    data: completedData,
                    backgroundColor: '#20c657', 
                    borderColor: '#19c65b',
                    borderWidth: 1,
                    stack: 'Stack 0', 
                },
                {
                    label: 'Chưa hoàn thành',
                    data: pendingData,
                    backgroundColor: '#FFB142', 
                    borderColor: '#FFB142',
                    borderWidth: 1,
                    stack: 'Stack 0', 
                },
            ],
        });

    }, [selectedYear, allClasses, allCourses, loading]);


    // Xử lý thay đổi năm
    const handleYearChange = (e) => {
        setSelectedYear(Number(e.target.value));
    };

    // --- Cấu hình Chart.js Options cho Stacked Bar Chart (ĐÃ TẮT TITLE) ---
    const options = {
        indexAxis: 'y', 
        responsive: true,
        maintainAspectRatio: false, 
        plugins: { 
            title: {
                display: false, // <-- SỬA TẠI ĐÂY: Tắt hiển thị tiêu đề nội bộ
            },
            tooltip: {
                titleColor: CHART_TEXT_COLOR,
                bodyColor: CHART_TEXT_COLOR
            }
        },
        scales: { 
            x: { 
                stacked: true, 
                beginAtZero: true, 
                ticks: { stepSize: 1, color: CHART_TEXT_COLOR },
                title: { display: true, text: 'Tổng số lớp', color: CHART_TEXT_COLOR }
            },
            y: { 
                stacked: true, 
                ticks: { color: CHART_TEXT_COLOR }
            }
        }
    };

    // --- Render ---
    if (loading) return <div className="flex items-center justify-center h-full text-black">Đang tải dữ liệu...</div>;
    if (error) return <div className="flex items-center justify-center h-full text-red-500">Lỗi: {error}</div>;


    return (
        <div className="relative h-full w-full">
            {/* Thanh chọn năm ở góc phải */}
            <div className="absolute top-2 right-2 z-10 flex items-center">
                <label htmlFor="year-select" className="mr-2 font-medium text-sm text-black">Năm:</label>
                <select 
                    id="year-select" 
                    value={selectedYear} 
                    onChange={handleYearChange} 
                    className="p-1 border rounded-md shadow-sm text-sm text-black"
                >
                    {availableYears.map(year => (
                        <option key={year} value={year}>Năm {year}</option>
                    ))}
                    {availableYears.length === 0 && <option value={new Date().getFullYear()}>Năm hiện tại ({new Date().getFullYear()})</option>}
                </select>
            </div>
            {/* Biểu đồ được đẩy xuống để tránh thanh chọn năm */}
            <div className="pt-10 h-[calc(100%-40px)]"> 
                {processedData.length > 0 ? (
                    <Bar options={options} data={chartData} />
                ) : (
                    <div className="flex items-center justify-center h-full text-black italic">Không có dữ liệu lớp học cho năm {selectedYear}.</div>
                )}
            </div>
        </div>
    );
};


// --- KHỐI B1: MonthlyClassChart (GIỮ NGUYÊN) ---
const MonthlyClassChart = () => {
    // ... (Giữ nguyên code Khối B1)
    const [chartData, setChartData] = useState({ labels: [], datasets: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAndProcessData = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await fetch(CLASS_LIST_URL, { headers: { 'Authorization': token } });
                if (!response.ok) throw new Error('Không thể tải dữ liệu từ API cho biểu đồ cột');
                
                const result = await response.json();
                const classes = result.data || [];

                const currentYear = new Date().getFullYear();
                const completedClasses = classes.filter(lop => 
                    lop.trang_thai === 'Hoàn thành' && 
                    lop.ngay_bd && 
                    lop.ngay_bd.startsWith(String(currentYear))
                );

                const monthlyCounts = Array(12).fill(0);

                completedClasses.forEach(lop => {
                    if (!lop.ngay_bd) return;
                    const classMonth = parseInt(lop.ngay_bd.split('-')[1], 10) - 1;
                    if (classMonth >= 0 && classMonth < 12) {
                        monthlyCounts[classMonth]++;
                    }
                });
                
                setChartData({
                    labels: Array.from({ length: 12 }, (_, i) => `Tháng ${i + 1}`),
                    datasets: [{
                        label: `Số lớp hoàn thành (Năm ${currentYear})`,
                        data: monthlyCounts,
                        backgroundColor: 'rgba(27, 176, 22, 0.8)',
                        borderColor: 'rgba(24, 155, 20, 0.8)',
                        borderWidth: 1,
                    }],
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchAndProcessData();
    }, []);

    if (loading) return <div className="flex items-center justify-center h-full text-black">Đang tải dữ liệu...</div>;
    if (error) return <div className="flex items-center justify-center h-full text-red-500">Lỗi: {error}</div>;

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { 
            legend: { position: 'top' },
            tooltip: { titleColor: CHART_TEXT_COLOR, bodyColor: CHART_TEXT_COLOR }
        },
        scales: { 
            x: { 
                ticks: { color: CHART_TEXT_COLOR },
                grid: { color: 'rgba(0, 0, 0, 0.1)' }
            },
            y: { 
                beginAtZero: true, 
                ticks: { stepSize: 1, color: CHART_TEXT_COLOR },
                grid: { color: 'rgba(0, 0, 0, 0.1)' }
            }
        }
    };

    return <div className="relative h-full w-full"><Bar options={options} data={chartData} /></div>;
};


// --- KHỐI B2: OptimizedStudentResultPieChart (GIỮ NGUYÊN) ---
const OptimizedStudentResultPieChart = () => {
    // ... (Giữ nguyên code Khối B2)
    const [allClasses, setAllClasses] = useState([]);
    const [chartData, setChartData] = useState(null); 
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [loading, setLoading] = useState(true); 
    const [detailsLoading, setDetailsLoading] = useState(false); 
    const [error, setError] = useState(null);

    // Effect 1: Fetch danh sách lớp học tổng quát một lần duy nhất
    useEffect(() => {
        const fetchClassList = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await fetch(CLASS_LIST_URL, { headers: { 'Authorization': token } }); 
                if (!response.ok) throw new Error('Không thể tải danh sách lớp học');
                const result = await response.json();
                setAllClasses(result.data || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchClassList();
    }, []);


    // Effect 2: Xử lý hoặc fetch lại dữ liệu chi tiết khi tháng thay đổi
    useEffect(() => {
        if (loading || !allClasses.length) return;

        const processDataForMonth = async () => {
            setDetailsLoading(true);
            const currentYear = new Date().getFullYear();
            
            const classesToFetchDetails = allClasses.filter(lop => {
                if (lop.trang_thai !== 'Hoàn thành') return false;
                if (!lop.ngay_bd || typeof lop.ngay_bd !== 'string') return false;
                const classMonth = parseInt(lop.ngay_bd.split('-')[1], 10);
                const classYear = parseInt(lop.ngay_bd.split('-')[0], 10);
                return classMonth === selectedMonth && classYear === currentYear; 
            });

            if (classesToFetchDetails.length === 0) {
                setChartData({ labels: [`OK (0)`, `NG (0)`], datasets: [{ data: [0,0] }], hasData: false });
                setDetailsLoading(false);
                return;
            }

            try {
                let okCount = 0;
                let ngCount = 0;

                const detailPromises = classesToFetchDetails.map(lop =>
                    fetch(`https://apps.htmp.vn:444/api/resource/Bang%20lop%20hoc/${lop.name}?fields=[\"ds_nv\"]`, { headers: { 'Authorization': token } }) 
                        .then(res => res.json())
                        .then(result => result.data) 
                        .catch(err => { console.error(`Lỗi fetch chi tiết lớp ${lop.name}:`, err); return null; })
                );

                const detailedResults = await Promise.all(detailPromises);
                
                detailedResults.forEach(lop => {
                    if (lop && lop.ds_nv && Array.isArray(lop.ds_nv)) {
                        lop.ds_nv.forEach(nv => {
                            if (nv.ket_qua === 'OK') okCount++;
                            if (nv.ket_qua === 'NG') ngCount++;
                        });
                    }
                });

                const hasData = okCount > 0 || ngCount > 0;
                setChartData({
                    labels: [`OK (${okCount})`, `NG (${ngCount})`],
                    datasets: [{
                        label: 'Kết quả học viên',
                        data: [okCount, ngCount],
                        backgroundColor: ['rgba(27, 176, 22, 0.8)', 'rgba(255, 99, 99, 0.6)'],
                        borderColor: ['rgba(27, 176, 22, 0.8)', 'rgba(255, 99, 99, 0.6)'],
                        borderWidth: 1,
                    }],
                    hasData: hasData
                });

            } catch (err) {
                setError(err.message);
            } finally {
                setDetailsLoading(false);
            }
        };

        processDataForMonth();
    }, [selectedMonth, allClasses, loading]); 


    // --- Phần Render ---
    const handleMonthChange = (e) => {
        setSelectedMonth(Number(e.target.value));
        setChartData(null); 
    }

    const options = {
        responsive: true, maintainAspectRatio: false,
        plugins: { 
            legend: { position: 'top' },
            tooltip: {
                titleColor: CHART_TEXT_COLOR,
                bodyColor: CHART_TEXT_COLOR,
                callbacks: {
                    label: function(context) {
                        const label = context.label || ''; const value = context.raw || 0;
                        const total = context.chart.getDatasetMeta(0).total;
                        const percentage = total > 0 ? ((value / total) * 100).toFixed(2) + '%' : '0%';
                        return `${label}: ${percentage}`;
                    }
                }
            }
        },
    };
    
    if (loading) return <div className="flex items-center justify-center h-full text-black">Đang tải danh sách lớp học...</div>;
    if (error) return <div className="flex items-center justify-center h-full text-red-500">Lỗi: {error}</div>;

    return (
        <div className="flex flex-col h-full w-full">
            <div className="flex-shrink-0 mb-4 flex items-center justify-center">
                <label htmlFor="month-select" className="mr-2 font-semibold text-sm text-black">Chọn tháng (Năm {new Date().getFullYear()}):</label>
                <select id="month-select" value={selectedMonth} onChange={handleMonthChange} className="p-2 border rounded-md shadow-sm text-sm text-black">
                    {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>)}
                </select>
            </div>
            <div className="relative flex-grow flex items-center justify-center">
                {detailsLoading ? (
                    <p className="text-black italic">Đang tải chi tiết...</p> 
                ) : chartData && chartData.hasData ? (
                    <Pie data={chartData} options={options} />
                ) : (
                    <p className="text-black italic">Không có dữ liệu kết quả cho tháng {selectedMonth} năm {new Date().getFullYear()}.</p>
                )}
            </div>
        </div>
    );
};


// --- Component Layout chính (BieuDoGv) ---
const BieuDoGv = ({ aWidthPercentage = 50, b1HeightPercentage = 50 }) => {
    
    const bWidthPercentage = 100 - aWidthPercentage;
    const b2HeightPercentage = 100 - b1HeightPercentage;

    return (
        <div className="flex h-[600px] w-full bg-gray-100">
            
            {/* Khối A (Bên trái) - Giữ lại tiêu đề JSX duy nhất */}
            <div 
                style={{ width: `${aWidthPercentage}%` }} 
                className="bg-white p-4 border-r border-gray-200 flex flex-col"
            >
                <h3 className="font-bold text-black mb-4 text-center flex-shrink-0">Biểu đồ lớp theo khóa học</h3>
                <div className="flex-grow relative"> 
                    <ClassStatusByCourseChart />
                </div>
            </div>

            {/* Khối B (Bên phải) */}
            <div 
                style={{ width: `${bWidthPercentage}%` }} 
                className="flex flex-col h-full"
            >
                
                {/* Khối B1 (Trên-phải) */}
                <div 
                    style={{ height: `${b1HeightPercentage}%` }} 
                    className="bg-white p-4 border-b border-gray-200 flex flex-col"
                >
                    <h3 className="font-bold text-black mb-4 text-center">Số lượng lớp hoàn thành theo tháng ({new Date().getFullYear()})</h3>
                    <div className="flex-grow">
                        <MonthlyClassChart />
                    </div>
                </div>

                {/* Khối B2 (Dưới-phải) */}
                <div 
                    style={{ height: `${b2HeightPercentage}%` }} 
                    className="bg-white p-4 flex flex-col"
                >
                    <h3 className="font-bold text-black text-center">Tỷ lệ kết quả học viên theo tháng ({new Date().getFullYear()})</h3>
                    <div className="flex-grow mt-4">
                        <OptimizedStudentResultPieChart />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default BieuDoGv;