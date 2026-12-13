/* 主题初始化：必须在首帧绘制前执行，放在 <head> 里同步加载 */
(function () {
  try {
    var t = localStorage.getItem("zidurile-theme");
    var dark = t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  } catch (e) {}
})();
