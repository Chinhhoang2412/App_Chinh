import React, { useEffect, useRef, useState } from "react";
import FormGoiKho from "../../Form/FormGoiKho";
import { toast } from "react-toastify";

const Menu = ({ isOpen, onClose, data, position, onSuccess }) => {
  const menuRef = useRef(null);
  const { may, loai_thung, ma_nhua, name, child_name } = data;
  const [showFormGoiKho, setShowFormGoiKho] = useState(false);
  const [showNhapCav, setShowNhapCav] = useState(false);
  const [ck, setCk] = useState("");
  const [cav, setCav] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  if (!isOpen || !data || !position) return null;

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const apiUrl =
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.filekhsx.update_edit_file";
      const response = await fetch(apiUrl, {
        method: "POST", // đổi PUT -> POST nếu API bạn dùng @frappe.whitelist() mặc định dùng POST
        headers: {
          "Content-Type": "application/json",
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
        body: JSON.stringify({
          name: name,
          child_name: child_name,
          cav_tt: cav,
          chu_ky_tt: ck,
        }),
      });

      if (!response.ok) throw new Error("Lỗi cập nhật dữ liệu");

      toast.success("Lưu thành công");
      onClose();
      onSuccess();
    } catch (err) {
      toast.error("Lỗi khi lưu dữ liệu");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const closeDialog = () => {
    setShowFormGoiKho(false); // đóng FormGoiKho
    onClose(); // đóng luôn popup nếu muốn
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl p-4 shadow-lg  " ref={menuRef}>
        <div className="p-2 bg-yellow-200 mb-5 rounded-md text-center font-bold">
          {may}
        </div>
        {!showFormGoiKho && !showNhapCav && (
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => {
                setShowFormGoiKho(true);
                setShowNhapCav(false);
              }}
              className="p-3 rounded text-white bg-blue-500 hover:bg-blue-600"
            >
              Gọi kho
            </button>
            <button
              onClick={() => {
                setShowNhapCav(true);
                setShowFormGoiKho(false);
              }}
              className="p-3 rounded text-white bg-blue-500 hover:bg-blue-600"
            >
              Nhập chu kỳ, cav thực tế
            </button>
          </div>
        )}
        {showFormGoiKho && (
          <div className="mt-4">
            <FormGoiKho
              data={{
                loai_thung: loai_thung,
                ma_nhua: ma_nhua,
              }}
              buttonLabel={parseInt(may)}
              user={user}
              closeDialog={closeDialog}
            />
          </div>
        )}

        {showNhapCav && (
          <div className="mt-4 space-y-3">
            <div>
              <label className="block font-semibold mb-1">Chu kỳ thực tế</label>
              <input
                type="text"
                value={ck}
                onChange={(e) => setCk(e.target.value)}
                placeholder="Nhập chu kỳ thực tế"
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Cav thực tế</label>
              <input
                type="number"
                value={cav}
                onChange={(e) => setCav(e.target.value)}
                placeholder="Nhập cav thực tế"
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <button
              disabled={isLoading}
              onClick={fetchData}
              className="w-full text-center p-2 text-white rounded-md bg-blue-500"
            >
              {isLoading ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu;
