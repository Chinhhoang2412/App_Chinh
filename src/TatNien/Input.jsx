import React, { useState, useEffect} from "react";
import { toast } from "react-toastify";
import mqtt from "mqtt";

const Input = () => {
  const [entries, setEntries] = useState([]);
  const [formData, setFormData] = useState({ ma_nv: "", giai_thuong: "" });

  const MQTT_BROKER = "ws://10.0.10.13:8083"; 
const MQTT_TOPIC = "NewEntry";

  const handleChange = (e) => {
    const { name, value } = e.target;
    
      setFormData({ ...formData, [name]: value });
  };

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
        setEntries(data.data);
      } else {
        toast.error("Lỗi khi tải dữ liệu");
      }
    } catch (error) {
      toast.error("Không thể kết nối đến server!");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.ma_nv || !formData.giai_thuong) {
      toast.warning("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    const isMaNVExists = entries.some(
      (entry) => entry.ma_nv === formData.ma_nv
    );
    if (isMaNVExists) {
      toast.warning("Mã nhân viên đã tồn tại");
      return;
    }

    const apiUrl = `http://apps.htmp.vn:8080/api/resource/Tat%20nien`;
    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ma_nv: formData.ma_nv,
          giai_thuong: formData.giai_thuong,
        }),
      });
      if (response.ok) {
        const newEntry = await response.json();
        toast.success("Thêm thành công!");

        const mqttClient = mqtt.connect(MQTT_BROKER, {
            // username: "thanhnt",
            // password: "Thanh_1234",
            clean: true,
          });
    
          mqttClient.on("connect", () => {
            console.log("Connected to MQTT Broker");
            const message = JSON.stringify(newEntry.data); // Chuyển đổi dữ liệu thành thông điệp
            mqttClient.publish(MQTT_TOPIC, message, { qos: 0 }, (err) => {
              if (err) {
                console.error("Publish error:", err);
              } else {
                console.log("Message published to MQTT topic:", message);
              }
            });
          });

        fetchData();
        setFormData((prevFormData) => ({
            ...prevFormData, // Giữ nguyên các giá trị khác trong formData
            ma_nv: "", // Reset trường ma_nv
          }));
      } else {
        toast.error("Lỗi khi thêm dữ liệu");
      }
    } catch (error) {
      toast.error("Không thể kết nối đến server!");
      console.log(error)
    }
  };

  const handleDelete = async (name) => {
    const apiUrl = `http://apps.htmp.vn:8080/api/resource/Tat%20nien/${name}`;
    try {
      const response = await fetch(apiUrl, {
        method: "DELETE",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        toast.success("Xóa thành công!");
        setEntries((prevEntries) =>
          prevEntries.filter((entry) => entry.name !== name)
        );
      } else {
        toast.error("Lỗi khi xóa dữ liệu");
      }
    } catch (error) {
      toast.error("Không thể kết nối đến server!");
      console.error("Error deleting entry:", error);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Quản Lý Giải Thưởng</h1>

      <form onSubmit={handleSubmit} className="mb-6">
        <div className="mb-4">
          <label htmlFor="ma_nv" className="block text-sm font-medium mb-1">
            Mã nhân viên:
          </label>
          <input
            type="text"
            id="ma_nv"
            name="ma_nv"
            value={formData.ma_nv}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg p-2"
            required
            autoComplete="off"
          />
        </div>

        <div className="mb-4">
          <label
            htmlFor="giai_thuong"
            className="block text-sm font-medium mb-1"
          >
            Tên giải:
          </label>
          <select
            id="giai_thuong"
            name="giai_thuong"
            value={formData.giai_thuong}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg p-2"
            required
          >
            <option value="">Chọn giải</option>
            <option value="Giải Đặc Biệt">Giải Đặc Biệt</option>
            <option value="Giải Nhất">Giải Nhất</option>
            <option value="Giải Nhì">Giải Nhì</option>
            <option value="Giải Ba">Giải Ba</option>
            <option value="Giải Khuyến Khích">Giải Khuyến Khích</option>
            <option value="Giải May Mắn">Giải May Mắn</option>
          </select>
        </div>

        <button
          type="submit"
          className="bg-blue-500 text-white py-2 px-4 rounded-lg"
        >
          Thêm
        </button>
      </form>

      <table className="w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-gray-300 p-2">Tên giải</th>
            <th className="border border-gray-300 p-2">Mã nhân viên</th>
            <th className="border border-gray-300 p-2">Bộ phận</th>
            <th className="border border-gray-300 p-2">Họ tên</th>
            <th className="border border-gray-300 p-2">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {entries.length > 0 ? (
            entries.map((entry) => (
              <tr key={entry.name}>
                <td className="border border-gray-300 p-2">
                  {entry.giai_thuong}
                </td>
                <td className="border border-gray-300 p-2">{entry.ma_nv}</td>
                <td className="border border-gray-300 p-2">
                  {entry.bo_phan || "N/A"}
                </td>
                <td className="border border-gray-300 p-2">
                  {entry.ho_ten || "N/A"}
                </td>
                <td className="border border-gray-300 p-2 text-center">
                  <button
                    onClick={() => handleDelete(entry.name)}
                    className="bg-red-500 text-white py-1 px-3 rounded-lg"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="text-center p-4">
                Không có dữ liệu.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Input;
