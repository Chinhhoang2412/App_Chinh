import React, { useState, useEffect } from "react";
import { Button } from "antd";
import Lichsu10phut from "./Lichsu10phut";
import BangGhiChepDaoTaoYThuc from "./QuanLyTieuChuan/BangGhiChepDaoTaoYThuc";
import Header from "../../Components/Header.jsx";

// --- COMPONENT HIỂN THỊ ẢNH BẢO MẬT ---
const SecureImage = ({ path, apiToken }) => {
  const [imgSrc, setImgSrc] = useState(null);
  const [isError, setIsError] = useState(false);
  useEffect(() => {
    if (!path) return;
    const fetchImg = async () => {
      try {
        const fileBaseUrl = "https://apps.htmp.vn:445";
        let fullUrl = path.startsWith("http")
          ? path
          : `${fileBaseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
        const res = await fetch(fullUrl, {
          headers: { Authorization: `token ${apiToken}` },
        });
        if (res.ok) {
          const blob = await res.blob();
          setImgSrc(URL.createObjectURL(blob));
        } else {
          setIsError(true);
        }
      } catch (e) {
        setIsError(true);
      }
    };
    fetchImg();
    return () => {
      if (imgSrc) URL.revokeObjectURL(imgSrc);
    };
  }, [path, apiToken]);
  if (isError)
    return (
      <div className="w-full h-full flex items-center justify-center text-[10px] text-red-400">
        Lỗi ảnh
      </div>
    );
  if (!imgSrc)
    return (
      <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400 animate-pulse">
        Tải...
      </div>
    );
  return (
    <img
      src={imgSrc}
      alt="Ảnh tham chiếu"
      className="w-full h-full object-cover"
    />
  );
};

const Ql10Phut = () => {
  const [view, setView] = useState("welcome");
  const [realDate, setRealDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [checklistItems, setChecklistItems] = useState([]);
  const [matrixData, setMatrixData] = useState([]);
  const [weekDays, setWeekDays] = useState([]);
  const [isLoadingMatrix, setIsLoadingMatrix] = useState(false);
  const [referenceImages, setReferenceImages] = useState([]);

  // Modal State cho NG
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [currentErrorItemIndex, setCurrentErrorItemIndex] = useState(null);
  const [tempErrorNote, setTempErrorNote] = useState("");
  const [tempErrorFile, setTempErrorFile] = useState(null);

  // --- 🟢 LẤY MÃ NHÂN VIÊN TỪ LOCAL STORAGE (DÙNG CHO TẤT CẢ LOGIC) ---
  const [employeeCode, setEmployeeCode] = useState(() => {
    const data = localStorage.getItem("employee");
    if (data) {
      try {
        return JSON.parse(data).ma_nv || "";
      } catch (e) {
        return "";
      }
    }
    return "";
  });

  const API_URL = "https://apps.htmp.vn:444";
  const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";
  const UPLOAD_TEMP_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
  const COMMIT_IMAGE_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";

  const Icons = {
    ClipboardCheck: (p) => (
      <svg
        {...p}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="m9 14 2 2 4-4" />
      </svg>
    ),
    UserCircle: (p) => (
      <svg
        {...p}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="10" r="3" />
        <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
      </svg>
    ),
    Calendar: (p) => (
      <svg
        {...p}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
        <line x1="16" x2="16" y1="2" y2="6" />
        <line x1="8" x2="8" y1="2" y2="6" />
        <line x1="3" x2="21" y1="10" y2="10" />
      </svg>
    ),
    ArrowLeft: (p) => (
      <svg
        {...p}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m12 19-7-7 7-7" />
        <path d="M19 12H5" />
      </svg>
    ),
    History: (p) => (
      <svg
        {...p}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l4 2" />
      </svg>
    ),
    Check: (p) => (
      <svg
        {...p}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    ),
    X: (p) => (
      <svg
        {...p}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    ),
  };

  useEffect(() => {
    const today = new Date();
    setRealDate(today.toISOString().split("T")[0]);
    if (view === "welcome" && employeeCode) fetchMatrixData();
  }, [view, employeeCode]);

  const fetchMatrixData = async () => {
    if (!employeeCode) return;
    setIsLoadingMatrix(true);
    try {
      const today = new Date();
      const d = new Date(today);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const startOfWeek = new Date(d.setDate(diff));

      const days = Array.from({ length: 7 }, (_, i) => {
        const temp = new Date(startOfWeek);
        temp.setDate(startOfWeek.getDate() + i);
        return {
          dateStr: temp.toISOString().split("T")[0],
          dayName: i === 6 ? "CN" : `T${i + 2}`,
        };
      });
      setWeekDays(days);

      const searchRes = await fetch(
        `${API_URL}/api/resource/QL nhan vien va hang muc?filters=[["ma_nv","=","${employeeCode}"]]&fields=["name"]`,
        { headers: { Authorization: `token ${API_TOKEN}` } }
      );
      const searchData = await searchRes.json();

      if (searchData.data?.[0]) {
        const detailRes = await fetch(
          `${API_URL}/api/resource/QL nhan vien va hang muc/${searchData.data[0].name}`,
          { headers: { Authorization: `token ${API_TOKEN}` } }
        );
        const detailData = await detailRes.json();
        const masterItems =
          detailData.data?.hang_muc_ql?.map((i) => i.hang_muc) || [];

        const logRes = await fetch(
          `${API_URL}/api/resource/CS 5s 10 phut dau ngay?filters=[["ma_nv","=","${employeeCode}"],["date_kt",">=","${days[0].dateStr}"],["date_kt","<=","${days[6].dateStr}"]]&fields=["date_kt","name"]`,
          { headers: { Authorization: `token ${API_TOKEN}` } }
        );
        const logData = await logRes.json();

        let dailyDetails = {};
        await Promise.all(
          (logData.data || []).map(async (log) => {
            const detailLogRes = await fetch(
              `${API_URL}/api/resource/CS 5s 10 phut dau ngay/${log.name}`,
              { headers: { Authorization: `token ${API_TOKEN}` } }
            );
            const dLog = await detailLogRes.json();
            dailyDetails[log.date_kt] = dLog.data?.bang_10_phut?.reduce(
              (acc, curr) => ({ ...acc, [curr.hang_muc]: curr.tinh_trang }),
              {}
            );
          })
        );
        setMatrixData(
          masterItems.map((name) => ({
            name,
            statuses: days.map(
              (d) => dailyDetails[d.dateStr]?.[name] || "pending"
            ),
          }))
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingMatrix(false);
    }
  };

  const fetchChecklistData = async () => {
    if (!employeeCode) return alert("Lỗi: Không xác định được nhân viên!");
    setIsLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/api/resource/QL nhan vien va hang muc?filters=[["ma_nv","=","${employeeCode}"]]`,
        { headers: { Authorization: `token ${API_TOKEN}` } }
      );
      const data = await res.json();
      if (data.data?.[0]) {
        const detail = await fetch(
          `${API_URL}/api/resource/QL nhan vien va hang muc/${data.data[0].name}`,
          { headers: { Authorization: `token ${API_TOKEN}` } }
        );
        const detailData = await detail.json();
        setChecklistItems(
          detailData.data.hang_muc_ql.map((it, idx) => ({
            id: idx,
            hang_muc: it.hang_muc,
            cach_thuc: it.cach_thuc,
            tinh_trang: "",
            error_note: "",
            error_file: null,
          }))
        );
        setReferenceImages(
          detailData.data.table_anh?.map((item) => item.anh) || []
        );
        setView("grading");
      } else {
        alert("Nhân viên này chưa được cấu hình hạng mục 5S!");
      }
    } catch (e) {
      alert(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (checklistItems.some((i) => i.tinh_trang === ""))
      return alert("Vui lòng hoàn thành tất cả hạng mục!");
    setIsLoading(true);
    try {
      const childData = await Promise.all(
        checklistItems.map(async (it) => {
          let imgUrl = null;
          if (it.tinh_trang === "NG" && it.error_file) {
            const fd = new FormData();
            fd.append("image", it.error_file);
            const up = await fetch(UPLOAD_TEMP_URL, {
              method: "POST",
              body: fd,
            });
            const temp = await up.json();
            const cm = await fetch(COMMIT_IMAGE_URL, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ fileName: temp.fileName }),
            });
            const resImg = await cm.json();
            imgUrl = resImg.imagePath;
          }
          return {
            hang_muc: it.hang_muc,
            cach_thuc: it.cach_thuc,
            tinh_trang: it.tinh_trang,
            van_de: it.error_note,
            anh: imgUrl,
          };
        })
      );
      const res = await fetch(
        `${API_URL}/api/resource/CS 5s 10 phut dau ngay`,
        {
          method: "POST",
          headers: {
            Authorization: `token ${API_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ma_nv: employeeCode,
            date_kt: realDate,
            bang_10_phut: childData,
            so_vd: checklistItems.filter((i) => i.tinh_trang === "NG").length,
            trang_thai: "Chờ leader tiếp nhận",
          }),
        }
      );
      if (res.ok) {
        alert("Lưu phiếu thành công!");
        setView("welcome");
      }
    } catch (e) {
      alert(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  // --- RENDERING VIEWS ---
  if (view === "history")
    return (
      <Lichsu10phut
        employeeCode={employeeCode}
        onBack={() => setView("welcome")}
      />
    );
  if (view === "bang_ghi_chep_dao_tao")
    return <BangGhiChepDaoTaoYThuc onBack={() => setView("tieuchuan_menu")} />;

  const quickActions = [
    {
      key: "history",
      onClick: () => setView("history"),
      icon: Icons.History,
      iconClassName: "w-4 h-4 text-orange-500",
      label: "Lịch sử lỗi",
      badgeClassName: "bg-orange-50",
    },
    {
      key: "start",
      onClick: fetchChecklistData,
      icon: Icons.ClipboardCheck,
      iconClassName: "w-7 h-7",
      title: "Bắt đầu ngay",
      primary: true,
    },
    {
      key: "standard",
      onClick: () => setView("tieuchuan_menu"),
      icon: Icons.ClipboardCheck,
      iconClassName: "w-4 h-4 text-blue-500",
      label: "Tiêu chuẩn",
      badgeClassName: "bg-blue-50",
    },
  ];

  const sideActions = quickActions.filter((action) => !action.primary);

  const secondaryActionClassName =
    "bg-white px-2 py-2 rounded-xl border border-slate-200 flex flex-col items-center justify-center gap-1 shadow-sm active:bg-gray-50 transition-colors text-center min-h-[68px]";

  return (
    <div className="min-h-scree flex flex-col font-sans bg-[#f5f5f5]">
      <Header title="Quản lý 10 phút" />

      {view === "welcome" && (
        <div className="p-5 flex flex-col gap-4 overflow-hidden">
          <div className="grid grid-cols-[1fr_1.35fr_1fr] gap-2.5 items-stretch">
            {sideActions.slice(0, 1).map((action) => {
              const Icon = action.icon;

              return (
                <Button
                  key={action.key}
                  type="default"
                  onClick={action.onClick}
                  className={secondaryActionClassName}
                  style={{
                    height: 68,
                    borderRadius: 12,
                    background: "#ffffff",
                    borderColor: "#e2e8f0",
                    color: "#334155",
                  }}
                >
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-lg ${action.badgeClassName}`}
                  >
                    <Icon className={action.iconClassName} />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700 leading-tight">
                    {action.label}
                  </span>
                </Button>
              );
            })}

            <Button
              type="primary"
              onClick={fetchChecklistData}
              className="!flex !h-[68px] !items-center !justify-center !gap-2 !rounded-2xl !px-3 !py-2 text-center !shadow-lg active:scale-[0.98] transition-all"
              style={{
                background: "#1677ff",
                borderColor: "#1677ff",
              }}
            >
              <Icons.ClipboardCheck className="h-5 w-5" />
              <span className="whitespace-nowrap text-[13px] font-black leading-none text-white">
                Bắt đầu ngay
              </span>
            </Button>

            {sideActions.slice(1).map((action) => {
              const Icon = action.icon;

              return (
                <Button
                  key={action.key}
                  type="default"
                  onClick={action.onClick}
                  className={secondaryActionClassName}
                  style={{
                    height: 68,
                    borderRadius: 12,
                    background: "#ffffff",
                    borderColor: "#e2e8f0",
                    color: "#334155",
                  }}
                >
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-lg ${action.badgeClassName}`}
                  >
                    <Icon className={action.iconClassName} />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700 leading-tight">
                    {action.label}
                  </span>
                </Button>
              );
            })}
          </div>
          <div className="flex-1 bg-white p-4 rounded-2xl border overflow-auto min-h-[300px] shadow-sm">
            <h3 className="font-bold text-sm mb-3 text-slate-800 border-b pb-2">
              Theo dõi tuần này
            </h3>
            {isLoadingMatrix ? (
              <div className="text-center py-10 animate-pulse text-xs text-slate-400">
                Đang đồng bộ dữ liệu...
              </div>
            ) : (
              <table className="w-full text-[10px]">
                <thead>
                  <tr className="text-slate-400">
                    <th>Hạng mục</th>
                    {weekDays.map((d) => (
                      <th key={d.dateStr}>{d.dayName}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrixData.map((r) => (
                    <tr key={r.name} className="border-t">
                      <td>{r.name}</td>
                      {r.statuses.map((s, i) => (
                        <td key={i}>
                          <div
                            className={`w-2 h-2 rounded-full mx-auto ${
                              s === "OK"
                                ? "bg-green-500"
                                : s === "NG"
                                ? "bg-red-500"
                                : "bg-gray-100"
                            }`}
                          ></div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {view === "tieuchuan_menu" && (
        <div className="p-5 flex flex-col gap-3">
          <button
            onClick={() => setView("bang_ghi_chep_dao_tao")}
            className="bg-white p-5 rounded-2xl border-l-4 border-l-blue-600 border-slate-200 shadow-sm text-left flex items-center gap-4 active:bg-blue-50 transition-all"
          >
            <div className="bg-blue-100 p-2 rounded-xl text-blue-600">
              <Icons.ClipboardCheck className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <p className="font-black text-slate-800">
                Bảng ghi chép đào tạo ý thức
              </p>
              <p className="text-[10px] text-slate-500 font-medium">
                Theo dõi & đánh giá ý thức 5S nhân viên
              </p>
            </div>
          </button>
          <div className="bg-slate-100 p-10 rounded-2xl border border-dashed border-slate-300 text-center text-xs text-slate-400 font-bold uppercase">
            Các tiêu chuẩn khác đang được cập nhật
          </div>
        </div>
      )}

      {view === "grading" && (
        <div className="flex-1 p-4 pb-24 space-y-3 overflow-y-auto">
          {referenceImages.length > 0 && (
            <div className="bg-white p-3 rounded-2xl border shadow-sm mb-4">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-2">
                Ảnh tham chiếu chuẩn
              </p>
              <div className="grid grid-cols-3 gap-2">
                {referenceImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="aspect-square rounded-lg border overflow-hidden bg-slate-50"
                  >
                    <SecureImage path={img} apiToken={API_TOKEN} />
                  </div>
                ))}
              </div>
            </div>
          )}
          {checklistItems.map((it, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl border-2 transition-all ${
                it.tinh_trang === "OK"
                  ? "bg-green-50 border-green-200"
                  : it.tinh_trang === "NG"
                  ? "bg-red-50 border-red-200"
                  : "bg-white border-slate-100 shadow-sm"
              }`}
            >
              <div className="flex justify-between items-center gap-4">
                {/* 🟢 KHU VỰC ĐÃ SỬA: Bổ sung thẻ <p> hiển thị cach_thuc */}
                <div className="flex-1">
                  <p className="font-bold text-sm text-slate-800">
                    {idx + 1}. {it.hang_muc}
                  </p>
                  {it.cach_thuc && (
                    <p className="text-[11px] text-slate-500 mt-1 italic leading-snug">
                      <span className="font-semibold text-slate-400">
                        Cách thức:{" "}
                      </span>
                      {it.cach_thuc}
                    </p>
                  )}
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => {
                      const n = [...checklistItems];
                      n[idx].tinh_trang = "OK";
                      n[idx].error_note = "";
                      setChecklistItems(n);
                    }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      it.tinh_trang === "OK"
                        ? "bg-green-500 text-white shadow-lg scale-110"
                        : "bg-slate-100 text-slate-300"
                    }`}
                  >
                    <Icons.Check className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      setCurrentErrorItemIndex(idx);
                      setTempErrorNote(it.error_note);
                      setShowErrorModal(true);
                    }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      it.tinh_trang === "NG"
                        ? "bg-red-500 text-white shadow-lg scale-110"
                        : "bg-slate-100 text-slate-300"
                    }`}
                  >
                    <Icons.X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t z-40">
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-xl active:scale-95 transition-all"
            >
              {isLoading ? "ĐANG XỬ LÝ..." : "GỬI KẾT QUẢ NGAY"}
            </button>
          </div>
        </div>
      )}

      {/* MODAL GHI CHÚ LỖI NG */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 animate-in slide-in-from-bottom duration-300">
            <h3 className="font-black text-lg text-slate-800 mb-2">
              Báo cáo hạng mục NG
            </h3>
            <p className="text-xs text-slate-500 mb-4 font-medium">
              Vui lòng mô tả vấn đề và đính kèm ảnh thực tế
            </p>
            <textarea
              className="w-full border-2 border-slate-100 p-3 rounded-2xl mb-4 text-sm focus:border-red-400 outline-none transition-all"
              rows={3}
              placeholder="Mô tả lỗi vi phạm..."
              value={tempErrorNote}
              onChange={(e) => setTempErrorNote(e.target.value)}
            />
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-red-50 file:text-red-700 hover:file:bg-red-100 mb-6"
              onChange={(e) => setTempErrorFile(e.target.files[0])}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowErrorModal(false)}
                className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold active:scale-95 transition-all"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  const n = [...checklistItems];
                  n[currentErrorItemIndex].tinh_trang = "NG";
                  n[currentErrorItemIndex].error_note = tempErrorNote;
                  n[currentErrorItemIndex].error_file = tempErrorFile;
                  setChecklistItems(n);
                  setShowErrorModal(false);
                  setTempErrorNote("");
                  setTempErrorFile(null);
                }}
                className="flex-1 py-3 bg-red-600 text-white rounded-2xl font-black shadow-lg shadow-red-200 active:scale-95 transition-all"
              >
                Xác nhận lỗi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Ql10Phut;
