import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";

const API_BASE = "https://apps.htmp.vn:444";

const Manage = ({ open, onClose, onSuccess, ids = [], loTrinh = "" }) => {
  const getTodayVN = () => {
    return new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
    });
  };

  const emptyForm = {
    bien_so: "",
    loai_xe: "",
    ma_tx: "",
    ho_ten_tx: "",
    tg_bd: "",
    tg_kt: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [tgDieuXe, setTgDieuXe] = useState(() => getTodayVN());

  const [chuyenXeOpt, setChuyenXeOpt] = useState([]);
  const [selectedCX, setSelectedCX] = useState(null);
  const [newCXName, setNewCXName] = useState("");

  const [carOpt, setCarOpt] = useState([]);
  const [driverOpt, setDriverOpt] = useState([]);
  const [selectedCar, setSelectedCar] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState(null);

  const [loadingOptions, setLoadingOptions] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const authHeader = {
    Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
    "Content-Type": "application/json",
  };

  const NoDriver = ["Bfast", "Hồng Thơm", "Taxi", "Xe ôm"];
  const isNoDriver = NoDriver.some(
    (x) => x.toLowerCase() === (form.loai_xe || "").toLowerCase()
  );

  const makeResourceUrl = (doctype, params = {}) => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      query.set(key, typeof value === "string" ? value : JSON.stringify(value));
    });

    return `${API_BASE}/api/resource/${encodeURIComponent(
      doctype
    )}?${query.toString()}`;
  };

  const requestJson = async (url, options = {}) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        ...authHeader,
        ...(options.headers || {}),
      },
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      console.error("API error:", data);
      throw new Error(data?.message || "Lỗi API");
    }

    return data;
  };

  const resetSelection = () => {
    setForm(emptyForm);
    setSelectedCX(null);
    setSelectedCar(null);
    setSelectedDriver(null);
    setNewCXName(loTrinh || "");
  };

  const fetchChuyenXe = async () => {
    const url = makeResourceUrl("Chuyen xe", {
      fields: [
        "name",
        "ten",
        "bien_so",
        "loai_xe",
        "ma_tx",
        "ho_ten_tx",
        "tg_bd",
        "tg_kt",
      ],
      filters: [
        ["ngay", "=", tgDieuXe],
        ["status", "=", "Khởi tạo"],
      ],
    });

    const rs = await requestJson(url);

    return (rs.data || []).map((c) => ({
      value: c.name,
      label: c.ten || c.name,
      data: c,
    }));
  };

  const fetchCar = async () => {
    const url = makeResourceUrl("List car", {
      fields: ["name", "loai_xe"],
      filters: [["trang_thai", "=", "Free"]],
    });

    const rs = await requestJson(url);

    return (rs.data || []).map((c) => ({
      value: c.name,
      label: c.name,
      data: c,
    }));
  };

  const fetchDriver = async () => {
    const url = makeResourceUrl("List driver", {
      fields: ["name", "ho_ten"],
      filters: [["trang_thai", "=", "Free"]],
    });

    const rs = await requestJson(url);

    return (rs.data || []).map((d) => ({
      value: d.name,
      label: d.ho_ten ? `${d.name} - ${d.ho_ten}` : d.name,
      data: d,
    }));
  };

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    const loadOptions = async () => {
      setLoadingOptions(true);
      resetSelection();

      try {
        const [chuyenXeOptions, carOptions, driverOptions] = await Promise.all([
          fetchChuyenXe(),
          fetchCar(),
          fetchDriver(),
        ]);

        if (cancelled) return;

        setChuyenXeOpt(chuyenXeOptions);
        setCarOpt(carOptions);
        setDriverOpt(driverOptions);
      } catch (err) {
        if (!cancelled) {
          console.error("Lỗi load dữ liệu điều xe:", err);
          toast.error("Không tải được dữ liệu điều xe");
        }
      } finally {
        if (!cancelled) {
          setLoadingOptions(false);
        }
      }
    };

    loadOptions();

    return () => {
      cancelled = true;
    };
  }, [open, tgDieuXe, loTrinh]);

  const handleSelectChuyenXe = (selected) => {
    setSelectedCX(selected);

    if (selected?.data) {
      const data = selected.data;

      setNewCXName("");

      setForm({
        bien_so: data.bien_so || "",
        loai_xe: data.loai_xe || "",
        ma_tx: data.ma_tx || "",
        ho_ten_tx: data.ho_ten_tx || "",
        tg_bd: data.tg_bd || "",
        tg_kt: data.tg_kt || "",
      });

      setSelectedCar({
        value: data.bien_so || "",
        label: data.bien_so || "",
        data: {
          name: data.bien_so || "",
          loai_xe: data.loai_xe || "",
        },
      });

      setSelectedDriver({
        value: data.ma_tx || "",
        label: data.ho_ten_tx
          ? `${data.ma_tx} - ${data.ho_ten_tx}`
          : data.ma_tx || "",
        data: {
          name: data.ma_tx || "",
          ho_ten: data.ho_ten_tx || "",
        },
      });

      return;
    }

    resetSelection();
  };

  const handleSelectCar = (selected) => {
    const loaiXe = selected?.data?.loai_xe || "";
    const isKhongCanTaiXe = ["bfast", "hồng thơm", "taxi", "xe ôm"].includes(
      loaiXe.toLowerCase()
    );
    setSelectedCar(selected);

    setForm((prev) => ({
      ...prev,
      bien_so: selected?.data?.name || "",
      loai_xe: loaiXe,
      ...(isKhongCanTaiXe
        ? {
            ma_tx: "",
            ho_ten_tx: "",
          }
        : {}),
    }));

    if (isKhongCanTaiXe) {
      setSelectedDriver(null);
    }
  };

  const handleSelectDriver = (selected) => {
    setSelectedDriver(selected);

    setForm((prev) => ({
      ...prev,
      ma_tx: selected?.data?.name || "",
      ho_ten_tx: selected?.data?.ho_ten || "",
    }));
  };

  const handleSubmit = async () => {
    if (submitting) return;

    if (!Array.isArray(ids) || ids.length === 0) {
      toast.error("Không có yêu cầu!");
      return;
    }

    if (!form.bien_so) {
      toast.error("Chọn xe!");
      return;
    }

    if (!form.ma_tx && !isNoDriver) {
      toast.error("Chọn tài xế!");
      return;
    }

    if (!selectedCX && !newCXName.trim()) {
      toast.error("Nhập tên chuyến mới hoặc chọn chuyến có sẵn!");
      return;
    }

    if (!form.tg_bd || !form.tg_kt) {
      toast.error("Nhập thời gian bắt đầu và kết thúc dự kiến");
      return;
    }

    const body = {
      bien_so: form.bien_so,
      loai_xe: form.loai_xe,
      ma_tx: form.ma_tx,
      ho_ten_tx: form.ho_ten_tx,
      tg_bd: form.tg_bd,
      tg_kt: form.tg_kt,
      ngay: tgDieuXe,
      ten_chuyen: selectedCX ? "" : newCXName.trim(),
      yeu_cau: ids.map((id) => ({
        link: id,
      })),
    };

    if (selectedCX?.value) {
      body.chuyen_xe = selectedCX.value;
    }

    try {
      setSubmitting(true);

      await requestJson(
        `${API_BASE}/api/method/ql_cong_viec_htmp.api.dieuxe.assign_dieu_xe`,
        {
          method: "POST",
          body: JSON.stringify(body),
        }
      );
      toast.success("Điều xe thành công!");

      if (onSuccess) {
        onSuccess();
      } else {
        onClose?.();
      }
    } catch (err) {
      console.error("Lỗi xử lý điều xe:", err);
      toast.error("Lỗi xử lý điều xe");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-2"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-2xl bg-white shadow-lg max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-gradient-to-r from-emerald-500 to-sky-500 px-6 py-4 text-white">
          <h2 className="text-xl font-bold">Điều xe</h2>

          <button
            onClick={onClose}
            className="rounded-lg px-3 py-1 text-white hover:bg-white/20"
          >
            ✕
          </button>
        </div>

        <div className="p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col">
              <label className="mb-1 text-sm font-semibold">Ngày điều xe</label>
              <input
                type="date"
                value={tgDieuXe}
                onChange={(e) => setTgDieuXe(e.target.value)}
                className="rounded border p-2"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 text-sm font-semibold">
                Chuyến có sẵn
              </label>
              <Select
                options={chuyenXeOpt}
                value={selectedCX}
                isClearable
                isLoading={loadingOptions}
                placeholder="Chọn chuyến có sẵn"
                onChange={handleSelectChuyenXe}
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 text-sm font-semibold">Biển số</label>
              <Select
                options={carOpt}
                value={selectedCar}
                isDisabled={!!selectedCX}
                isLoading={loadingOptions}
                isClearable
                placeholder="Chọn xe"
                onChange={handleSelectCar}
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 text-sm font-semibold">Loại xe</label>
              <input
                value={form.loai_xe}
                readOnly
                className="rounded border bg-slate-50 p-2"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 text-sm font-semibold">Tài xế</label>
              <Select
                options={driverOpt}
                value={selectedDriver}
                isDisabled={!!selectedCX}
                isLoading={loadingOptions}
                isClearable
                placeholder="Chọn tài xế"
                onChange={handleSelectDriver}
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 text-sm font-semibold">
                Họ tên tài xế
              </label>
              <input
                value={form.ho_ten_tx}
                readOnly
                className="rounded border bg-slate-50 p-2"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 text-sm font-semibold">TG bắt đầu</label>
              <input
                type="datetime-local"
                value={form.tg_bd}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    tg_bd: e.target.value,
                  }))
                }
                className="rounded border p-2"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 text-sm font-semibold">
                TG kết thúc dự kiến
              </label>
              <input
                type="datetime-local"
                value={form.tg_kt}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    tg_kt: e.target.value,
                  }))
                }
                className="rounded border p-2"
              />
            </div>

            <div className="flex flex-col md:col-span-2">
              <label className="mb-1 text-sm font-semibold">
                Tên chuyến mới
              </label>
              <input
                placeholder="Nhập tên chuyến mới nếu không chọn chuyến có sẵn"
                value={newCXName}
                onChange={(e) => setNewCXName(e.target.value)}
                className="rounded border p-2"
                disabled={!!selectedCX}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-3 border-t p-4">
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className={`rounded px-4 py-2 text-white ${
              submitting ? "bg-blue-300" : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            {submitting ? "Đang xử lý..." : "Xác nhận"}
          </button>

          <button
            onClick={onClose}
            disabled={submitting}
            className="rounded bg-red-500 px-4 py-2 text-white hover:bg-red-600"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default Manage;
