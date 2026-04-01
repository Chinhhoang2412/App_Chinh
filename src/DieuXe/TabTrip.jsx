import React, { useState } from "react";
import PendingTrip from "./Trip/PendingTrip";
import ApprovedTrip from "./Trip/ApprovedTrip";
import { Link } from "react-router-dom";
import Complete from "./Trip/Complete";
import MyOrder from "./Trip/MyOrder";

const TabTrip = () => {
  const [activeTab, setActiveTab] = useState("pending");

  return (
    <div>
      <div className="flex justify-between">
        <Link to="/" className="bg-gray-200 border rounded-md px-4 py-2">
          Quay lại
        </Link>
        <button
          className={`px-4 py-2 border rounded-md ${
            activeTab === "order" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
          onClick={() => setActiveTab("order")}
        >
          Tạo yêu cầu
        </button>
        <button
          className={`px-4 py-2 border rounded-md ${
            activeTab === "pending" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
          onClick={() => setActiveTab("pending")}
        >
          Chờ duyệt (Phòng ban)
        </button>
        <button
          className={`px-4 py-2 border rounded-md ${
            activeTab === "approved" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
          onClick={() => setActiveTab("approved")}
        >
          Đã duyệt (HCNS)
        </button>
        <button
          className={`px-4 py-2 border rounded-md ${
            activeTab === "complete" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
          onClick={() => setActiveTab("complete")}
        >
          Hoàn thành
        </button>
        <div></div>
      </div>
      <div>
        {activeTab === "order" && <MyOrder />}
        {activeTab === "pending" && <PendingTrip />}
        {activeTab === "approved" && <ApprovedTrip />}
        {activeTab === "complete" && <Complete />}
      </div>
    </div>
  );
};

export default TabTrip;
