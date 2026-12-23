/**
 * The page's few lines of plain script. The first runs before anything is drawn: it marks which system the visitor is
 * on, so the right download comes first. The second makes "Send the link to my computer" share the page's address, or
 * copy it where there is no share sheet. Without script the page shows both downloads.
 */
const FIRST = `(function(n,h){
var u=n.userAgent,touch=n.maxTouchPoints>1&&/Mac/.test(n.platform);
h.dataset.os=/iPhone|iPad|iPod|Android/.test(u)||touch?'phone':/Win/.test(n.platform)?'windows':'mac';
})(navigator,document.documentElement)`;

const LAST = `document.addEventListener('click',function(e){
var b=e.target.closest&&e.target.closest('[data-send]');if(!b)return;
var url=location.origin+'/',say=function(t){var was=b.textContent;b.textContent=t;setTimeout(function(){b.textContent=was},2400)};
if(navigator.share)navigator.share({title:'Surfers',url:url}).catch(function(){});
else if(navigator.clipboard)navigator.clipboard.writeText(url).then(function(){say('Link copied')},function(){say(url)});
else say(url);
})`;

export function FirstScript() {
  return <script dangerouslySetInnerHTML={{ __html: FIRST }} />;
}

export function LastScript() {
  return <script dangerouslySetInnerHTML={{ __html: LAST }} />;
}
