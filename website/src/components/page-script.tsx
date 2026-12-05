/**
 * The page's few lines of plain script, inline at the end of the body so they run before React loads. The page works
 * without them: they mark a hidden tab, so nothing animates in it, and give the nav its bar once the page scrolls.
 */
const JS = `(function(){
var d=document,h=d.documentElement;
function vis(){h.toggleAttribute('data-hidden',d.hidden)}
vis();d.addEventListener('visibilitychange',vis);
var nav=d.querySelector('.nav');
if(nav){var s=function(){nav.classList.toggle('stuck',scrollY>8)};s();addEventListener('scroll',s,{passive:true})}
})();`;

/** First thing in the body: marks that script runs (html.js), so the nav can start without its bar (globals.css). */
const FIRST = "document.documentElement.classList.add('js')";

export function FirstScript() {
  return <script dangerouslySetInnerHTML={{ __html: FIRST }} />;
}

export function PageScript() {
  return <script dangerouslySetInnerHTML={{ __html: JS }} />;
}
