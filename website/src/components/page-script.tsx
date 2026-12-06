/**
 * The page's few lines of plain script, inline at the end of the body so they run before React loads. The page works
 * without them: they mark a hidden tab (nothing animates in it), give the nav its bar once the page scrolls, fade
 * blocks up as they scroll in (.rv gets .in), and show the small download bar while the hero's buttons and the final
 * ones are both off screen.
 */
const JS = `(function(){
var d=document,h=d.documentElement;
function vis(){h.toggleAttribute('data-hidden',d.hidden)}
vis();d.addEventListener('visibilitychange',vis);
var nav=d.querySelector('.nav');
if(nav){var s=function(){nav.classList.toggle('stuck',scrollY>8)};s();addEventListener('scroll',s,{passive:true})}
if(!('IntersectionObserver' in window)){h.classList.add('no-io');return}
var rv=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');rv.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
d.querySelectorAll('.rv').forEach(function(el){rv.observe(el)});
var dock=d.getElementById('dockcta'),top=d.getElementById('hero-cta'),fin=d.getElementById('get'),a=true,b=false;
if(dock&&top&&fin){
  var up=function(){dock.classList.toggle('show',!a&&!b)};
  new IntersectionObserver(function(es){a=es[0].isIntersecting||es[0].boundingClientRect.top>0;up()}).observe(top);
  new IntersectionObserver(function(es){b=es[0].isIntersecting;up()},{threshold:.2}).observe(fin);
}
})();`;

/** First thing in the body: marks that script runs (html.js), so blocks can wait to fade in and the nav starts clear. */
const FIRST = "document.documentElement.classList.add('js')";

export function FirstScript() {
  return <script dangerouslySetInnerHTML={{ __html: FIRST }} />;
}

export function PageScript() {
  return <script dangerouslySetInnerHTML={{ __html: JS }} />;
}
