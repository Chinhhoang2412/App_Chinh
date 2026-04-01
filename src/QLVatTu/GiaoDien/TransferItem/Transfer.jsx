import React, { useState } from "react";
import { toast } from "react-toastify";
import { searchVitri, searchMaHH } from "../../../Utils/Search";

const Transfer = ({ onSuccess, onClose }) => {
  const [vitri, setVitri] = useState("");
  const [maOld, setMaOld] = useState("");
  const [maNew, setMaNew] = useState("");
  const [qty, setQty] = useState("");
  const [suggestVitri, setSuggestVitri] = useState([]);
  const [suggestOld, setSuggestOld] = useState([]);
  const [suggestNew, setSuggestNew] = useState([]);
  const [showSuggestVitri, setShowSuggestVitri] = useState(false);
  const [showSuggestOld, setShowSuggestOld] = useState(false);
  const [showSuggestNew, setShowSuggestNew] = useState(false);

  const searchVT = async (txt) => {
    if (!txt.trim()) {
      setSuggestVitri([]);
      setShowSuggestVitri(false);
      return;
    }

    const result = await searchVitri(txt);
    setSuggestVitri(result);
    setShowSuggestVitri(true);
  };

  const searchOld = async (txt) => {
    if (!txt.trim()) {
      setSuggestOld([]);
      setShowSuggestOld(false);
      return;
    }

    const result = await searchMaHH(txt);
    setSuggestOld(result);
    setShowSuggestOld(true);
  };

  const searchNew = async (txt) => {
    if (!txt.trim()) {
      setSuggestNew([]);
      setShowSuggestNew(false);
      return;
    }

    const result = await searchMaHH(txt);
    setSuggestNew(result);
    setShowSuggestNew(true);
  };

  const transfer = async () => {
    if (!vitri || !maOld || !maNew || !qty) {
      toast.error("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    try {
      const apiUrl =
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getvattu.transfer_item";
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          location: vitri,
          old: maOld,
          new: maNew,
          qty: Number(qty),
        }),
      });

      if (response.ok) {
        toast.success("Điều chuyển thành công!");
        if (onSuccess) onSuccess();
        if (onClose) onClose();
      } else {
        toast.error("Có lỗi xảy ra khi điều chuyển!");
      }
    } catch (error) {
      toast.error("Lỗi kết nối đến máy chủ!");
      console.error("Transfer error:", error);
    }
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
      <div className="bg-white w-96 p-6 rounded-md shadow-lg">
        <div className="text-xl font-bold mb-4 text-center">
          Chuyển mã vật tư
        </div>

        <div className="relative mb-4">
          <label className="block font-medium mb-1">Vị trí</label>

          <input
            value={vitri}
            onChange={(e) => {
              const value = e.target.value;
              setVitri(value);
              searchVT(value);
            }}
            className="border p-2 w-full"
            placeholder="Nhập vị trí"
          />

          {showSuggestVitri && suggestVitri.length > 0 && (
            <div className="absolute bg-white border w-full max-h-60 overflow-auto z-50">
              {suggestVitri.map((item, index) => (
                <div
                  key={index}
                  className="p-2 hover:bg-gray-200 cursor-pointer"
                  onMouseDown={() => {
                    setVitri(item);
                    setShowSuggestVitri(false);
                  }}
                >
                  {item}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mã cũ */}

        <div className="relative mb-4">
          <label className="block font-medium mb-1">Mã cũ</label>

          <input
            value={maOld}
            onChange={(e) => {
              const value = e.target.value;
              setMaOld(value);
              searchOld(value);
            }}
            className="border p-2 w-full"
            placeholder="Nhập mã cũ"
          />

          {showSuggestOld && suggestOld.length > 0 && (
            <div className="absolute bg-white border w-full max-h-60 overflow-auto z-50">
              {suggestOld.map((item, index) => (
                <div
                  key={index}
                  className="p-2 hover:bg-gray-200 cursor-pointer"
                  onMouseDown={() => {
                    setMaOld(item.ma);
                    setShowSuggestOld(false);
                  }}
                >
                  {item.ma}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mã mới */}

        <div className="relative mb-4">
          <label className="block font-medium mb-1">Mã mới</label>

          <input
            value={maNew}
            onChange={(e) => {
              const value = e.target.value;
              setMaNew(value);
              searchNew(value);
            }}
            className="border p-2 w-full"
            placeholder="Nhập mã mới"
          />

          {showSuggestNew && suggestNew.length > 0 && (
            <div className="absolute bg-white border w-full max-h-60 overflow-auto z-50">
              {suggestNew.map((item, index) => (
                <div
                  key={index}
                  className="p-2 hover:bg-gray-200 cursor-pointer"
                  onMouseDown={() => {
                    setMaNew(item.ma);
                    setShowSuggestNew(false);
                  }}
                >
                  {item.ma}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mb-4">
          <label className="block font-medium mb-1">Số lượng</label>
          <input
            type="number"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="w-full p-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Nhập số lượng"
            min="1"
          />
        </div>

        <div className="flex justify-between">
          <button
            onClick={transfer}
            className="bg-blue-500 text-white p-2 rounded-md hover:bg-blue-600 w-1/2 mr-2"
          >
            Chuyển
          </button>
          <button
            onClick={onClose}
            className="bg-gray-400 text-white p-2 rounded-md hover:bg-gray-500 w-1/2"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default Transfer;
