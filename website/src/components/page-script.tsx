/**
 * The page's few lines of plain script, inline at the end of the body so they run before React loads. The page works
 * without them: they pause what is off screen, give the nav its bar, and start the two scroll-in pieces (data-go):
 * "once" plays each time the block scrolls in, "loop" plays, rests and plays again while it is on screen.
 */
const JS = `(function(){
var d=document,h=d.documentElement,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.setAttribute('data-vis',e.isIntersecting?'1':'0')})});
  d.querySelectorAll('[data-watch]').forEach(function(el){io.observe(el)});
  d.querySelectorAll('[data-go]').forEach(function(el){
    var loop=el.getAttribute('data-go')==='loop'&&!still,t;
    function cycle(){el.classList.add('go');t=setTimeout(function(){el.classList.remove('go');t=setTimeout(cycle,2600)},6200)}
    new IntersectionObserver(function(es){
      clearTimeout(t);
      if(!es[0].isIntersecting){el.classList.remove('go');return}
      if(loop)t=setTimeout(cycle,1500);else el.classList.add('go');
    },{threshold:.35}).observe(el);
  });
}else{d.querySelectorAll('[data-go]').forEach(function(el){el.classList.add('go')})}
function vis(){h.toggleAttribute('data-hidden',d.hidden)}
vis();d.addEventListener('visibilitychange',vis);
var nav=d.querySelector('.nav');
if(nav){var s=function(){nav.classList.toggle('stuck',scrollY>8)};s();addEventListener('scroll',s,{passive:true})}
})();`;

/** First thing in the body: marks that script runs (html.js), so the nav can start see-through (globals.css). */
const FIRST = "document.documentElement.classList.add('js')";

export function FirstScript() {
  return <script dangerouslySetInnerHTML={{ __html: FIRST }} />;
}

export function PageScript() {
  return <script dangerouslySetInnerHTML={{ __html: JS }} />;
}
