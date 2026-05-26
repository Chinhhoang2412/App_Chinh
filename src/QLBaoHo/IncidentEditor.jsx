export default function IncidentEditor({ rows = [], onChange, onAdd, onRemove }) {
  return (
    <div>
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          onClick={onAdd}
          className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
        >
          + Thêm dòng
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="border border-slate-200 px-3 py-3 text-center">STT</th>
              <th className="border border-slate-200 px-3 py-3">Tên cấp phát</th>
              <th className="w-32 border border-slate-200 px-2 py-3">Chi tiết / size</th>
              <th className="border border-slate-200 px-3 py-3 text-center">Số lượng</th>
              <th className="border border-slate-200 px-3 py-3">Tình trạng</th>
              <th className="border border-slate-200 px-3 py-3">Lý do</th>
              <th className="border border-slate-200 px-3 py-3 text-center">Xóa</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row, index) => (
              <tr key={index} className="bg-white hover:bg-slate-50">
                <td className="border border-slate-200 px-3 py-3 text-center">
                  {index + 1}
                </td>

                <td className="border border-slate-200 px-3 py-3">
                  <input
                    value={row.hang_muc || ""}
                    onChange={(event) =>
                      onChange?.(index, "hang_muc", event.target.value)
                    }
                    className="w-40 rounded-lg border border-slate-300 px-2 py-1.5 text-sm outline-none focus:border-slate-700"
                    placeholder="Mũ, giày, áo..."
                  />
                </td>

                <td className="w-32 border border-slate-200 px-2 py-3">
                  <input
                    value={row.chi_tiet || ""}
                    onChange={(event) =>
                      onChange?.(index, "chi_tiet", event.target.value)
                    }
                    className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 text-sm outline-none focus:border-slate-700"
                    placeholder="Size"
                  />
                </td>

                <td className="border border-slate-200 px-3 py-3 text-center">
                  <input
                    type="number"
                    min="1"
                    value={row.so_luong || 1}
                    onChange={(event) =>
                      onChange?.(index, "so_luong", event.target.value)
                    }
                    className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-center text-sm outline-none focus:border-slate-700"
                  />
                </td>

                <td className="border border-slate-200 px-3 py-3">
                  <select
                    value={row.tinh_trang || "Tái sử dụng"}
                    onChange={(event) =>
                      onChange?.(index, "tinh_trang", event.target.value)
                    }
                    className="w-32 rounded-lg border border-slate-300 px-2 py-1.5 text-sm outline-none focus:border-slate-700"
                  >
                    <option value="Tái sử dụng">Tái sử dụng</option>
                    <option value="Mới">Mới</option>
                  </select>
                </td>

                <td className="border border-slate-200 px-3 py-3">
                  <input
                    value={row.ghi_chu || ""}
                    onChange={(event) =>
                      onChange?.(index, "ghi_chu", event.target.value)
                    }
                    className="w-44 rounded-lg border border-slate-300 px-2 py-1.5 text-sm outline-none focus:border-slate-700"
                    placeholder="Rách, hỏng, vỡ..."
                  />
                </td>

                <td className="border border-slate-200 px-3 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => onRemove?.(index)}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}

            {rows.length === 0 && (
              <tr>
                <td
                  colSpan="7"
                  className="border border-slate-200 px-3 py-8 text-center text-slate-500"
                >
                  Chưa có dòng phát sinh.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
