//////////////////////////////////////////////////
// 🧠 LIGHTWEIGHT PERFORMANCE MONITOR
// Main-thread load estimate — NOT real hardware CPU %
//////////////////////////////////////////////////

console.log("🧠 cpu.js loaded (lightweight)");

(function () {

  const box = document.createElement("div");

  box.style.position = "fixed";
  box.style.top = "55%";
  box.style.right = "6px";

  box.style.padding = "4px 6px";
  box.style.fontSize = "10px";
  box.style.fontWeight = "600";

  box.style.background = "rgba(0,0,0,.5)";
  box.style.borderRadius = "6px";

  box.style.zIndex = "999999";
  box.style.pointerEvents = "none";

  document.body.appendChild(box);


  //////////////////////////////////////////////////
  // STATE
  //////////////////////////////////////////////////

  let load = 0;
  let longTaskTime = 0;

  let observer = null;


  //////////////////////////////////////////////////
  // LONG TASK MONITOR
  //////////////////////////////////////////////////

  if ("PerformanceObserver" in window) {

    try {

      observer = new PerformanceObserver(list => {

        for (const entry of list.getEntries()) {

          longTaskTime += entry.duration;

        }

      });

      observer.observe({
        type: "longtask",
        buffered: false
      });

    } catch (e) {

      // Long Task API unavailable
      observer = null;

    }

  }


  //////////////////////////////////////////////////
  // MAIN THREAD SAMPLE
  //////////////////////////////////////////////////

  function sample() {

    const start = performance.now();

    setTimeout(() => {

      const delay =
        performance.now() - start;

      /*
       * Expected timer delay is roughly a few ms.
       * Higher delay = busier main thread.
       */

      const timerLoad =
        Math.max(
          0,
          Math.min(
            100,
            (delay - 4) * 5
          )
        );


      //////////////////////////////////////////////////
      // LONG TASK LOAD
      //////////////////////////////////////////////////

      const taskLoad =
        Math.max(
          0,
          Math.min(
            100,
            longTaskTime / 5
          )
        );

      longTaskTime = 0;


      //////////////////////////////////////////////////
      // COMBINE
      //////////////////////////////////////////////////

      const target =
        Math.max(
          timerLoad,
          taskLoad
        );


      //////////////////////////////////////////////////
      // SMOOTH
      //////////////////////////////////////////////////

      load =
        load * 0.75 +
        target * 0.25;


      //////////////////////////////////////////////////
      // UI
      //////////////////////////////////////////////////

      const value =
        Math.round(load);


      if (value < 30) {

        box.style.color = "#0f0";

      } else if (value < 60) {

        box.style.color = "#ff0";

      } else {

        box.style.color = "#f00";

      }


      box.textContent =
        `CPU: ${value}%`;


      //////////////////////////////////////////////////
      // NEXT SAMPLE
      //////////////////////////////////////////////////

      setTimeout(sample, 500);

    }, 0);

  }


  //////////////////////////////////////////////////
  // START
  //////////////////////////////////////////////////

  sample();


})();