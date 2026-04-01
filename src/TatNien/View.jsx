import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Confetti from "react-confetti";
import confetti from "canvas-confetti";
import mqtt from "mqtt";

const MQTT_BROKER = "ws://10.0.10.13:8083";
const MQTT_TOPIC = "NewEntry";

const fireworkFromBottom = (x = 0.5) => {
  confetti({
    particleCount: 150,
    angle: 90, // shoot upward
    spread: 70,
    startVelocity: 60,
    gravity: 0.9,
    ticks: 250,
    origin: { x: 0.15, y: 1 }, // bottom-center
    colors: ["#ff0000", "#ffd700", "#00ffcc", "#ffffff"],
  });
};

const View = () => {
  const [showDialog, setShowDialog] = useState(false);
  const [mqttClient, setMqttClient] = useState(null);
  const [dialogData, setDialogData] = useState(null);
  const [selectedAward, setSelectedAward] = useState(null);
  const [showAwardList, setShowAwardList] = useState(false);
  const [awards, setAwards] = useState({
    db: [],
    nhat: [],
    nhi: [],
    ba: [],
    kk: [],
    mm: [],
  });

  const awardImages = {
    db: "/giai_db.png",
    nhat: "/giai_nhat.png",
    nhi: "/giai_nhi.png",
    ba: "/giai_ba.png",
    mm: "/giai_mm.png",
    kk: "/giai_kk.png",
  };

  useEffect(() => {
    // Kết nối tới MQTT Broker
    const client = mqtt.connect(MQTT_BROKER, {
      //   username: "thanhnt", // Thông tin đăng nhập, nếu có
      //   password: "Thanh_1234",
      clean: true, // Phiên giao dịch sạch
    });

    client.on("connect", () => {
      console.log("Connected to MQTT Broker");
      client.subscribe(MQTT_TOPIC, (err) => {
        if (err) {
          console.error("Error subscribing to topic:", err);
        }
      });
    });

    client.on("message", (topic, message) => {
      if (topic === MQTT_TOPIC) {
        // Khi có thông điệp mới, hiển thị dialog
        const newEntry = JSON.parse(message.toString());

        setDialogData(newEntry); // Lưu dữ liệu vào dialog
        setShowDialog(true); // Hiển thị dialog thông báo

        fireworkFromBottom(0.5, 1);
        setTimeout(() => fireworkFromBottom(0.4, 1), 300);
        setTimeout(() => fireworkFromBottom(0.6, 1), 600);
        // Tự động ẩn dialog sau 5 giây
        setTimeout(() => {
          setShowDialog(false);
          setDialogData(null);
        }, 300000);
      }
    });
    setMqttClient(client); // Lưu MQTT client

    return () => {
      client.end(); // Đóng kết nối khi component bị unmount
    };
  }, []);

  // Lấy dữ liệu từ API
  const fetchData = async () => {
    const apiUrl = `http://apps.htmp.vn:8080/api/resource/Tat%20nien?limit=1000&fields=["name","ma_nv","giai_thuong","bo_phan","ho_ten","creation"]`;
    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (response.ok) {
        // Chúng ta cần nhóm nhân viên theo từng giải thưởng (giai_thuong)
        const groupedData = groupByAward(data.data);
        setAwards(groupedData);
      } else {
        toast.error("Lỗi khi tải dữ liệu");
      }
    } catch (error) {
      toast.error("Không thể kết nối đến server!");
    }
  };

  const awardTitles = {
    db: "GIẢI ĐẶC BIỆT",
    nhat: "GIẢI NHẤT",
    nhi: "GIẢI NHÌ",
    ba: "GIẢI BA",
    kk: "GIẢI KHUYẾN KHÍCH",
    mm: "GIẢI MAY MẮN",
  };

  // Hàm nhóm nhân viên theo tên giải thưởng
  const groupByAward = (data) => {
    const awards = {
      db: [], // Giải Đặc Biệt
      nhat: [], // Giải Nhất
      nhi: [], // Giải Nhì
      ba: [], // Giải Ba
      kk: [], // Giải Khuyến Khích
      mm: [], // Giải May Mắn
    };

    data.forEach((entry) => {
      const { giai_thuong, ma_nv } = entry;
      switch (giai_thuong) {
        case "Giải Đặc Biệt":
          awards.db.push(ma_nv);
          break;
        case "Giải Nhất":
          awards.nhat.push(ma_nv);
          break;
        case "Giải Nhì":
          awards.nhi.push(ma_nv);
          break;
        case "Giải Ba":
          awards.ba.push(ma_nv);
          break;
        case "Giải Khuyến Khích":
          awards.kk.push(ma_nv);
          break;
        case "Giải May Mắn":
          awards.mm.push(ma_nv);
          break;
        default:
          console.warn(`Giải thưởng không xác định: ${giai_thuong}`);
      }
    });

    return awards;
  };

  useEffect(() => {
    const interval = setInterval(() => {
      fetchData(); // Gọi lại API để lấy dữ liệu mới
    }, 5000); // Lặp lại mỗi 10 giây

    return () => clearInterval(interval);
  }, []);

  const hasAwards = Object.values(awards).some(
    (awardList) => awardList.length > 0
  );

  const toggleAward = (awardKey) => {
    setSelectedAward((prev) => (prev === awardKey ? null : awardKey));
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case "9":
          setShowAwardList((prev) => !prev); // 👈 TOGGLE
          break;
        case "0":
          toggleAward("db");
          break;
        case "1":
          toggleAward("nhat");
          break;
        case "2":
          toggleAward("nhi");
          break;
        case "3":
          toggleAward("ba");
          break;
        case "4":
          toggleAward("kk");
          break;
        case "5":
          toggleAward("mm");
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="relative h-screen w-full">
      {/* Thêm ảnh nền */}
      <img
        src="/anh_nen1.png"
        alt="Background"
        className="absolute inset-0 object-cover w-full h-full -z-10"
      />

      <div className="absolute top-6 left-1/2 w-full transform -translate-x-1/2 z-10 text-center">
        {/* Dòng chính */}
        <h1
          className=" mt-5
            text-6xl font-extrabold tracking-wide
            text-yellow-300
            drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]
            animate-pulse
          "
        >
          BỐC THĂM TRÚNG THƯỞNG
        </h1>

        {/* Dòng giải thưởng – chỉ hiện khi bấm */}
        {selectedAward && (
          <i><h2
            className="
              mt-3
              text-6xl font-bold tracking-wide
              text-white
              drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]
              animate-fade-in
            "
          >
            {awardTitles[selectedAward]}
          </h2></i>
        )}
      </div>

      <div className="w-1/4 absolute mt-10 top-1/2 transform -translate-y-1/2 left-5 ">
        {selectedAward && (
          <img
            key={selectedAward}
            src={awardImages[selectedAward]}
            className=" rounded-lg animate-award-show"
            onLoad={() => {
              // firework from bottom of image
              fireworkFromBottom(0.5, 0.95);
              setTimeout(() => fireworkFromBottom(0.45, 0.95), 300);
              setTimeout(() => fireworkFromBottom(0.55, 0.95), 600);
            }}
          />
        )}
      </div>
      
      <div className="absolute right-0 mt-6 top-1/2 transform -translate-y-1/2">
        {hasAwards && showAwardList && (
          <div className="w-1/4 p-1 border border-gray-200 rounded-lg bg-gray-600 bg-opacity-70 shadow-xl w-full">
            <div className="">
              {/* Giải Đặc Biệt */}
              {awards.db?.length > 0 && (
                <>
                  <h2 className="text-2xl pb-1 font-bold text-center text-white">
                    Giải Đặc Biệt
                  </h2>
                  <ul className="space-y-3 text-center">
                    {awards.db.map((ma_nv, index) => (
                      <li
                        className="flex justify-center items-center rounded-lg 
                    bg-gradient-to-br from-yellow-500 via-white to-yellow-400 
                    p-1 shadow-[0_4px_15px_rgba(255,223,0,0.8)] brightness-110
                    text-black font-semibold border border-yellow-500"
                        key={index}
                      >
                        {ma_nv}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {/* Giải Nhất */}
              {awards.nhat?.length > 0 && (
                <>
                  <h2 className="text-2xl py-1 font-bold text-center text-white">
                    Giải Nhất
                  </h2>
                  <ul className="space-y-3 text-center">
                    {awards.nhat.map((ma_nv, index) => (
                      <li
                        className="flex justify-center items-center rounded-lg 
                  bg-gradient-to-br from-blue-500 via-white to-blue-400 
                  p-1 shadow-[0_4px_10px_rgba(0,120,255,0.6)] brightness-110 
                  text-black font-semibold border border-blue-400"
                        key={index}
                      >
                        {ma_nv}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {/* Giải Nhì */}
              {awards.nhi?.length > 0 && (
                <>
                  <h2 className="text-2xl py-1 font-bold text-center text-white">
                    Giải Nhì
                  </h2>
                  <ul className="grid grid-cols-2 gap-3">
                    {awards.nhi.map((ma_nv, index) => (
                      <li
                        className="flex justify-center items-center rounded-lg 
                          bg-gradient-to-br from-green-400 via-white to-green-300 
                          p-1 shadow-[0_4px_8px_rgba(50,205,50,0.5)] brightness-100
                          text-black font-semibold border border-green-300"
                        key={index}
                      >
                        {ma_nv}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {/* Giải Ba */}
              {awards.ba?.length > 0 && (
                <>
                  <h2 className="text-2xl py-1 font-bold text-center text-white">
                    Giải Ba
                  </h2>
                  <ul className="grid grid-cols-3 gap-3">
                    {awards.ba.map((ma_nv, index) => (
                      <li
                        className="flex justify-center items-center rounded-lg 
                  bg-gradient-to-br from-orange-400 via-white to-orange-300 
                  p-1 shadow-[0_3px_6px_rgba(255,165,0,0.5)] brightness-85 
                  text-black font-semibold border border-orange-300"
                        key={index}
                      >
                        {ma_nv}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {/* Giải Khuyến Khích */}
              {awards.kk?.length > 0 && (
                <>
                  <h2 className="text-2xl py-1 font-bold text-center text-white">
                    Giải Khuyến Khích
                  </h2>
                  <ul className="grid grid-cols-5 gap-3">
                    {awards.kk.map((ma_nv, index) => (
                      <li
                        className="flex justify-center items-center rounded-lg 
                  bg-gradient-to-br from-purple-400 via-white to-purple-300 
                  p-1 shadow-[0_2px_5px_rgba(128,0,128,0.4)] brightness-80 
                  text-black font-semibold border border-purple-300"
                        key={index}
                      >
                        {ma_nv}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {/* Giải May Mắn */}
              {awards.mm?.length > 0 && (
                <>
                  <h2 className="text-2xl py-1 font-bold text-center text-white">
                    Giải May Mắn
                  </h2>
                  <ul className="grid grid-cols-5 gap-3">
                    {awards.mm.map((ma_nv, index) => (
                      <li
                        className="flex justify-center items-center rounded-lg 
                  bg-gradient-to-br from-red-300 via-white to-red-300 
                  p-1 shadow-[0_1px_3px_rgba(192,192,192,0.3)] brightness-100 
                  text-black font-semibold border border-gray-300"
                        key={index}
                      >
                        {ma_nv}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        )}
        {/* Hiển thị Dialog khi có dữ liệu mới */}
        
      </div>
      {showDialog && dialogData && (
          <>
            <Confetti />
            <div className="fixed inset-0 flex items-center justify-center bg-opacity-50">
              <div className="p-4 ml-4 rounded-lg text-center transform translate-y-20">
                <h2 className="text-7xl text font-bold text-green-600 py-4">
                  Xin chúc mừng !
                </h2>
                <p className="text-5xl text-red-500 py-4 font-bold">
                  
                  {dialogData?.ma_nv}
                </p>
                <p className="text-5xl text-red-500 py-4 font-bold">
                  {dialogData?.ho_ten}
                </p>
                <p className="text-5xl text-gray-800 py-4">
                  đã trúng giải thưởng
                </p>
              </div>
            </div>
          </>
        )}
    </div>
  );
};

export default View;
