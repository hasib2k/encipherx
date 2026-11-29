// Runs before first paint (inline in <head>) so the page never flashes the wrong theme or motion level.
// Its SHA-256 is added to the Content-Security-Policy by scripts/postbuild.mjs.
// data-motion: "full" by default for every visitor (all animations and smooth scrolling, whatever the
// OS setting), or "off" when the visitor switched animations off with the header toggle (remembered).
export const THEME_INIT = `(function(){var d=document.documentElement,p="dark",m=null;try{p=localStorage.getItem("enc-theme")||"dark";m=localStorage.getItem("enc-motion")}catch(e){}var t=p==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p;d.dataset.theme=t;d.dataset.pref=p;d.dataset.motion=m==="off"?"off":"full";d.dataset.js="1";try{if(sessionStorage.getItem("enc-booted"))d.dataset.booted="1"}catch(e){}})()`;
