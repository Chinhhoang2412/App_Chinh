import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { Link, useNavigate, useParams } from "react-router-dom";

const Manage = () => {
  const [form, setForm] = useState({
    ma_nv: "",
    ho_ten: "",
    phong_ban: "",
    member: "",
    muc_dich: "",
    lo_trinh: "",
    tg_yeu_cau: "",
    tg_ve_dk: "",
    bien_so: "",
    loai_xe: "",
    ma_nv_tx: "",
    ho_ten_tx: "",
  });
  const { name } = useParams();
  const [carOpt, setCarOpt] = useState([]);
  const [driverOpt, setDriverOpt] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (name) fetchDetail();
  }, [name]);

  const fetchCar = async () => {
    try {
      const res = await fetch(
        `http://apps.htmp.vn:8000/api/resource/List car?limit=500&fields=["name","loai_xe","trang_thai"]&filters=[["trang_thai","=","Free"]]`
      );
      const rs = await res.json();

      const options = rs.data.map((c) => ({
        value: c.name,
        label: c.name,
        data: c,
      }));

      setCarOpt(options);
    } catch (err) {
      console.error("Lỗi fetch Car", err);
    }
  };

  const fetchDriver = async () => {
    try {
      const res = await fetch(
        `http://apps.htmp.vn:8000/api/resource/List driver?limit=500&fields=["name","ho_ten","trang_thai"]&filters=[["trang_thai","=","Free"]]`
      );
      const rs = await res.json();

      const options = rs.data.map((d) => ({
        value: d.name,
        label: d.name,
        data: d,
      }));

      setDriverOpt(options);
    } catch (err) {
      console.error("Lỗi fetch Driver", err);
    }
  };

  const fetchDetail = async () => {
    try {
      const res = await fetch(
        `http://apps.htmp.vn:8000/api/resource/Dieu xe/${name}`,
        {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );

      const rs = await res.json();
      const data = rs.data;

      setForm({
        ma_nv: data.ma_nv || "",
        ho_ten: data.ho_ten || "",
        phong_ban: data.phong_ban || "",
        member: data.member || "",
        muc_dich: data.muc_dich || "",
        lo_trinh: data.lo_trinh || "",
        tg_yeu_cau: data.tg_yeu_cau ? data.tg_yeu_cau.slice(0, 16) : "",
        tg_ve_dk: data.tg_ve_dk ? data.tg_ve_dk.slice(0, 16) : "",
        bien_so: data.bien_so || "",
        loai_xe: data.loai_xe || "",
        ma_nv_tx: data.ma_nv_tx || "",
        ho_ten_tx: data.ho_ten_tx || "",
      });
    } catch (err) {
      console.error("Lỗi load detail", err);
      toast.error("Không tải được dữ liệu");
    }
  };

  useEffect(() => {
    fetchCar();
    fetchDriver();
  }, []);

  const handleSubmit = async () => {
    try {
      const checkCar = await fetch(
        `http://apps.htmp.vn:8000/api/resource/List car/${form.bien_so}`
      );
      const carData = await checkCar.json();

      if (carData.data.trang_thai !== "Free") {
        toast.error("Xe đã được sử dụng!");
        return;
      }

      // 🔎 Check tài xế còn Free không
      const checkDriver = await fetch(
        `http://apps.htmp.vn:8000/api/resource/List driver/${form.ma_nv_tx}`
      );
      const driverData = await checkDriver.json();

      if (driverData.data.trang_thai !== "Free") {
        toast.error("Tài xế đã được phân công!");
        return;
      }
      const res = await fetch(
        `http://apps.htmp.vn:8000/api/resource/Dieu xe/${name}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify({
            bien_so: form.bien_so,
            loai_xe: form.loai_xe,
            ma_nv_tx: form.ma_nv_tx,
            ho_ten_tx: form.ho_ten_tx,
          }),
        }
      );

      if (!res.ok) throw new Error();

      await fetch(
        `http://apps.htmp.vn:8000/api/resource/List car/${form.bien_so}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify({
            trang_thai: "Busy",
          }),
        }
      );

      // ✅ Update trạng thái tài xế
      await fetch(
        `http://apps.htmp.vn:8000/api/resource/List driver/${form.ma_nv_tx}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify({
            trang_thai: "Busy",
          }),
        }
      );

      toast.success("Cập nhật thành công");
      navigate("/dieu-xe");
    } catch (err) {
      toast.error("Lỗi khi cập nhật");
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6 bg-white rounded shadow">
      <div className="justify-between flex items-center">
        <div>
          <Link to="/dieu-xe" className="border p-2 rounded-md bg-gray-300 ">
            Quay lại
          </Link>
        </div>

        <h2 className="text-xl font-bold mb-4">Điều xe</h2>
        <div>
          <button
            onClick={handleSubmit}
            className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
          >
            Lưu
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 items-center gap-5">
        <div>
          <div>Mã NV</div>
          <input
            value={form.ma_nv}
            readOnly
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>

        <div>
          <div>Họ tên</div>
          <input
            value={form.ho_ten}
            readOnly
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>

        <div>
          <div>Phòng ban</div>
          <input
            value={form.phong_ban}
            readOnly
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>

        <div>
          <div>Thành viên:</div>
          <input
            readOnly
            name="member"
            value={form.member}
            placeholder="Người tham gia"
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>

        <div>
          <div>Mục đích:</div>
          <input
            readOnly
            name="muc_dich"
            value={form.muc_dich}
            placeholder="Mục đích đi"
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>

        <div>
          <div>Lộ trình:</div>
          <input
            readOnly
            name="lo_trinh"
            value={form.lo_trinh}
            placeholder="Lộ trình"
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>

        <div>
          <div>TG yêu cầu:</div>
          <input
            readOnly
            type="datetime-local"
            name="tg_yeu_cau"
            value={form.tg_yeu_cau}
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>
        <div>
          <div>TG về dự kiến:</div>
          <input
            readOnly
            type="datetime-local"
            name="tg_ve_dk"
            value={form.tg_ve_dk}
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>
        <div>
          <div>Biển số</div>
          <Select
            options={carOpt}
            placeholder="Chọn xe"
            value={carOpt.find((o) => o.value === form.bien_so) || null}
            onChange={(selected) => {
              const car = selected?.data;
              setForm((prev) => ({
                ...prev,
                bien_so: car?.name || "",
                loai_xe: car?.loai_xe || "",
              }));
            }}
            isClearable
          />
        </div>

        <div>
          <div>Loại xe</div>
          <input
            value={form.loai_xe}
            readOnly
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>
        <div>
          <div>Tài xế</div>
          <Select
            options={driverOpt}
            placeholder="Chọn tài xế"
            value={driverOpt.find((o) => o.value === form.ma_nv_tx) || null}
            onChange={(selected) => {
              const driver = selected?.data;
              setForm((prev) => ({
                ...prev,
                ma_nv_tx: driver?.name || "",
                ho_ten_tx: driver?.ho_ten || "",
              }));
            }}
            isClearable
          />
        </div>

        <div>
          <div>Họ tên tài xế</div>
          <input
            value={form.ho_ten_tx}
            readOnly
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>
      </div>
    </div>
  );
};

export default Manage;
