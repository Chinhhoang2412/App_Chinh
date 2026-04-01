import React, { useState, useEffect, useCallback } from "react";
// MỚI: Import thêm useLocation
import { useNavigate, useLocation, useParams } from "react-router-dom";
import BieuDoNv from "./BieuDoNv";
import DangKyHoc from "./DangKyHoc";
import LichSuHoc from "./HoSoNhanVien/LichSuHoc";

const API_TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
const API_BASE_URL = "https://apps.htmp.vn:444/api/resource/HCNS%20-%20QL%20Nhan%20su";

export default function GiaoDienChinh() {
  const [inputValue, setInputValue] = useState("");
  const [nvData, setNvData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isErrorVisible, setIsErrorVisible] = useState(false);

  const navigate = useNavigate();
  const location = useLocation(); // MỚI: Lấy thông tin về location hiện tại
  const { maNv } = useParams();

  // THAY ĐỔI LỚN: Logic xử lý lỗi trong fetchNhanVienData
  const fetchNhanVienData = useCallback(async (employeeId) => {
    if (!employeeId) return;

    setLoading(true);
    setError("");
    setNvData(null);

    try {
      const res = await fetch(`${API_BASE_URL}/${employeeId}`, {
        headers: { Authorization: API_TOKEN },
      });
      if (!res.ok) throw new Error("Mã nhân viên không tồn tại");
      
      const json = await res.json();
      setNvData(json.data);
    } catch (err) {
      console.error(err);
      // THAY ĐỔI: Không set state lỗi ở đây nữa.
      // Thay vào đó, điều hướng về trang chủ và "gửi kèm" một tin nhắn lỗi.
      navigate("/qldt", { 
        state: { message: "Mã nhân viên không tồn tại. Vui lòng kiểm tra lại!" } 
      });
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // useEffect để quản lý hiệu ứng mờ dần (Không thay đổi)
  useEffect(() => {
    if (error) {
      setIsErrorVisible(true);
      const fadeOutTimer = setTimeout(() => setIsErrorVisible(false), 1800);
      const clearErrorTimer = setTimeout(() => setError(''), 2000);
      return () => {
        clearTimeout(fadeOutTimer);
        clearTimeout(clearErrorTimer);
      };
    }
  }, [error]);

  // MỚI: useEffect này chuyên để "nhận" tin nhắn lỗi được gửi qua navigate
  useEffect(() => {
    if (location.state?.message) {
      setError(location.state.message);
      // Xóa state khỏi location để thông báo không hiện lại khi refresh trang
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);


  const handleSearch = () => {
    if (!inputValue) return alert("Vui lòng nhập mã nhân viên!");
    navigate(`/qldt/${inputValue}`);
  };
  
  // useEffect chính để gọi API (Không thay đổi)
  useEffect(() => {
    if (maNv) {
      setInputValue(maNv);
      fetchNhanVienData(maNv);
    } else {
      setInputValue("");
      setNvData(null);
      // Bây giờ việc gọi setError("") ở đây không còn ảnh hưởng đến logic báo lỗi nữa
    }
  }, [maNv, fetchNhanVienData]);

  const a1HeightPercentage = 40;
  const cWidthPercentage = 60;

  return (
    <div className="flex flex-col h-screen font-sans bg-white">
      {/* --- Header --- */}
      <header
        className="bg-blue-100 text-black shadow-md flex items-center justify-between px-4"
        style={{ height: "60px" }}
      >
        <div className="flex items-center">
            <img src="/logo.jpg" alt="Logo" className="h-10 w-10 mr-3 rounded-full"/>
            <span className="text-xl font-semibold">Quản lý đào tạo</span>
        </div>
        <div className="flex items-center space-x-2">
            <label htmlFor="maNhanVien" className="text-sm">Tra cứu hồ sơ:</label>
            <input
              type="text"
              id="maNhanVien"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Nhập mã nhân viên"
              className="px-2 py-1 text-sm text-gray-800 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-4 py-1 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400"
            >
              {loading ? "Đang tìm..." : "Tìm"}
            </button>
        </div>
      </header>

      {/* --- Nội dung chính --- */}
      <div className="flex-grow overflow-auto">
        {maNv && nvData ? (
          <LichSuHoc
            nvData={nvData}
            onClose={() => navigate("/qldt")}
          />
        ) : (
          <main className="flex flex-grow h-full">
            {loading ? (
              <div className="w-full flex items-center justify-center text-gray-500">Đang tải dữ liệu...</div>
            ) : (
              <>
                <div style={{ width: `${78}%` }} className="border-r border-gray-200">
                  <BieuDoNv
                    a1HeightPercentage={a1HeightPercentage}
                    cWidthPercentage={cWidthPercentage}
                  />
                </div>
                <div style={{ width: `${22}%` }}>
                  <DangKyHoc />
                </div>
              </>
            )}
          </main>
        )}
      </div>

      {/* --- Thông báo lỗi --- */}
      {error && (
        <div 
          className={`absolute bottom-4 right-4 bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg transition-opacity duration-200 ${isErrorVisible ? 'opacity-100' : 'opacity-0'}`}
        >
          {error}
        </div>
      )}
    </div>
  );
}