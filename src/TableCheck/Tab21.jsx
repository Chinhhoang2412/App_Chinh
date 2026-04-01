import React from 'react'

const Tab21 = ({ checkboxState, updateCheckboxState }) => {

  const handleCheckboxChange = (e) => {
    const { id, checked } = e.target;
    
    const groupMap = {
      T2_1: ["m201", "m202", "m203", "m204", "m205", "m206", "m207","m208",],
      T2_3: ["m236","m235","m234","m233","m232","m231","m230","m229",],
      T2_5: ["m237","m238","m239","m240","m241","m242","m243",],
      T2_7: ["m270","m269","m268","m267","m266","m265","m264","m263",],
    };

    if (groupMap[id]){
      updateCheckboxState(prevState =>{
        const newState = {...prevState,[id]:checked};
        groupMap[id].forEach(checkboxId =>{
          newState[checkboxId] = checked;
        })
        return newState;
      })
    } else{
      updateCheckboxState(prevState => {
        const newState = { ...prevState, [id]: checked };
        for (const groupId in groupMap) {
          if (groupMap[groupId].includes(id)) {
            newState[groupId] = groupMap[groupId].every(checkboxId => newState[checkboxId]);
          }
        }
        return newState;
      });
    }
  };

  const renderCheckbox = (id, label) => (
    <div key={id}>
      <input
        type="checkbox"
        id={id}
        checked={checkboxState[id]}
        onChange={handleCheckboxChange}
      />
      <label> {label}</label>
    </div>
  );

  return (
    <div className='w-1/2'>
      <div className="grid grid-cols-9 gap-2 mt-4 py-2  bg-white">
        <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1 ">
          <input
            id="T2_1"
            type="checkbox"
            checked={checkboxState.T2_1}
            onChange={handleCheckboxChange}
          />
          <span> T2.1</span>
        </div>
        {["m201", "m202", "m203", "m204", "m205", "m206", "m207","m208"].map(id => renderCheckbox(id, id.replace('m', '')))}
      </div>

      <div className="grid grid-cols-9 gap-2 mt-4 bg-white py-2">
        <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
          <input
            id="T2_3"
            checked={checkboxState.T2_3}
            onChange={handleCheckboxChange}
            type="checkbox"
          />
          <span>T2.3</span>
        </div>
        {["m236", "m235", "m234", "m233", "m232", "m231", "m230", "m229"].map(id => renderCheckbox(id, id.replace('m', '')))}
      </div>

      <div className="grid grid-cols-8 gap-2 mt-4 bg-white py-2">
        <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
          <input
            id="T2_5"
            checked={checkboxState.T2_5}
            onChange={handleCheckboxChange}
            type="checkbox"
          />
          <span>T2.5</span>
        </div>

        {["m237", "m238", "m239", "m240", "m241", "m242", "m243"].map(id => renderCheckbox(id, id.replace('m', '')))}
      </div>
      <div className="grid grid-cols-9 gap-2 mt-4 bg-white py-2">
        <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
          <input
            id="T2_7"
            checked={checkboxState.T2_7}
            onChange={handleCheckboxChange}
            type="checkbox"
          />
          <span>T2.7</span>
        </div>

        {["m270", "m269", "m268", "m267", "m266", "m265", "m264", "m263"].map(id => renderCheckbox(id, id.replace('m', '')))}
      </div>

    </div>
  )
}

export default Tab21
