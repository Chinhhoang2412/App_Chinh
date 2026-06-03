import React from "react";

const ShiftBlock = ({
  shiftId,
  label,
  menuText,
  baseValue,
  tangValue,
  giamValue,
  onChange,
  showBase = true,
  showAdjust = true,
  disabled = false,
  message = "",
}) => {
  const isFullyHidden = !showBase && !showAdjust;

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 shadow-sm transition hover:shadow-md">
      <div className="flex justify-between items-center mb-3">
        <h4 className="font-bold text-blue-700">{label}</h4>
      </div>

      {menuText !== undefined && (
        <p className="text-sm text-gray-600 mb-3 italic min-h-10 line-clamp-2">
          <span className="font-medium">Món:</span> {menuText || "Chưa có"}
        </p>
      )}

      {message && (
        <div className="mb-3 text-xs bg-blue-50 text-blue-700 border border-blue-100 rounded p-2">
          {message}
        </div>
      )}

      <div className="space-y-3">
        {showBase && (
          <div className="flex items-center justify-between gap-3">
            <label className="text-sm text-gray-700">Đăng ký gốc:</label>
            <input
              type="number"
              name={shiftId}
              min="0"
              value={baseValue ?? ""}
              onChange={onChange}
              disabled={disabled}
              className="w-24 border border-gray-300 rounded p-1 text-center font-semibold focus:ring-blue-500 disabled:bg-gray-200 disabled:cursor-not-allowed"
            />
          </div>
        )}

        {showAdjust && (
          <>
            <div className="flex items-center justify-between gap-3">
              <label className="text-sm text-green-600 font-medium">
                Báo tăng (+):
              </label>
              <input
                type="number"
                name={`${shiftId}_tang`}
                min="0"
                value={tangValue ?? ""}
                onChange={onChange}
                disabled={disabled}
                className="w-24 border border-green-300 bg-green-50 rounded p-1 text-center focus:ring-green-500 disabled:bg-gray-200 disabled:cursor-not-allowed"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="text-sm text-red-600 font-medium">
                Báo giảm (-):
              </label>
              <input
                type="number"
                name={`${shiftId}_giam`}
                min="0"
                value={giamValue ?? ""}
                onChange={onChange}
                disabled={disabled}
                className="w-24 border border-red-300 bg-red-50 rounded p-1 text-center focus:ring-red-500 disabled:bg-gray-200 disabled:cursor-not-allowed"
              />
            </div>
          </>
        )}

        {isFullyHidden && (
          <div className="text-sm text-gray-500 italic bg-gray-100 border border-gray-200 rounded p-2">
            Đã khóa chỉnh sửa.
          </div>
        )}
      </div>
    </div>
  );
};

export default ShiftBlock;