import React, { useEffect, useState } from "react";

const SpecMay = ({ may }) => {
  const [machine, setMachine] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    if (!may) return;

    try {
      setLoading(true);
      setError(null);

      const machineCode =
        Number(may) <= 9 ? `HTMP-IM-0${may}` : `HTMP-IM-${may}`;

      const response = await fetch(
        `https://apps.htmp.vn:446/api/machines/by-code?code=${machineCode}`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      setMachine(result.data || null);
    } catch (err) {
      console.error("Lỗi lấy thông tin máy:", err);
      setError("Không lấy được dữ liệu máy");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [may]);

  const Field = ({ label, value, fullWidth = false }) => (
    <>
      {" "}
      <div
        className={` bg-gray-100 font-semibold p-2 border-r border-b ${
          fullWidth ? "col-span-1" : ""
        } `}
      >
        {" "}
        {label}{" "}
      </div>{" "}
      <div
        className={` p-2 border-b whitespace-pre-line ${
          fullWidth ? "col-span-3" : ""
        } `}
      >
        {" "}
        {value || "-"}{" "}
      </div>{" "}
    </>
  );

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

  if (!machine) {
    return <div className="p-4 text-gray-500">Không có dữ liệu</div>;
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          THÔNG TIN MÁY {machine.code}
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Vị trí: {machine.position || "-"}
        </p>
      </div>

      {/* Thông tin tổng */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <div className="bg-blue-600 text-white px-4 py-3 font-semibold">
          Thông tin chung
        </div>

        <div className="grid grid-cols-4 text-sm border border-gray-200">
          <Field label="Mã Máy" value={machine.code} />

          <Field label="Loại Máy" value={machine.machineType?.name} />

          <Field label="Mã Loại Máy" value={machine.machineType?.code} />

          <Field
            label="Công Suất / Lực Kẹp"
            value={machine.capacityTon ? `${machine.capacityTon} Tấn` : "-"}
          />

          <Field
            label="Tổng Công Suất Điện"
            value={
              machine.totalElectricPower
                ? `${machine.totalElectricPower} kW`
                : "-"
            }
          />

          <Field label="Trục Vít" value={machine.screw} />

          <Field
            label="Shot Size"
            value={
              machine.machineSpecification?.shotSizeCm3
                ? `${machine.machineSpecification.shotSizeCm3} cm³`
                : "-"
            }
          />

          <Field
            label="Shot Weight"
            value={
              machine.machineSpecification?.shotWeightG
                ? `${machine.machineSpecification.shotWeightG} g`
                : "-"
            }
          />

          <Field label="Kích Thước" value={machine.dimension} />

          <Field label="Vị Trí" value={machine.position} />

          <Field label="Mô Tả" value={machine.description} fullWidth />
        </div>
      </div>

      {/* Chi tiết thiết bị */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <div className="bg-green-600 text-white px-4 py-3 font-semibold">
          Chi Tiết Thiết Bị
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">STT</th>

                <th className="border p-2">Tên Thiết Bị</th>

                <th className="border p-2">Maker</th>

                <th className="border p-2">Model</th>

                <th className="border p-2">Serial</th>

                <th className="border p-2">Điện Áp</th>

                <th className="border p-2">Ngày Bắt Đầu SX</th>

                <th className="border p-2">Ngày Xuất Xưởng</th>
              </tr>
            </thead>

            <tbody>
              {machine.machineDetails?.length > 0 ? (
                machine.machineDetails.map((detail, index) => (
                  <tr key={detail.id || index} className="hover:bg-gray-50">
                    <td className="border p-2 text-center">{index + 1}</td>

                    <td className="border p-2">{detail.name || "-"}</td>

                    <td className="border p-2">{detail.maker || "-"}</td>

                    <td className="border p-2 whitespace-pre-line">
                      {detail.model || "-"}
                    </td>

                    <td className="border p-2">{detail.serial || "-"}</td>

                    <td className="border p-2">{detail.voltage || "-"}</td>

                    <td className="border p-2">
                      {detail.productionStartTime || "-"}
                    </td>

                    <td className="border p-2">{detail.dispatchTime || "-"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="9"
                    className="border p-4 text-center text-gray-500"
                  >
                    Không có dữ liệu chi tiết
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SpecMay;
