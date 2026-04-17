import { Tabs } from "antd";
import ChuaGiao from "./ChuaGiao";
import DaGiao from "./DaGiao";

const QL_Shipping = () => {
  const items = [
    {
      key: "chua",
      label: "CHUẨN BỊ HÀNG",
      children: <ChuaGiao />,
    },
    {
      key: "da",
      label: "GIAO HÀNG",
      children: <DaGiao />,
    },
  ];

  return (
    <div className="p-4">
      <Tabs defaultActiveKey="chua" items={items} />
    </div>
  );
};

export default QL_Shipping;