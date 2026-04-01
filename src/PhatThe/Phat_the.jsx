import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

const Phat_the = ({ onClose }) => {
  const [boPhan, setBoPhan] = useState(""); // Bộ phận được chọn
  const [zoneList, setZoneList] = useState([]); // Danh sách zone theo bộ phận
  const [zone, setZone] = useState(""); // Zone được chọn
  const [picList, setPicList] = useState([]); // Danh sách PIC
  const [selectedPic, setSelectedPic] = useState(null); // PIC được chọn
  const [theDo, setTheDo] = useState(false);
  const [theVang, setTheVang] = useState(false);
  const [lydo, setLydo] = useState("");

  const [boPhanList] = useState([
    "Sản xuất",
    "Kỹ thuật",
    "Kho",
    "Khuôn",
    "Kỹ thuật sản xuất",
    "Quản lý sản xuất",
    "Kinh doanh",
    "HCNS",
    "New Model",
    "Cơ điện",
    "QA",
    "QC",
    "Kế toán-XNK",
    "Cải tiến",
  ]);

  useEffect(() => {
    const fetchPic = async () => {
      if (!boPhan) return;
      try {
        const response = await fetch(
          `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getlisterror.getAllPic`,
          {
            method: "GET",
            headers: {
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
              "Content-Type": "application/json",
            },
          }
        );
        const data = await response.json();
        const modifiedPicList = data.message.map((pic) => {
          if (
            ["Ca A", "Ca B", "Ca C", "Phòng Sản xuất"].includes(pic.bo_phan)
          ) {
            pic.bo_phan = "Sản xuất";
          } else if (
            ["Kho", "Văn phòng kho", "Nguyên vật liệu"].includes(pic.bo_phan)
          ) {
            pic.bo_phan = "Kho";
          }
          return pic;
        });
        setPicList(modifiedPicList);
      } catch (error) {
        console.error("Error fetching PIC data:", error);
      }
    };
    fetchPic();
  }, [boPhan]);

  useEffect(() => {
    if (boPhan) {
      const filteredZones = picList
        .filter((pic) => pic.bo_phan === boPhan)
        .map((pic) => pic.zone);
      setZoneList([...new Set(filteredZones)]); // Loại bỏ các zone trùng
      setZone(""); // Reset zone khi thay đổi bộ phận
      setSelectedPic(null); // Reset PIC khi thay đổi bộ phận
    }
  }, [boPhan, picList]);

  const filteredPics = picList.filter(
    (pic) => pic.bo_phan === boPhan && pic.zone === zone
  );

  const handleSave = async () => {
    if (!boPhan || !zone || !selectedPic || (!theDo && !theVang) ) {
      toast.warning("Vui lòng nhập đầy đủ thông tin.");
      return;
    }

    if (!lydo){
      toast.warning('Nhập lý do phạt thẻ')
      return;
    }

    const payload = {
      bo_phan: boPhan,
      zone: zone,
      pic_ma_nv: selectedPic.pic_ma_nv,
      pic_ho_ten: selectedPic.pic_ho_ten,
      ly_do_phat: lydo,
      the_do: theDo ? 1 : 0,
      the_vang: theVang ? 1 : 0,
    };
    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Phat the PIC`,
        {
          method: "POST",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      const result = await response.json();
      if (response.ok) {
        toast.success("Lưu thành công!");
        onClose();
      } else {
        toast.error("Có lỗi xảy ra: " + result.message);
      }
    } catch (error) {
      console.error("Error saving data:", error);
      toast.error("Có lỗi xảy ra. Vui lòng thử lại.");
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow-md max-w-md mx-auto">
      <div className="grid grid-cols-1 gap-4">
        <div className="flex flex-col">
          <label className="font-bold mb-2">Bộ phận:</label>
          <select
            className="p-2 border border-gray-300 rounded-md"
            value={boPhan}
            onChange={(e) => setBoPhan(e.target.value)}
          >
            <option value="">- Chọn bộ phận -</option>
            {boPhanList.map((bp, index) => (
              <option key={index} value={bp}>
                {bp}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label className="font-bold mb-2">Zone:</label>
          <select
            className="p-2 border border-gray-300 rounded-md"
            value={zone}
            onChange={(e) => {
              setZone(e.target.value);
              setSelectedPic(null); // Reset selected PIC khi thay đổi zone
            }}
          >
            <option value="">- Chọn Zone -</option>
            {zoneList.map((zoneOption, index) => (
              <option key={index} value={zoneOption}>
                {zoneOption}
              </option>
            ))}
          </select>
        </div>

        {zone && filteredPics.length > 0 && (
          <div className="flex flex-col">
            <label className="font-bold mb-2">PIC:</label>
            <select
              className="p-2 border border-gray-300 rounded-md"
              value={selectedPic ? selectedPic.pic_ma_nv : ""}
              onChange={(e) => {
                const pic = filteredPics.find(
                  (pic) => pic.pic_ma_nv === e.target.value
                );
                setSelectedPic(pic || null);
              }}
            >
              <option value="">- Chọn PIC -</option>
              {filteredPics.map((pic, index) => (
                <option key={index} value={pic.pic_ma_nv}>
                  {pic.pic_ho_ten}
                </option>
              ))}
            </select>
          </div>
        )}

        {selectedPic && (
          <>
            <div className="flex gap-1">
              <span className="font-bold">Mã NV: </span>
              <span>{selectedPic.pic_ma_nv}</span>
            </div>
          </>
        )}

        <div className="flex justify-around mt-4">
          <label className="flex items-center space-x-2 bg-yellow-300 p-2 rounded-lg">
            <input
              type="checkbox"
              checked={theVang}
              onChange={() => {
                if (theVang) {
                  setTheVang(false); // Bỏ tích thẻ vàng
                } else {
                  setTheDo(false); // Bỏ tích thẻ đỏ
                  setTheVang(true); // Chọn thẻ vàng
                }
              }}
            />
            <span>Thẻ vàng</span>
          </label>
          <label className="flex items-center space-x-2 bg-red-500 p-2 rounded-lg text-white">
            <input
              type="checkbox"
              checked={theDo}
              onChange={() => {
                if (theDo) {
                  setTheDo(false); // Bỏ tích thẻ đỏ
                } else {
                  setTheVang(false); // Bỏ tích thẻ vàng
                  setTheDo(true); // Chọn thẻ đỏ
                }
              }}
            />
            <span>Thẻ đỏ</span>
          </label>
        </div>

        <div className="flex flex-col mt-4">
          <label className="font-bold mb-2">Lý do phạt:</label>
          <textarea
            className="p-2 border border-gray-300 rounded-md"
            value={lydo}
            onChange={(e) => setLydo(e.target.value)}
            placeholder="Nhập lý do phạt"
          />
        </div>

        <div className="flex justify-end mt-4">
          <button
            className="bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600"
            onClick={handleSave}
          >
            Lưu
          </button>
          <button
            className="bg-gray-400 text-white py-2 px-4 ml-2 rounded-md hover:bg-gray-500"
            onClick={onClose}
          >
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
};

export default Phat_the;
