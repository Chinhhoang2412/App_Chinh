import React, { useEffect, useState } from "react";

const SpecMay = ({ may }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    if (!may) return;
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.calling_system.get_spec?may_duc=${may}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json(); // 👈 FETCH PHẢI JSON()
      setData(result.message || []);
    } catch (err) {
      console.error("Lỗi lấy spec máy:", err);
      setError("Không lấy được dữ liệu spec máy");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [may]);

  if (!may) {
    return (
      <div className="p-4 text-gray-500">Vui lòng chọn máy để xem SPEC</div>
    );
  }

  if (loading) {
    return <div className="p-4">Đang tải dữ liệu...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">{error}</div>;
  }

  return (
    <div className="p-2">
      <h2 className="text-xl font-bold mb-4">THÔNG SỐ MÁY {may}</h2>

      {data.length === 0 ? (
        <div className="text-gray-500">Không có dữ liệu</div>
      ) : (
        data.map((item, index) => (
          <div key={index} className="border rounded-lg p-4 shadow-sm bg-white">
            <div className="grid grid-cols-4 border border-gray-300 rounded-md overflow-hidden text-sm">
              <div className="bg-gray-100 font-semibold p-2 border-r border-b">
                Máy đúc
              </div>
              <div className="p-2 border-r border-b">{item.may_duc}</div>

              {/* <div className="bg-gray-100 font-semibold p-2 border-r border-b">
                Thời gian chạy SX
              </div>
              <div className="p-2 border-r border-b">{item.date}</div> */}

              <div className="bg-gray-100 font-semibold p-2 border-r border-b">
                Maker
              </div>
              <div className="p-2 border-b whitespace-pre-line">
                {item.maker_may}
              </div>

              <div className="bg-gray-100 font-semibold p-2 border-r border-b">
                Model
              </div>
              <div className="p-2 border-r border-b whitespace-pre-line ">
                {item.model_name}
              </div>
              <div className="bg-gray-100 font-semibold p-2 border-r border-b">
                Thời gian chạy SX
              </div>
              <div className="p-2 border-r border-b">{item.date}</div>

              <div className="bg-gray-100 font-semibold p-2 border-r border-b">
                Năm sản xuất
              </div>
              <div className="p-2 border-r border-b">{item.manufactured}</div>

              <div className="bg-gray-100 font-semibold p-2 border-r border-b">
                Lực kẹp
              </div>
              <div className="p-2 border-b">{item.clamping}</div>

              <div className="bg-gray-100 font-semibold p-2 border-r">
                Trục vít
              </div>
              <div className="p-2 border-r">{item.screw}</div>

              <div className="bg-gray-100 font-semibold p-2 border-r">
                Shot weight
              </div>
              <div className="p-2">{item.shot_weight}</div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default SpecMay;
