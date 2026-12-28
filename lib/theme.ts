/*
 * Runs in <head>, before the first paint, so the page never flashes in the other theme.
 * It uses what the person chose last time, or else what their system prefers.
 */
export const themeScript = `(function(){try{
var saved=localStorage.getItem("theme");
var dark=saved?saved==="dark":matchMedia("(prefers-color-scheme: dark)").matches;
document.documentElement.classList.toggle("dark",dark);
}catch(e){}})()`;
