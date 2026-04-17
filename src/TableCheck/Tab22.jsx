// import React from 'react'

// const Tab22 = ({ checkboxState, updateCheckboxState }) => {
//   const handleCheckboxChange = (e) => {
//     const { id, checked } = e.target;
//     const groupMap = {
//       T2_2: ["m209", "m210", "m211", "m212", "m214", "m215", "m216", "m217", "m218", "m219",],
//       T2_4: ["m228", "m227", "m226", "m225", "m224", "m223", "m222", "m221", "m220",],
//       T2_6: ["m244", "m245", "m246", "m247", "m248", "m250", "m251", "m252",],
//       T2_8: ["m262", "m261", "m260", "m259", "m258", "m257", "m256", "m255", "m254",],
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
//     <div className='w-1/2'>
//       <div className="grid grid-cols-11 gap-2 mt-4 py-2  bg-white">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1 ">
//           <input
//             id="T2_2"
//             type="checkbox"
//             checked={checkboxState.T2_2}
//             onChange={handleCheckboxChange}
//           />
//           <span> T2.2</span>
//         </div>
//         {["m209", "m210", "m211", "m212", "m214", "m215", "m216", "m217", "m218", "m219"].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>

//       <div className="grid grid-cols-10 gap-2 mt-4 bg-white py-2">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T2_4"
//             checked={checkboxState.T2_4}
//             onChange={handleCheckboxChange}
//             type="checkbox"
//           />
//           <span>T2.4</span>
//         </div>
//         {["m228", "m227", "m226", "m225", "m224", "m223", "m222", "m221", "m220"].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>

//       <div className="grid grid-cols-9 gap-2 mt-4 bg-white py-2">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T2_6"
//             checked={checkboxState.T2_6}
//             onChange={handleCheckboxChange}
//             type="checkbox"
//           />
//           <span>T2.6</span>
//         </div>
//         {["m244", "m245", "m246", "m247", "m248", "m250", "m251", "m252"].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>
//       <div className="grid grid-cols-10 gap-2 mt-4 bg-white py-2">
//         <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
//           <input
//             id="T2_8"
//             checked={checkboxState.T2_8}
//             onChange={handleCheckboxChange}
//             type="checkbox"
//           />
//           <span>T2.8</span>
//         </div>
//         {["m262", "m261", "m260", "m259", "m258", "m257", "m256", "m255", "m254"].map(id => renderCheckbox(id, id.replace('m', '')))}
//       </div>
//     </div>
//   )
// }

// export default Tab22

import { Tag } from "antd";
import React from "react";

/* ===== CONFIG ===== */
const GROUPS = [
  { id: "T2_2", items: ["m209","m210","m211","m212","m214","m215","m216","m217","m218","m219"] },
  { id: "T2_4", items: ["m228","m227","m226","m225","m224","m223","m222","m221","m220"] },
  { id: "T2_6", items: ["m244","m245","m246","m247","m248","m250","m251","m252"] },
  { id: "T2_8", items: ["m262","m261","m260","m259","m258","m257","m256","m255","m254"] },
];

const TOTAL_COLS = 11; // chuẩn hóa 1 layout

const Tab22 = ({ checkboxState, updateCheckboxState }) => {

  /* ===== HANDLE ===== */
  const handleChange = (id, checked) => {
    updateCheckboxState((prev) => {
      const newState = { ...prev, [id]: checked };

      const group = GROUPS.find(g => g.id === id);

      if (group) {
        group.items.forEach(item => {
          newState[item] = checked;
        });
      } else {
        GROUPS.forEach(g => {
          if (g.items.includes(id)) {
            newState[g.id] = g.items.every(i => newState[i]);
          }
        });
      }

      return newState;
    });
  };

  /* ===== RENDER ===== */
  return (
    <div>
      {GROUPS.map(group => {
        const emptySlots = TOTAL_COLS - 1 - group.items.length;

        return (
          <div
            key={group.id}
            className="grid grid-cols-11 gap-2 mt-4 py-2 px-2 bg-white border border-gray-200 rounded-md shadow-sm"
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

            {/* ITEMS (luôn start) */}
            {group.items.map(id => (
              <div key={id} className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={checkboxState[id]}
                  onChange={(e) => handleChange(id, e.target.checked)}
                />
                <Tag color="blue">{id.replace("m", "")}</Tag>
              </div>
            ))}

            {/* EMPTY (đẩy cuối) */}
            {Array.from({ length: emptySlots }).map((_, i) => (
              <div key={i} />
            ))}
          </div>
        );
      })}
    </div>
  );
};

export default Tab22;