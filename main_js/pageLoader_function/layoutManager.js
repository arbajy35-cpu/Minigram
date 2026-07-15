window.applyLayout = function(layout) {

  document.getElementById("appbar")?.style
    .setProperty("display",
      layout?.appbar === false ? "none" : "flex"
    );

  document.getElementById("bottomNav")?.style
    .setProperty("display",
      layout?.bottomNav === false ? "none" : "flex"
    );

};