//////////////////////////////////////////////////
// 🚀 ADAPTIVE ENGINE
//////////////////////////////////////////////////

console.log("🚀 adaptive.js loaded");

//////////////////////////////////////////////////
// 🌍 PERFORMANCE MODE
//////////////////////////////////////////////////

window.performanceMode =
  window.performanceMode || "high";

//////////////////////////////////////////////////
// 🧠 GLOBAL STORAGE
//////////////////////////////////////////////////

window.ADAPTIVE =
  window.ADAPTIVE || {};

//////////////////////////////////////////////////
// 🔴 MASTER SWITCH
//
// false = EVERYTHING OFF
// true  = adaptive system ON
//////////////////////////////////////////////////

window.ADAPTIVE_ENABLED = false;


//////////////////////////////////////////////////
// 📦 LOAD ADAPTIVE FILE
//////////////////////////////////////////////////

window.loadAdaptive =
async function(id){

  // 🔴 COMPLETELY DISABLED
  if(!window.ADAPTIVE_ENABLED){

    return;

  }

  // Already loaded
  if(window.ADAPTIVE?.[id])
    return;


  const s =
    document.createElement("script");

  s.src =
    `page_config/adaptive_system/adaptive_loader_${id}.js`;


  await new Promise((resolve, reject) => {

    s.onload = resolve;

    s.onerror = reject;

    document.body.appendChild(s);

  });

};


//////////////////////////////////////////////////
// 🎨 APPLY ADAPTIVE
//////////////////////////////////////////////////

window.applyAdaptive =
async function(page){

  // 🔴 COMPLETELY DISABLED
  if(!window.ADAPTIVE_ENABLED){

    return;

  }


  const config =
    window.PAGE_CONFIG?.[page];

  if(!config?.adaptive)
    return;


  const id =
    config.adaptive;


  await window.loadAdaptive(id);


  const adaptive =
    window.ADAPTIVE?.[id];

  if(!adaptive)
    return;


  const root =
    document.documentElement;


  for(const file in adaptive){

    if(file === "load")
      continue;


    const modeData =
      adaptive[file]?.[
        window.performanceMode
      ];


    if(!modeData)
      continue;


    for(const key in modeData){

      if(
        typeof modeData[key] !==
        "object"
      ){

        root.style.setProperty(
          `--${key}`,
          modeData[key]
        );

      }

    }

  }

};


//////////////////////////////////////////////////
// ⚡ GET ADAPTIVE DATA
//////////////////////////////////////////////////

window.getAdaptiveData =
function(file){

  // 🔴 COMPLETELY DISABLED
  if(!window.ADAPTIVE_ENABLED){

    return {};

  }


  const page =
    window.CURRENT_PAGE;

  const config =
    window.PAGE_CONFIG?.[page];

  if(!config?.adaptive)
    return {};


  const id =
    config.adaptive;


  const data =
    window.ADAPTIVE?.[id]?.[file];


  if(!data)
    return {};


  return (
    data[
      window.performanceMode
    ] || {}
  );

};