import { useState, useEffect, useMemo } from "react";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";
import { toast } from "react-toastify";

const ChitietKz = ({ name, onClose }) => {
  const [data, setData] = useState(null);
  const [user, setUser] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const canApproveBP = (rank) => {
    const chucVu = user?.chuc_danh?.toLowerCase();
    const phongBan = user?.phong_ban?.toLowerCase();

    const allowAB = [
      "nhân viên cấp cao",
      "giám sát",
      "giám sát cấp cao",
      "trưởng phòng",
      "phó phòng",
      "trưởng phòng cấp cao",
    ];

    const allowChucVu = ["trưởng phòng", "phó phòng", "trưởng phòng cấp cao"];

    if (["A", "B"].includes(rank?.toUpperCase())) {
      if (
        phongBan === "pc & logistics" &&
        chucVu?.includes("nhân viên cấp cao")
      )
        return true;

      return allowAB.some((v) => chucVu?.includes(v));
    }

    return allowChucVu.some((v) => chucVu?.includes(v));
  };

  const isTruongBP = canApproveBP(data?.rank);

  const isRS = user?.chuc_danh?.toUpperCase() === "PHÓ GIÁM ĐỐC";

  const isKaizen = useMemo(() => {
    if (!user) return false;

    return (
      user.phong_ban?.toLowerCase().includes("cải tiến") &&
      user.chuc_danh?.toLowerCase().includes("trưởng phòng")
    );
  }, [user]);

  const fetchData = async () => {
    const response = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen/${name}`,
      {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      }
    );
    const result = await response.json();
    setData(result.data);
  };
  useEffect(() => {
    if (name) fetchData();
  }, [name]);

  const formatCurrency = (value) => {
    if (!value) return "0";
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const getFrappeDateTime = () => {
    const now = new Date();

    const pad = (n) => n.toString().padStart(2, "0");

    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(
      now.getSeconds()
    )}`;
  };

  const handleApproveBP = async (
    name,
    value,
    total,
    rank = "",
    reason = ""
  ) => {
    const chucVu = user?.chuc_danh?.toLowerCase();
    const phongBan = user?.phong_ban?.toLowerCase();

    const notAllowRanks = ["C", "D", "E", "SD", "SE", "SA", "SB", "SC"];
    const allowAB = [
      "nhân viên cấp cao",
      "giám sát",
      "giám sát cấp cao",
      "trưởng phòng",
      "phó phòng",
      "trưởng phòng cấp cao",
    ];
    const allowChucVu = ["trưởng phòng", "phó phòng", "trưởng phòng cấp cao"];

    if ((value === "Duyệt" || value === "Trả lại") && !canApproveBP(rank)) {
      toast.warning("Bạn không đủ quyền để thực hiện thao tác này");
      return;
    }

    if (value === "Duyệt" && ["A", "B"].includes(rank?.toUpperCase())) {
      if (
        phongBan === "pc & logistics" &&
        chucVu?.includes("nhân viên cấp cao")
      ) {
      } else if (!allowAB.some((v) => chucVu?.includes(v))) {
        toast.warning("Bạn không đủ chức vụ để duyệt rank A,B");
        return;
      }
    }

    if (
      value === "Duyệt" &&
      notAllowRanks.includes(rank?.toUpperCase()) &&
      !allowChucVu.some((v) => chucVu?.includes(v))
    ) {
      toast.warning("Bạn không đủ chức vụ để duyệt hạng mục này");
      return;
    }
    try {
      const bodyData = {
        tp_duyet: value,
        approver: user.ho_va_ten,
      };
      if (value === "Duyệt") {
        bodyData["tbp_date"] = getFrappeDateTime();
        if (total > 22) {
          bodyData["rs_duyet"] = "Chờ duyệt";
        } else {
          bodyData["kz_duyet"] = "Chờ duyệt";
        }
      } else if (value === "Trả lại") {
        if (!reason || reason.trim() === "") {
          toast.warn("Không có lý do, hủy trả lại.");
          return;
        }
        bodyData.reason = reason;
      }
      const postData = await fetch(
        `https://apps.htmp.vn:444/api/resource/Kaizen/${name}`,
        {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(bodyData),
        }
      );
      if (postData.ok) {
        toast.success(`Phê duyệt thành công !`);
        await fetchData();
        onClose();
      } else {
        toast.error(`Có lỗi khi phê duyệt`);
      }
    } catch (error) {
      toast.error(`Lỗi kết nối: ${error.message}`);
    }
  };

  const getNowVN = () => {
    const now = new Date();
    const vnTime = new Date(
      now.toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" })
    );
    return vnTime.toISOString().slice(0, 19);
  };

  const handleApproveRS = async (name, value, reason = "") => {
    if (
      (value === "Duyệt" || value === "Trả lại") &&
      user.chuc_danh?.toUpperCase() !== "PHÓ GIÁM ĐỐC"
    ) {
      toast.error("Chỉ Phó Giám Đốc mới được thực hiện");
      return;
    }

    const bodyData = {
      rs: user.ho_va_ten,
      kz_date: getNowVN(),
    };

    if (value === "Duyệt") {
      bodyData["rs_duyet"] = "Duyệt";
      bodyData["kz_duyet"] = "Chờ duyệt";
    } else if (value === "Trả lại") {
      if (!reason || reason.trim() === "") {
        toast.warn("Không có lý do, hủy trả lại.");
        return;
      }
      bodyData.reason = reason;
      bodyData["rs_duyet"] = "";
      bodyData["tp_duyet"] = "Trả lại";
      bodyData["kz_duyet"] = "Trả lại";
    }
    const postData = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen/${name}`,
      {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bodyData),
      }
    );
    if (postData.ok) {
      toast.success(`Phê duyệt thành công !`);
      await fetchData();
      onClose();
    }
  };

  const handleApproveKZ = async (name, action) => {
    if (
      (action === "Duyệt" || action === "Trả lại") &&
      (user.phong_ban?.toLowerCase().includes("cải tiến") !== true ||
        user.chuc_danh?.toLowerCase().includes("trưởng phòng") !== true)
    ) {
      toast.error("Chỉ Trưởng phòng Kaizen được thực hiện");
      return;
    }

    let reason = "";
    if (action === "Trả lại") {
      reason = prompt("Nhập lý do trả lại:");
      if (!reason || reason.trim() === "") {
        toast.warn("Không có lý do, hủy thao tác.");
        return;
      }
    }

    let updatePayload = {};

    if (action === "Duyệt") {
      updatePayload = {
        kaizen: user.ho_va_ten,
        kz_duyet: "Duyệt",
        kz_date: getNowVN(),
      };
    } else if (action === "Trả lại") {
      updatePayload = {
        Approver: "",
        tp_duyet: "Trả lại",
        rs_duyet: "",
        kz_duyet: "Trả lại",
        check: "NG",
        reason,
        kz_date: getNowVN(),
      };
    }

    const res = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen/${name}`,
      {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatePayload),
      }
    );

    if (res.ok) {
      toast.success(`${action} thành công!`);
      await fetchData();
      onClose();
    } else {
      toast.error("Có lỗi khi phê duyệt");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white p-4 rounded-lg max-w-7xl w-full relative overflow-y-auto max-h-[90vh]">
        <button
          className="absolute top-2 right-2 text-xl z-50"
          onClick={onClose}
        >
          ✖
        </button>

        <div className="relative border rounded-lg p-4 mb-8">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4 text-lg font-semibold text-gray-700">
            Thông tin & nội dung cải tiến
          </div>
          <div className="px-2 ">
            <strong className="text-2xl font-semibold text-red-600">
              Chủ đề: {data?.chu_de}
            </strong>
          </div>
          <div className="grid grid-cols-5 p-2 ">
            <div>
              <strong>Ngày:</strong> {data?.ngay}
            </div>

            <div>
              <strong>Họ tên:</strong> {data?.ho_ten}
            </div>
            <div>
              <strong>Bộ phận:</strong> {data?.bo_phan}
            </div>

            <div>
              <strong>BP được áp dụng:</strong> {data?.vi_tri}
            </div>
            <div>
              <strong>Mã khuôn/Vị trí:</strong> {data?.ma_khuon}
            </div>
            <div>
              <strong>Mã NV:</strong> {data?.ma_nv}
            </div>
            <div>
              <strong>Chức danh:</strong> {data?.chuc_danh}
            </div>
            <div>
              <strong>Phòng ban:</strong> {data?.phong_ban}
            </div>

            <div>
              <strong>Nhân rộng:</strong> {data?.nhan_rong}
            </div>
            <div>
              <strong>Mã SP/Mã NVL:</strong> {data?.ma_sp}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="grid grid-cols-2 gap-1 border rounded-md relative">
              {/* Label trên border */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-3 font-semibold text-gray-700 text">
                Trước cải tiến
              </div>
              {data?.anh_truoc ? (
                <div className="text-center mt-4">
                  <p>
                    <strong>Ảnh trước:</strong>
                  </p>
                  <Zoom>
                    <img
                      src={`https://apps.htmp.vn:445${data?.anh_truoc}`}
                      className="h-40 mx-auto object-contain"
                    />
                  </Zoom>
                </div>
              ) : (
                <div className="text-center mt-4">
                  <p>
                    <strong>Ảnh trước:</strong>
                  </p>
                  <div className="text-center h-40 flex items-center justify-center border border-dashed border-gray-400">
                    <span className="text-gray-400 italic">
                      Không có ảnh trước
                    </span>
                  </div>
                </div>
              )}
              <div className="mt-4 ">
                <div className="mb-8">
                  <strong className="underline">Vấn đề:</strong>
                  <div style={{ whiteSpace: "pre-line" }}>{data?.van_de}</div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1 border rounded-md relative">
              {/* Label trên border */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-3 font-semibold text-gray-700 text">
                Sau cải tiến
              </div>
              {data?.anh_sau ? (
                <div className="text-center mt-4">
                  <p>
                    <strong>Ảnh sau:</strong>
                  </p>
                  <Zoom>
                    <img
                      src={`https://apps.htmp.vn:445${data?.anh_sau}`}
                      className="h-40 mx-auto object-contain"
                    />
                  </Zoom>
                </div>
              ) : (
                <div className="text-center mt-4">
                  <p>
                    <strong>Ảnh sau:</strong>
                  </p>
                  <div className="text-center h-40 flex items-center justify-center border border-dashed border-gray-400">
                    <span className="text-gray-400 italic">
                      Không có ảnh sau
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-4">
                <div className="mb-8">
                  <strong className="underline">Giải pháp:</strong>{" "}
                  <div style={{ whiteSpace: "pre-line" }}>
                    {data?.giai_phap}
                  </div>
                </div>
              </div>
            </div>
            <div>
              <strong className="underline">Hạng mục:</strong> {data?.hieu_qua}
            </div>
          </div>
        </div>

        <div className="relative border rounded-lg p-4 mb-8">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4 text-lg font-semibold text-gray-700">
            Lợi ích
          </div>
          <div className="grid grid-cols-4 mb-4">
            <div>
              <strong className="underline">Giảm nhân sự:</strong>{" "}
              {data?.giam_nhan_su}
            </div>
            <div>
              <strong className="underline">Giảm chi phí (vnđ):</strong>{" "}
              {formatCurrency(data?.giam_chi_phi)}
            </div>
            <div>
              <strong className="underline">Giảm thời gian (h):</strong>{" "}
              {data?.giam_time}
            </div>
            <div>
              <strong className="underline">Giảm diện tích (m2):</strong>{" "}
              {data?.giam_dien_tich}
            </div>
            <div className="col-span-3">
              <strong className="underline">Lợi ích khác:</strong>
              <div style={{ whiteSpace: "pre-line" }}>{data?.loi_ich}</div>
            </div>
            <div className="">
              <strong className="underline">Chi phí đầu tư:</strong>{" "}
              {formatCurrency(data?.dau_tu)}
            </div>
          </div>
        </div>
        <div className="relative border rounded-lg p-4 mb-">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4 text-lg font-semibold text-gray-700">
            Phê duyệt
          </div>
          <div className="grid grid-cols-6 mt-4">
            <div>Ý tưởng: {data?.y_tuong}</div>
            <div>Chi phí: {data?.chi_phi}</div>
            <div>Nhân sự: {data?.nhan_su}</div>

            <div>Sáng tạo: {data?.sang_tao}</div>
            <div>Nỗ lực: {data?.no_luc}</div>
            <div>Phạm vi: {data?.pham_vi}</div>
          </div>

          <div className="grid grid-cols-4 text-blue-600  font-bold mt-4">
            <div className="font-bold">Trưởng BP: {data?.truong_bp_check}</div>

            <div className="font-bold">Tổng điểm: {data?.total}</div>

            <div className="font-bold">Rank: {data?.rank}</div>
            <div className="">
              <div>Phê duyệt: {data?.approver}</div>
              {data?.rs && (
                <div className="text-blue-600 font-bold mt-2">
                  Phê duyệt: {data.rs}
                </div>
              )}
            </div>
          </div>
          {data && (
            <div className="flex justify-center gap-4 mt-6">
              {/* ====== Trưởng BP ====== */}
              {(data.tp_duyet === "Chờ duyệt" || data.tp_duyet === "Trả lại") &&
                isTruongBP && (
                  <>
                    <button
                      onClick={() =>
                        handleApproveBP(
                          data.name,
                          "Duyệt",
                          data.total,
                          data.rank
                        )
                      }
                      className="bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-2 rounded"
                    >
                      Duyệt (BP)
                    </button>

                    <button
                      onClick={() => {
                        const reason = prompt("Nhập lý do trả lại:");
                        if (reason)
                          handleApproveBP(
                            data.name,
                            "Trả lại",
                            data.total,
                            data.rank,
                            reason
                          );
                      }}
                      className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-2 rounded"
                    >
                      Trả lại (BP)
                    </button>
                  </>
                )}

              {/* ====== RankS ====== */}
              {data.rs_duyet === "Chờ duyệt" && isRS && (
                <>
                  <button
                    onClick={() => handleApproveRS(data.name, "Duyệt")}
                    className="bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-2 rounded"
                  >
                    Duyệt (RS)
                  </button>

                  <button
                    onClick={() => {
                      const reason = prompt("Nhập lý do trả lại:");
                      if (reason) handleApproveRS(data.name, "Trả lại", reason);
                    }}
                    className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-2 rounded"
                  >
                    Trả lại (RS)
                  </button>
                </>
              )}

              {/* ====== Kaizen ====== */}
              {data.kz_duyet === "Chờ duyệt" && isKaizen && (
                <>
                  <button
                    onClick={() => handleApproveKZ(data.name, "Duyệt")}
                    className="bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-2 rounded"
                  >
                    Kiểm tra (KZ)
                  </button>

                  <button
                    onClick={() => handleApproveKZ(data.name, "Trả lại")}
                    className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-2 rounded"
                  >
                    Trả lại (KZ)
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChitietKz;
