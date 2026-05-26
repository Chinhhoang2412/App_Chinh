import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";

const Manage = ({ open, onClose, onSuccess, ids = [], loTrinh = "" }) => {
  if (!open) return null;

  const [form, setForm] = useState({
    bien_so: "",
    loai_xe: "",
    ma_tx: "",
    ho_ten_tx: "",
  });

  const getTodayVN = () => {
    const now = new Date();
    const vnOffset = 7 * 60;
    const localOffset = now.getTimezoneOffset();
    const vnTime = new Date(now.getTime() + (vnOffset + localOffset) * 60000);
    return vnTime.toISOString().slice(0, 10);
  };

  const [tgDieuXe, setTgDieuXe] = useState(getTodayVN());

  const [chuyenXeOpt, setChuyenXeOpt] = useState([]);
  const [selectedCX, setSelectedCX] = useState(null);
  const [newCXName, setNewCXName] = useState("");

  const [carOpt, setCarOpt] = useState([]);
  const [driverOpt, setDriverOpt] = useState([]);
  const [selectedCar, setSelectedCar] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState(null);

  const authHeader = {
    Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
    "Content-Type": "application/json",
  };

  const fetchChuyenXe = async () => {
    try {
      const today = new Date().toISOString().split("T")[0];

      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Chuyen xe?fields=["name","ten","bien_so", "loai_xe", "ma_tx", "ho_ten_tx"]&filters=[["ngay","=","${tgDieuXe}"]]`,
        { headers: authHeader }
      );
      const rs = await res.json();

      setChuyenXeOpt(
        (rs.data || []).map((c) => ({
          value: c.name,
          label: c.ten || c.name,
          data: c,
        }))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCar = async () => {
    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/List car?fields=["name","loai_xe"]&filters=[["trang_thai","=","Free"]]`,
        { headers: authHeader }
      );
      const rs = await res.json();

      setCarOpt(
        (rs.data || []).map((c) => ({
          value: c.name,
          label: c.name,
          data: c,
        }))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDriver = async () => {
    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/List driver?fields=["name","ho_ten"]&filters=[["trang_thai","=","Free"]]`,
        { headers: authHeader }
      );
      const rs = await res.json();

      setDriverOpt(
        (rs.data || []).map((d) => ({
          value: d.name,
          label: d.name,
          data: d,
        }))
      );
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (open && loTrinh) {
      setNewCXName(loTrinh);
      fetchChuyenXe();
      fetchCar();
      fetchDriver();
    }
  }, [open, tgDieuXe, loTrinh]);

  // ================= SUBMIT =================
  const handleSubmit = async () => {
    try {
      if (ids.length === 0) return toast.error("Không có yêu cầu!");
      if (!form.bien_so) return toast.error("Chọn xe!");
      if (!form.ma_tx) return toast.error("Chọn tài xế!");

      const body = {
        bien_so: form.bien_so,
        loai_xe: form.loai_xe,
        ma_tx: form.ma_tx,
        ho_ten_tx: form.ho_ten_tx,
        ngay: tgDieuXe,
        chuyen_xe: selectedCX?.value,
        ten_chuyen: newCXName,
        yeu_cau: ids.map((id) => ({
          link: id,
        })),
      };

      const res = await fetch(
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.dieuxe.assign_dieu_xe",
        {
          method: "POST",
          headers: authHeader,
          body: JSON.stringify(body),
        }
      );

      if (!res.ok) throw new Error();

      toast.success("Điều xe thành công!");
      if (onSuccess) {
        onSuccess();
      } else {
        onClose();
      }
    } catch (err) {
      console.error(err);
      toast.error("Lỗi xử lý");
    }
  };

  // ================= UI =================
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40  overflow-y-auto p-2"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-white rounded-2xl shadow-lg max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex justify-between items-center bg-gradient-to-r from-emerald-500 to-sky-500 px-6 py-4 text-white">
          <h2 className="text-xl font-bold">Điều xe</h2>
        </div>

        {/* CONTENT */}
        <div className="p-2">
          {/* FORM */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col">
              <label className="text-sm font-semibold">Ngày điều xe</label>
              <input
                type="date"
                value={tgDieuXe}
                onChange={(e) => setTgDieuXe(e.target.value)}
                className="border p-2 rounded"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-semibold">Chuyến có sẵn</label>
              <Select
                options={chuyenXeOpt}
                value={selectedCX}
                isClearable
                placeholder="Chọn chuyến có sẵn"
                onChange={(s) => {
                  setSelectedCX(s);

                  if (s?.data) {
                    setNewCXName("");
                    setForm({
                      bien_so: s.data.bien_so || "",
                      loai_xe: s.data.loai_xe || "",
                      ma_tx: s.data.ma_tx || "",
                      ho_ten_tx: s.data.ho_ten_tx || "",
                    });

                    setSelectedCar({
                      value: s.data.bien_so,
                      label: s.data.bien_so,
                      data: {
                        name: s.data.bien_so,
                        loai_xe: s.data.loai_xe,
                      },
                    });

                    setSelectedDriver({
                      value: s.data.ma_tx,
                      label: s.data.ma_tx,
                      data: {
                        name: s.data.ma_tx,
                        ho_ten: s.data.ho_ten_tx,
                      },
                    });
                  } else {
                    // 🔥 CLEAR → reset lại form
                    setNewCXName(loTrinh);
                    setForm({
                      bien_so: "",
                      loai_xe: "",
                      ma_tx: "",
                      ho_ten_tx: "",
                    });
                    setSelectedCar(null);
                    setSelectedDriver(null);
                  }
                }}
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-semibold">Biển số</label>
              <Select
                options={carOpt}
                value={selectedCar}
                isDisabled={!!selectedCX}
                placeholder="Chọn xe"
                onChange={(s) => {
                  setSelectedCar(s);

                  setForm((p) => ({
                    ...p,
                    bien_so: s?.data?.name,
                    loai_xe: s?.data?.loai_xe,
                  }));
                }}
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-semibold">Loại xe</label>
              <input value={form.loai_xe} readOnly className="border p-2" />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-semibold">Tài xế</label>
              <Select
                options={driverOpt}
                value={selectedDriver}
                isDisabled={!!selectedCX}
                placeholder="Chọn tài xế"
                onChange={(s) => {
                  setSelectedDriver(s);

                  setForm((p) => ({
                    ...p,
                    ma_tx: s?.data?.name,
                    ho_ten_tx: s?.data?.ho_ten,
                  }));
                }}
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-semibold">Họ tên tài xế</label>
              <input value={form.ho_ten_tx} readOnly className="border p-2" />
            </div>

            <div className="flex flex-col md:col-span-2">
              <label className="text-sm font-semibold">
                Tên chuyến mới (nếu có)
              </label>
              <input
                placeholder="Chuyến mới"
                value={newCXName}
                onChange={(e) => setNewCXName(e.target.value)}
                className="border p-2 md:col-span-2"
                disabled={!!selectedCX}
              />
            </div>
          </div>
        </div>
        <div className="flex justify-center p-2 gap-2">
          <button
            onClick={handleSubmit}
            className="bg-blue-500 text-white px-3 py-1 rounded"
          >
            Xác nhận
          </button>
          <button
            onClick={onClose}
            className="bg-red-500 text-white px-3 py-1 rounded"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default Manage;
