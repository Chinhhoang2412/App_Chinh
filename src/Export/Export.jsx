import React, { useState } from "react";
import SX from "./SX";
import In from "./In";
import Hot from "./Hot";
import Lr from "./Lr";

const Export = () => {
  const [activeTab, setActiveTab] = useState("sx");

  const renderTabContent = () => {
    switch (activeTab) {
      case "sx":
        return <SX />;
      case "in":
        return <In />;
      case "hot":
        return <Hot />;
      case "lap_rap":
        return <Lr />;
      default:
        return <SX />;
    }
  };

  return (
    <div className="p-4">
      {/* Tabs */}
      <div className="flex border-b">
        {[
          { id: "sx", label: "Sản xuất" },
          { id: "in", label: "In" },
          { id: "hot", label: "Hot" },
          { id: "lap_rap", label: "Lắp ráp" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-lg font-semibold border-b-2 transition-colors duration-300 ${
              activeTab === tab.id ? "border-blue-500 text-blue-500" : "border-transparent hover:text-blue-400"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {/* Tab Content */}
      <div className="mt-4">{renderTabContent()}</div>
    </div>
  );
};

export default Export;
