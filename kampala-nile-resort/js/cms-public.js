(()=>{
 const filename=location.pathname.split('/').pop();
 const page=filename==='index.html'||!filename?'home':filename.replace('.html','');
 const key='moonPageContent';
 function apply(){
  let data={};try{data=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}
  const pageData=data[page];if(!pageData)return;
  ['h1','h2','h3','p'].forEach(tag=>Object.entries(pageData[tag]||{}).forEach(([index,v])=>{
   const el=document.querySelectorAll(tag)[Number(index)];if(el&&typeof v.text==='string')el.textContent=v.text;
  }));
  Object.entries(pageData.img||{}).forEach(([index,v])=>{const el=document.querySelectorAll('img')[Number(index)];if(!el)return;if(v.src)el.setAttribute('src',v.src);el.setAttribute('alt',v.alt||'');});
  Object.entries(pageData.background||{}).forEach(([index,v])=>{const el=document.querySelectorAll('[style*="background"]')[Number(index)];if(!el)return;if(v.src)el.style.backgroundImage=`url("${v.src.replace(/"/g,'%22')}")`;});
  Object.values(pageData.cssBackground||{}).forEach(v=>{if(!v.selector||!v.src)return;try{const el=document.querySelectorAll(v.selector)[Number(v.matchIndex)||0];if(el)el.style.backgroundImage=`url("${v.src.replace(/"/g,'%22')}")`;}catch(e){}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
 window.addEventListener('storage',e=>{if(e.key===key)apply()});
})();