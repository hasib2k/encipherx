// Runs before first paint (inline in <head>) so the page never flashes the wrong theme.
// Its SHA-256 is added to the Content-Security-Policy by scripts/postbuild.mjs.
// data-motion is always "full": every animation and smooth scrolling play on every device,
// whatever the OS reduced-motion setting. A stale "off" left by the old header toggle is cleared.
export const THEME_INIT = `(function(){var d=document.documentElement,p="dark";try{p=localStorage.getItem("enc-theme")||"dark";localStorage.removeItem("enc-motion")}catch(e){}var t=p==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p;d.dataset.theme=t;d.dataset.pref=p;d.dataset.motion="full";d.dataset.js="1";try{if(sessionStorage.getItem("enc-booted"))d.dataset.booted="1"}catch(e){}})()`;
