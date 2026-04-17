// import React from "react";

// const Tab12 = ({ checkboxState, updateCheckboxState }) => {

//   const handleCheckboxChange = (e) => {
//     const { id, checked } = e.target;
//     const groupMap = {
//       T1_1: ["m7","m6","m5","m4","m3", "m2","m1",],
//       T1_4: ["m21", "m22", "m23", "m24", "m25", "m26",],
//       T1_5: ["m32", "m31", "m30", "m29", "m28", "m27",],
//       T1_8: ["m44", "m45", "m46", "m47", "m48", "m50",],
//       T1_10: ["m56", "m55", "m54", "m52", "m51",],
//       T1_12: ["m65", "m66", "m67", "m68", "m69", "m70",],
//       T1_13: ["m76", "m75", "m74", "m73", "m72", "m71",],
//       T1_16: ["m85", "m86"]
//     };

//     if (groupMap[id]){
//       updateCheckboxState(prevState =>{
//         const newState = {...prevState,[id]:checked};
//         groupMap[id].forEach(checkboxId =>{
//           newState[checkboxId] = checked;
//         })
//         return newState;
//       })
//     } else{
//       updateCheckboxState(prevState => {
//         const newState = { ...prevState, [id]: checked };
//         for (const groupId in groupMap) {
//           if (groupMap[groupId].includes(id)) {
//             newState[groupId] = groupMap[groupId].every(checkboxId => newState[checkboxId]);
//           }
//         }
//         return newState;
//       });
//     }
//   };

//   const renderCheckbox = (id, label) => (
//     <div key={id}>
//       <input
//         type="checkbox"
//         id={id}
//         checked={checkboxState[id]}
//         onChange={handleCheckboxChange}
//       />
//       <label> {label}</label>
//     </div>
//   );

//   return (
//     <div className="ml-10">
//       <div className="grid grid-cols-8 gap-2 mt-4 py-2  bg-white">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1 ">
//           <input
//             id="T1_1"
//             type="checkbox"
//             checked={checkboxState.T1_1}
//             onChange={handleCheckboxChange}
//           />
//           <span> T1.1</span>
//         </div>
//         {[ "m7","m6","m5","m4","m3", "m2","m1",].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>

//       <div className="grid grid-cols-8 gap-2 bg-white mt-4 py-2">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_4"
//             checked={checkboxState.T1_4}
//             onChange={handleCheckboxChange}
//             type="checkbox"
//           />{" "}
//           <span>T1.4</span>
//         </div>

//         {["m21", "m22", "m23", "m24", "m25", "m26",].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>

//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_5"
//             type="checkbox"
//             checked={checkboxState.T1_5}
//             onChange={handleCheckboxChange}
//           />
//           <span>T1.5</span>
//         </div>

//         {["m32", "m31", "m30", "m29", "m28", "m27",].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>

//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_8"
//             type="checkbox"
//             checked={checkboxState.T1_8}
//             onChange={handleCheckboxChange}
//           />
//           <span>T1.8</span>
//         </div>

//         {["m44", "m45", "m46", "m47", "m48", "m50",].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>

//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_10"
//             type="checkbox"
//             checked={checkboxState.T1_10}
//             onChange={handleCheckboxChange}
//           />
//           <span>T1.10</span>
//         </div>

//         {["m56", "m55", "m54", "m52", "m51",].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>

//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_12"
//             type="checkbox"
//             checked={checkboxState.T1_12}
//             onChange={handleCheckboxChange}
//           />
//           <span>T1.12</span>
//         </div>

//         {["m65", "m66", "m67", "m68", "m69", "m70",].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>

//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_13"
//             type="checkbox"
//             checked={checkboxState.T1_13}
//             onChange={handleCheckboxChange}
//           />
//           <span>T1.13</span>
//         </div>

//         {["m76", "m75", "m74", "m73", "m72", "m71",].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>
//       <div className="grid grid-cols-8 gap-2 mt-4 bg-white py-2">
//       <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_16"
//             type="checkbox"
//             checked={checkboxState.T1_16}
//             onChange={handleCheckboxChange}
//           />
//           <span>T1.16</span>
//         </div>

//         {["m85", "m86"].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>
//     </div>
//   );
// };

// export default Tab12;

import { Tag } from "antd";
import React from "react";

/* ===== CONFIG ===== */
const GROUPS = [
  { id: "T1_1", items: ["m7", "m6", "m5", "m4", "m3", "m2", "m1"] },
  { id: "T1_4", items: ["m21", "m22", "m23", "m24", "m25", "m26"] },
  { id: "T1_5", items: ["m32", "m31", "m30", "m29", "m28", "m27"] },
  { id: "T1_8", items: ["m44", "m45", "m46", "m47", "m48", "m50"] },
  { id: "T1_10", items: ["m56", "m55", "m54", "m52", "m51"] },
  { id: "T1_12", items: ["m65", "m66", "m67", "m68", "m69", "m70"] },
  { id: "T1_13", items: ["m76", "m75", "m74", "m73", "m72", "m71"] },
  { id: "T1_16", items: ["m85", "m86"] },
];

const Tab12 = ({ checkboxState, updateCheckboxState }) => {
  /* ===== HANDLE ===== */
  const handleChange = (id, checked) => {
    updateCheckboxState((prev) => {
      const newState = { ...prev, [id]: checked };

      const group = GROUPS.find((g) => g.id === id);

      // click group
      if (group) {
        group.items.forEach((item) => {
          newState[item] = checked;
        });
      } else {
        // click item
        GROUPS.forEach((g) => {
          if (g.items.includes(id)) {
            newState[g.id] = g.items.every((i) => newState[i]);
          }
        });
      }

      return newState;
    });
  };

  /* ===== RENDER ===== */
  return (
    <div className="ml-6">
      {GROUPS.map((group) => {
        const emptySlots = 7 - group.items.length;

        return (
          <div
            key={group.id}
            className="grid grid-cols-8 gap-2 mt-4 py-2 px-2 bg-white border border-gray-200 rounded-md shadow-sm"
          >
            {/* GROUP */}
            <div className="bg-yellow-400 flex items-center justify-center gap-1 rounded">
              <input
                type="checkbox"
                checked={checkboxState[group.id]}
                onChange={(e) => handleChange(group.id, e.target.checked)}
              />
              <span>{group.id.replace("_", ".")}</span>
            </div>


            {/* ITEMS */}
            {group.items.map((id) => (
              <div key={id} className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={checkboxState[id]}
                  onChange={(e) => handleChange(id, e.target.checked)}
                />
                <Tag color="blue">{id.replace("m", "")}</Tag>
              </div>
            ))}

            {/* EMPTY */}
            {Array.from({ length: emptySlots }).map((_, i) => (
              <div key={i} />
            ))}
          </div>
        );
      })}
    </div>
  );
};

export default Tab12;
