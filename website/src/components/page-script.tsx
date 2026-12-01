/**
 * The page's few lines of plain script, inline at the end of the body so they run before React loads. The page works
 * without them: they only pause what is off screen, give the nav its bar and make "Watch it work" replay the demo.
 */
const JS = `(function(){
var d=document,h=d.documentElement;
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.setAttribute('data-vis',e.isIntersecting?'1':'0')})});
  d.querySelectorAll('[data-watch]').forEach(function(el){io.observe(el)});
}
function vis(){h.toggleAttribute('data-hidden',d.hidden)}
vis();d.addEventListener('visibilitychange',vis);
var nav=d.querySelector('.nav');
if(nav){var s=function(){nav.classList.toggle('stuck',scrollY>8)};s();addEventListener('scroll',s,{passive:true})}
d.querySelectorAll('[data-replay]').forEach(function(a){a.addEventListener('click',function(e){
  var el=d.getElementById(a.getAttribute('href').slice(1));if(!el)return;e.preventDefault();
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({behavior:still?'auto':'smooth',block:'center'});
  if(el.getAnimations)el.getAnimations({subtree:true}).forEach(function(x){x.currentTime=0});
})});
})();`;

/** First thing in the body: marks that script runs (html.js), so the nav can start see-through (globals.css). */
const FIRST = "document.documentElement.classList.add('js')";

export function FirstScript() {
  return <script dangerouslySetInnerHTML={{ __html: FIRST }} />;
}

export function PageScript() {
  return <script dangerouslySetInnerHTML={{ __html: JS }} />;
}
