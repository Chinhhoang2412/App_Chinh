// import React from "react";

// const Tab11 = ({ checkboxState, updateCheckboxState }) => {
//   const handleCheckboxChange = (e) => {
//     const { id, checked } = e.target;

//     const groupMap = {
//       T1_2: ["m14", "m12", "m11", "m10", "m9", "m8"],
//       T1_3: ["m15", "m87", "m16", "m17", "m18", "m19", "m20"],
//       T1_6: ["m38", "m37", "m36", "m35", "m34", "m33"],
//       T1_7: ["m39", "m40", "m41", "m42", "m43"],
//       T1_9: ["m60", "m59", "m58", "m57"],
//       T1_11: ["m61", "m62", "m63", "m64"],
//       T1_14: ["m80", "m79", "m78", "m77"],
//       T1_15: ["m81", "m82", "m83", "m84"],
//     };

//     if (groupMap[id]) {
//       updateCheckboxState((prevState) => {
//         const newState = { ...prevState, [id]: checked };
//         groupMap[id].forEach((checkboxId) => {
//           newState[checkboxId] = checked;
//         });
//         return newState;
//       });
//     } else {
//       updateCheckboxState((prevState) => {
//         const newState = { ...prevState, [id]: checked };
//         for (const groupId in groupMap) {
//           if (groupMap[groupId].includes(id)) {
//             newState[groupId] = groupMap[groupId].every(
//               (checkboxId) => newState[checkboxId]
//             );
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
//     <div>
//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white border border-gray-200 rounded-md">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1 ">
//           <input
//             id="T1_2"
//             type="checkbox"
//             checked={checkboxState.T1_2}
//             onChange={handleCheckboxChange}
//           />
//           <span> T1.2</span>
//         </div>
//         <div></div>
//         {["m14", "m12", "m11", "m10", "m9", "m8"].map((id) =>
//           renderCheckbox(id, id.replace("m", ""))
//         )}
//       </div>

//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white border border-gray-200 rounded-md">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_3"
//             checked={checkboxState.T1_3}
//             onChange={handleCheckboxChange}
//             type="checkbox"
//           />{" "}
//           <span>T1.3</span>
//         </div>
//         {["m15", "m87", "m16", "m17", "m18", "m19", "m20"].map((id) =>
//           renderCheckbox(id, id.replace("m", ""))
//         )}
//       </div>

//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white border border-gray-200 rounded-md">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_6"
//             type="checkbox"
//             checked={checkboxState.T1_6}
//             onChange={handleCheckboxChange}
//           />
//           <span>T1.6</span>
//         </div>

//         <div className=""></div>
//         {["m38", "m37", "m36", "m35", "m34", "m33"].map((id) =>
//           renderCheckbox(id, id.replace("m", ""))
//         )}
//       </div>

//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white border border-gray-200 rounded-md">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_7"
//             type="checkbox"
//             checked={checkboxState.T1_7}
//             onChange={handleCheckboxChange}
//           />
//           <span>T1.7</span>
//         </div>

//         <div className=""></div>
//         <div className=""></div>
//         {["m39", "m40", "m41", "m42", "m43"].map((id) =>
//           renderCheckbox(id, id.replace("m", ""))
//         )}
//       </div>

//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white border border-gray-200 rounded-md">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_9"
//             type="checkbox"
//             checked={checkboxState.T1_9}
//             onChange={handleCheckboxChange}
//           />
//           <span>T1.9</span>
//         </div>
//         <div className=""></div>
//         <div className=""></div>
//         <div className=""></div>
//         {["m60", "m59", "m58", "m57"].map((id) =>
//           renderCheckbox(id, id.replace("m", ""))
//         )}
//       </div>

//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white border border-gray-200 rounded-md">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_11"
//             type="checkbox"
//             checked={checkboxState.T1_11}
//             onChange={handleCheckboxChange}
//           />
//           <span>T1.11</span>
//         </div>
//         <div className=""></div>
//         <div className=""></div>
//         <div className=""></div>
//         {["m61", "m62", "m63", "m64"].map((id) =>
//           renderCheckbox(id, id.replace("m", ""))
//         )}
//       </div>

//       <div className="grid grid-cols-8 gap-2 mt-4 py-2 bg-white border border-gray-200 rounded-md">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_14"
//             type="checkbox"
//             checked={checkboxState.T1_14}
//             onChange={handleCheckboxChange}
//           />
//           <span>T.14</span>
//         </div>
//         <div className=""></div>
//         <div className=""></div>
//         <div className=""></div>

//         {["m80", "m79", "m78", "m77"].map((id) =>
//           renderCheckbox(id, id.replace("m", ""))
//         )}
//       </div>
//       <div className="grid grid-cols-8 gap-2 mt-4 bg-white py-2 border border-gray-200 rounded-md">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T1_15"
//             type="checkbox"
//             checked={checkboxState.T1_15}
//             onChange={handleCheckboxChange}
//           />
//           <span>T.15</span>
//         </div>
//         <div></div>
//         <div></div>
//         <div></div>
//         {["m81", "m82", "m83", "m84"].map((id) =>
//           renderCheckbox(id, id.replace("m", ""))
//         )}
//       </div>
//     </div>
//   );
// };

// export default Tab11;

import { Tag } from "antd";
import React from "react";

/* ===== CONFIG ===== */
const GROUPS = [
  { id: "T1_2", items: ["m14", "m12", "m11", "m10", "m9", "m8"] },
  { id: "T1_3", items: ["m15", "m87", "m16", "m17", "m18", "m19", "m20"] },
  { id: "T1_6", items: ["m38", "m37", "m36", "m35", "m34", "m33"] },
  { id: "T1_7", items: ["m39", "m40", "m41", "m42", "m43"] },
  { id: "T1_9", items: ["m60", "m59", "m58", "m57"] },
  { id: "T1_11", items: ["m61", "m62", "m63", "m64"] },
  { id: "T1_14", items: ["m80", "m79", "m78", "m77"] },
  { id: "T1_15", items: ["m81", "m82", "m83", "m84"] },
];

const Tab11 = ({ checkboxState, updateCheckboxState }) => {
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
    <div>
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
                onChange={(e) =>
                  handleChange(group.id, e.target.checked)
                }
              />
              <span>{group.id.replace("_", ".")}</span>
            </div>

            {/* EMPTY SLOT AUTO */}
            {Array.from({ length: emptySlots }).map((_, i) => (
              <div key={i} />
            ))}

            {/* ITEMS */}
            {group.items.map((id) => (
              <div key={id} className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={checkboxState[id]}
                  onChange={(e) =>
                    handleChange(id, e.target.checked)
                  }
                />
                <Tag color="blue">{id.replace("m", "")}</Tag>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

export default Tab11;