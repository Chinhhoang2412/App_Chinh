import React from "react";

const OrderHeader = ({
  ngay_can_dat,
  bo_phan,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <div>
        <label
          htmlFor="ngay_can_dat"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Ngày đặt *
        </label>
        <input
          id="ngay_can_dat"
          type="date"
          name="ngay_can_dat"
          value={ngay_can_dat || ""}
          onChange={onChange}
          disabled={disabled}
          required
          className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
        />
      </div>

      <div>
        <label
          htmlFor="bo_phan"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Bộ phận
        </label>
        <input
          id="bo_phan"
          type="text"
          name="bo_phan"
          value={bo_phan || ""}
          readOnly
          className="w-full border border-gray-300 rounded-md p-2 bg-gray-100 text-gray-700 cursor-not-allowed"
        />

      </div>
    </div>
  );
};

export default OrderHeader;