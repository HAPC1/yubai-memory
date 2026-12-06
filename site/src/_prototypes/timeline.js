// 七幕滚动时间线（骨架版）
// 只做三件事：幕激活态、右缘指示器、幕进入时的入场动画钩子。
// 真动效（GSAP ScrollTrigger、视频 scrub）在资产阶段从这里接入。

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const acts = Array.from(document.querySelectorAll('.act'));
const dots = Array.from(document.querySelectorAll('#act-indicator span'));

function setActive(i) {
  acts.forEach((a, j) => a.classList.toggle('is-active', j === i));
  dots.forEach((d, j) => d.classList.toggle('on', j === i));
}

acts.forEach((act, i) => {
  ScrollTrigger.create({
    trigger: act,
    start: 'top 60%',     // 幕顶部滚到视口 60% 线时算进入
    end: 'bottom 40%',
    onEnter: () => setActive(i),
    onEnterBack: () => setActive(i),
  });
});

// 首幕默认激活
setActive(0);

// 资产阶段的接入点：
// - 视频 scrub：act 进入时 video.currentTime = progress * duration
//   （先用 ScrollTrigger onUpdate 拿 progress，绑到 transition-slot 里的 <video>）
// - 真图入场：把 .ph 的 opacity/transform 动画换成 gsap.fromTo 精调
console.log('[timeline] acts:', acts.length);
