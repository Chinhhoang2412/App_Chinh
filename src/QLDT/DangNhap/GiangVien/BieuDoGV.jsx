import React, { useState, useEffect } from 'react';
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

// Đã bổ sung ma_gv, ten_gv, si_so vào fields để lấy dữ liệu làm bảng hiển thị trong Modal
const CLASS_LIST_URL = "https://apps.htmp.vn:444/api/resource/Bang%20lop%20hoc?fields=[\"name\",\"trang_thai\",\"ngay_bd\",\"ten_kh\",\"ma_gv\",\"ten_gv\",\"si_so\"]&limit=1000";
const COURSE_LIST_URL = "https://apps.htmp.vn:444/api/resource/Bang%20khoa%20hoc?fields=[\"name\",\"ten_kh\"]&limit=1000";

const CHART_TEXT_COLOR = '#000000'; 

// --- KHỐI A: Biểu đồ ngang (TÍCH HỢP BẬT MODAL KHI CLICK KHỐI XANH / ĐỎ) ---
const CompletedClassesByCourseChart = () => {
    const [chartData, setChartData] = useState({ labels: [], datasets: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Các State phục vụ việc hiển thị dữ liệu dạng bảng trong Modal
    const [rawClasses, setRawClasses] = useState([]); 
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [selectedClasses, setSelectedClasses] = useState([]);

    useEffect(() => {
        const fetchAndProcessData = async () => {
            try {
                setLoading(true);
                setError(null);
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
                
                const courses = courseResult.data || [];
                const classes = classResult.data || [];
                
                // Lưu lại danh sách lớp thô để dùng cho bộ lọc Modal khi click
                setRawClasses(classes);
                
                const allCourseNames = courses.map(kh => kh.ten_kh || kh.name || 'Chưa xác định');
                const PENDING_STATUSES = ['Chờ xác nhận', 'Chờ nhập điểm', 'Chưa hoàn thành'];

                const countsByCourse = {};
                allCourseNames.forEach(name => {
                    countsByCourse[name] = { completed: 0, pending: 0 };
                });

                classes.forEach(lop => {
                    const courseName = lop.ten_kh || 'Chưa xác định';
                    if (!countsByCourse[courseName]) {
                        countsByCourse[courseName] = { completed: 0, pending: 0 };
                    }

                    if (lop.trang_thai === 'Hoàn thành') {
                        countsByCourse[courseName].completed += 1;
                    } else if (PENDING_STATUSES.includes(lop.trang_thai)) {
                        countsByCourse[courseName].pending += 1;
                    }
                });

                const combinedData = Object.keys(countsByCourse).map(courseName => ({
                    name: courseName,
                    completed: countsByCourse[courseName].completed,
                    pending: countsByCourse[courseName].pending,
                    total: countsByCourse[courseName].completed + countsByCourse[courseName].pending
                }));

                const sortedData = combinedData.sort((a, b) => b.total - a.total);
                
                const labels = sortedData.map(item => item.name);
                const completedData = sortedData.map(item => item.completed);
                const pendingData = sortedData.map(item => item.pending);

                setChartData({
                    labels: labels,
                    datasets: [
                        {
                            label: 'Lớp đã hoàn thành',
                            data: completedData,
                            backgroundColor: 'rgba(75, 192, 192, 0.7)', // Màu xanh lá cây
                            borderColor: 'rgba(75, 192, 192, 1)',
                            borderWidth: 1,
                        },
                        {
                            label: 'Lớp chưa hoàn thành',
                            data: pendingData,
                            backgroundColor: 'rgba(255, 99, 132, 0.7)', // Màu đỏ
                            borderColor: 'rgba(255, 99, 132, 1)',
                            borderWidth: 1,
                        }
                    ],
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
        indexAxis: 'y', 
        responsive: true,
        maintainAspectRatio: false, 
        
        onClick: (event, elements, chart) => {
            if (elements && elements.length > 0) {
                const element = elements[0];
                const dataIndex = element.index;
                const datasetIndex = element.datasetIndex; // 0 là cột xanh, 1 là cột đỏ
                const clickedCourseName = chart.data.labels[dataIndex]; 
                
                const isCompleted = datasetIndex === 0;
                const PENDING_STATUSES = ['Chờ xác nhận', 'Chờ nhập điểm', 'Chưa hoàn thành'];

                // Tiến hành lọc dữ liệu dựa trên khối màu được chọn
                const filtered = rawClasses.filter(lop => {
                    const matchesCourse = (lop.ten_kh || 'Chưa xác định') === clickedCourseName;
                    if (!matchesCourse) return false;

                    if (isCompleted) {
                        return lop.trang_thai === 'Hoàn thành';
                    } else {
                        return PENDING_STATUSES.includes(lop.trang_thai);
                    }
                });

                // Cập nhật thông tin lên Modal
                setSelectedClasses(filtered);
                setModalTitle(`Khóa học: ${clickedCourseName} (${isCompleted ? 'Đã hoàn thành' : 'Chưa hoàn thành'})`);
                setModalOpen(true);
            }
        },

        plugins: { 
            legend: { 
                position: 'top', 
                labels: { color: CHART_TEXT_COLOR } 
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
                grid: { borderColor: CHART_TEXT_COLOR, color: 'rgba(0, 0, 0, 0.1)' }
            },
            y: { 
                stacked: true, 
                ticks: { color: CHART_TEXT_COLOR }, 
                grid: { borderColor: CHART_TEXT_COLOR, color: 'rgba(0, 0, 0, 0.1)' }
            }
        }
    };

    return (
        <div className="relative h-full w-full cursor-pointer">
            <Bar options={options} data={chartData} />

            {/* GIAO DIỆN MODAL DẠNG BẢNG (POPUP) */}
            {modalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-white rounded-lg shadow-2xl max-w-5xl w-full max-h-[85vh] flex flex-col overflow-hidden">
                        
                        {/* Header Modal */}
                        <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center flex-shrink-0">
                            <h4 className="text-lg font-bold text-black flex items-center gap-2">
                                <span className={`w-3 h-3 rounded-full ${modalTitle.includes('Chưa hoàn thành') ? 'bg-red-500' : 'bg-teal-500'}`}></span>
                                {modalTitle}
                            </h4>
                            <button 
                                onClick={() => setModalOpen(false)} 
                                className="text-gray-500 hover:text-black font-semibold text-2xl p-1 transition-colors"
                            >
                                &times;
                            </button>
                        </div>
                        
                        {/* Body Modal - Bảng hiển thị dữ liệu */}
                        <div className="p-6 overflow-y-auto flex-grow bg-white">
                            {selectedClasses.length === 0 ? (
                                <p className="text-gray-500 italic text-center py-8">Không có lớp học nào thuộc trạng thái này.</p>
                            ) : (
                                <div className="overflow-x-auto border border-gray-200 rounded-md">
                                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                                        <thead className="bg-gray-100 text-black font-semibold">
                                            <tr>
                                                <th className="px-4 py-3 border-b text-left">Mã lớp (Name)</th>
                                                <th className="px-4 py-3 border-b text-left">Mã giảng viên</th>
                                                <th className="px-4 py-3 border-b text-left">Tên giảng viên</th>
                                                <th className="px-4 py-3 border-b text-center">Sĩ số</th>
                                                <th className="px-4 py-3 border-b text-center">Ngày bắt đầu</th>
                                                <th className="px-4 py-3 border-b text-center">Trạng thái</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200 text-black">
                                            {selectedClasses.map((lop, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-4 py-3 font-medium text-blue-600">{lop.name}</td>
                                                    <td className="px-4 py-3">{lop.ma_gv || '-'}</td>
                                                    <td className="px-4 py-3 font-medium">{lop.ten_gv || '-'}</td>
                                                    <td className="px-4 py-3 text-center font-semibold">{lop.si_so || 0}</td>
                                                    <td className="px-4 py-3 text-center text-gray-600">{lop.ngay_bd || '-'}</td>
                                                    <td className="px-4 py-3 text-center">
                                                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                                                            lop.trang_thai === 'Hoàn thành' 
                                                                ? 'bg-green-100 text-green-800' 
                                                                : 'bg-red-100 text-red-800'
                                                        }`}>
                                                            {lop.trang_thai}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                        
                        {/* Footer Modal */}
                        <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end flex-shrink-0">
                            <button 
                                onClick={() => setModalOpen(false)} 
                                className="px-5 py-2 bg-gray-800 text-white rounded shadow-sm hover:bg-gray-900 transition-colors text-sm font-medium"
                            >
                                Đóng đóng cửa sổ
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- KHỐI B1: Biểu đồ Cột ---
const MonthlyClassChart = () => {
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
                const completedClasses = classes.filter(lop => lop.trang_thai === 'Hoàn thành');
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
                        label: 'Số lớp hoàn thành',
                        data: monthlyCounts,
                        backgroundColor: 'rgba(53, 162, 235, 0.5)',
                        borderColor: 'rgba(53, 162, 235, 1)',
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
            legend: { 
                position: 'top',
                labels: { color: CHART_TEXT_COLOR } 
            },
            tooltip: {
                titleColor: CHART_TEXT_COLOR, 
                bodyColor: CHART_TEXT_COLOR 
            }
        },
        scales: { 
            x: { 
                ticks: { color: CHART_TEXT_COLOR }, 
                grid: { borderColor: CHART_TEXT_COLOR, color: 'rgba(0, 0, 0, 0.1)' }
            },
            y: { 
                beginAtZero: true, 
                ticks: { stepSize: 1, color: CHART_TEXT_COLOR }, 
                grid: { borderColor: CHART_TEXT_COLOR, color: 'rgba(0, 0, 0, 0.1)' }
            }
        }
    };

    return <div className="relative h-full w-full"><Bar options={options} data={chartData} /></div>;
};

// --- KHỐI B2: Biểu đồ Tròn ---
const OptimizedStudentResultPieChart = () => {
    const [allClasses, setAllClasses] = useState([]);
    const [chartData, setChartData] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [error, setError] = useState(null);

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

    useEffect(() => {
        if (loading || !allClasses.length) return;
        const processDataForMonth = async () => {
            setDetailsLoading(true);
            const classesToFetchDetails = allClasses.filter(lop => {
                if (lop.trang_thai !== 'Hoàn thành') return false;
                if (!lop.ngay_bd || typeof lop.ngay_bd !== 'string') return false;
                const classMonth = parseInt(lop.ngay_bd.split('-')[1], 10);
                return classMonth === selectedMonth;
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
                    fetch(`http://apps.htmp.vn:444/api/resource/Bang%20lop%20hoc/${lop.name}?fields=[\"ds_nv\"]`, { headers: { 'Authorization': token } }) 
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
                        backgroundColor: ['rgba(75, 192, 192, 0.6)', 'rgba(255, 99, 132, 0.6)'],
                        borderColor: ['rgba(75, 192, 192, 1)', 'rgba(255, 99, 132, 1)'],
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

    const handleMonthChange = (e) => {
        setSelectedMonth(Number(e.target.value));
        setChartData(null); 
    }

    const options = {
        responsive: true, 
        maintainAspectRatio: false,
        plugins: { 
            legend: { 
                position: 'top',
                labels: { color: CHART_TEXT_COLOR } 
            },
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
                <label htmlFor="month-select" className="mr-2 font-semibold text-sm text-black">Chọn tháng:</label>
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
                    <p className="text-black italic">Không có dữ liệu kết quả cho tháng này.</p>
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
            {/* Khối A (Bên trái) */}
            <div 
                style={{ width: `${aWidthPercentage}%` }} 
                className="bg-white p-4 border-r border-gray-200 flex flex-col"
            >
                <h3 className="font-bold text-black mb-4 text-center flex-shrink-0">Số lớp hoàn thành theo khóa học</h3> 
                <div className="flex-grow"> 
                    <CompletedClassesByCourseChart />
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
                    <h3 className="font-bold text-black mb-4 text-center">Số lượng lớp hoàn thành theo tháng</h3> 
                    <div className="flex-grow">
                        <MonthlyClassChart />
                    </div>
                </div>

                {/* Khối B2 (Dưới-phải) */}
                <div 
                    style={{ height: `${b2HeightPercentage}%` }} 
                    className="bg-white p-4 flex flex-col"
                >
                    <h3 className="font-bold text-black text-center">Tỷ lệ kết quả học viên theo tháng</h3>
                    <div className="flex-grow mt-4">
                        <OptimizedStudentResultPieChart />
                    </div>
                </div>
            </div>
        </div>
    );
}; 

export default BieuDoGv;