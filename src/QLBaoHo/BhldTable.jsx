export default function BhldTable({
  items = [],
  showDate = false,
  editableSoLuong = false,
  editableTinhTrang = false,
  onChangeItem,
}) {
  if (!items.length) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-center text-sm text-slate-500">
        Không có dữ liệu
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[620px] border-collapse text-sm">
        <thead className="bg-slate-100 text-slate-700">
          <tr>
            {showDate && (
              <th className="border border-slate-200 px-2 py-2 text-left font-semibold">
                Ngày cấp
              </th>
            )}

            <th className="border border-slate-200 px-2 py-2 text-left font-semibold">
              Tên cấp phát
            </th>

            <th className="border border-slate-200 px-2 py-2 text-left font-semibold">
              Chi tiết / Size
            </th>

            <th className="border border-slate-200 px-2 py-2 text-center font-semibold">
              SL
            </th>

            <th className="border border-slate-200 px-2 py-2 text-center font-semibold">
              Tình trạng
            </th>
          </tr>
        </thead>

        <tbody>
          {items.map((item, index) => {
            const status = item.tinh_trang_cap || item.tinh_trang || "Mới";
            const noNeed = status === "Không có nhu cầu";
            const displayQty = noNeed || Number(item.so_luong) === 0 ? "-" : item.so_luong ?? 1;

            return (
              <tr
                key={`${item.hang_muc || item.loai_bhld || index}-${index}`}
                className="bg-white"
              >
                {showDate && (
                  <td className="border border-slate-200 px-2 py-1.5 whitespace-nowrap">
                    {item.ngay_cap_phat || item.creation || ""}
                  </td>
                )}

                <td className="border border-slate-200 px-2 py-1.5 font-medium text-slate-800">
                  {item.ten_hien_thi ||
                    item.hang_muc ||
                    item.loai_bhld ||
                    item.vat_tu ||
                    ""}
                </td>

                <td className="border border-slate-200 px-2 py-1.5">
                  {editableTinhTrang ? (
                    <input
                      type="text"
                      value={noNeed ? "" : item.chi_tiet || ""}
                      disabled={noNeed}
                      onChange={(event) =>
                        onChangeItem?.(index, "chi_tiet", event.target.value)
                      }
                      placeholder={noNeed ? "Không cấp" : "Size / chi tiết"}
                      className="h-8 w-full rounded-lg border border-slate-300 px-2 outline-none focus:border-slate-500 disabled:bg-slate-100 disabled:text-slate-400"
                    />
                  ) : (
                    item.chi_tiet || ""
                  )}
                </td>

                <td className="border border-slate-200 px-2 py-1.5 text-center">
                  {editableSoLuong && !noNeed ? (
                    <input
                      type="number"
                      min="1"
                      value={item.so_luong ?? 1}
                      onChange={(event) =>
                        onChangeItem?.(
                          index,
                          "so_luong",
                          Math.max(Number(event.target.value) || 1, 1)
                        )
                      }
                      className="h-8 w-16 rounded-lg border border-slate-300 px-1 text-center outline-none focus:border-slate-500"
                    />
                  ) : (
                    <span className={noNeed ? "text-slate-400" : ""}>
                      {displayQty}
                    </span>
                  )}
                </td>

                <td className="border border-slate-200 px-2 py-1.5 text-center">
                  {editableTinhTrang ? (
                    <select
                      value={status}
                      onChange={(event) =>
                        onChangeItem?.(index, "tinh_trang_cap", event.target.value)
                      }
                      className="h-8 w-[150px] rounded-lg border border-slate-300 px-2 text-sm outline-none focus:border-slate-500"
                    >
                      <option value="Mới">Mới</option>
                      <option value="Tái sử dụng">Tái sử dụng</option>
                      <option value="Không có nhu cầu">Không có nhu cầu</option>
                    </select>
                  ) : (
                    status
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
export function HistoryPanel({ items }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">Lịch sử cấp phát</h2>
      <BhldTable items={items} showDate />
    </div>
  );
}

export function Panel({ title, subtitle, buttonText, onClick, disabled = false, children }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {buttonText}
        </button>
      </div>

      {children}
    </div>
  );
}