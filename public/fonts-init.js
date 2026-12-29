(function () {
  var link = document.getElementById("ps-google-fonts");
  if (!link) return;
  function promote() {
    if (link.rel !== "stylesheet") {
      link.rel = "stylesheet";
    }
  }
  link.addEventListener("load", promote, { once: true });
  // If the preloaded stylesheet already finished before this deferred script ran, promote immediately.
  if (link.sheet) {
    promote();
  } else {
    setTimeout(promote, 0);
  }
})();
