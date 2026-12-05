document.addEventListener('DOMContentLoaded',()=>{
  const buttons=[...document.querySelectorAll('[data-filter]')],cards=[...document.querySelectorAll('[data-category]')],status=document.querySelector('.filter-status');
  function filter(key){
    let count=0;
    cards.forEach(card=>{const show=key==='all'||card.dataset.category===key;card.hidden=!show;if(show)count++});
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));
    if(status)status.textContent=count+'개 프로젝트 표시';
  }
  buttons.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.filter)));
  document.querySelectorAll('[data-expand]').forEach(b=>b.addEventListener('click',()=>{
    if(b.dataset.expand==='open')filter('all');
    document.querySelectorAll('.inline-project').forEach(d=>d.open=b.dataset.expand==='open');
  }));
  document.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{
    if(!d.open)d.querySelectorAll('video').forEach(v=>v.pause());
  }));
  document.querySelectorAll('[data-gallery-step]').forEach(button=>{
    button.addEventListener('click',()=>{
      const strip=button.closest('.project-gallery').querySelector('.gallery-grid');
      strip.scrollBy({left:Number(button.dataset.galleryStep)*Math.max(120,strip.clientWidth-30),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
  });
  const dlg=document.querySelector('.lightbox');
  if(dlg){
    let images=[], index=0;
    const controls=dlg.querySelector('.photo-controls');
    function display(position){
      index=(position+images.length)%images.length;
      const current=images[index], im=dlg.querySelector('img');
      im.src=current.dataset.image;
      im.alt=current.dataset.caption||'';
      dlg.querySelector('p').textContent=im.alt;
      controls.hidden=images.length<2;
      controls.querySelector('span').textContent=(index+1)+' / '+images.length;
    }
    document.querySelectorAll('button[data-image]').forEach(b=>b.addEventListener('click',()=>{
      const group=b.closest('.project-gallery,.article,.inline-content')||b.parentElement;
      images=[...group.querySelectorAll('button[data-image]')];
      display(images.indexOf(b));
      dlg.showModal();
    }));
    controls.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>display(index+Number(b.dataset.step))));
    dlg.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        display(index+(e.key==='ArrowLeft'?-1:1));
      }
    });
    dlg.querySelector('button').addEventListener('click',()=>dlg.close());
    dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  }
});
