document.addEventListener('DOMContentLoaded',()=>{
  const themeButton=document.querySelector('[data-theme-toggle]');
  if(themeButton){
    const preference=matchMedia('(prefers-color-scheme: dark)');
    const applyTheme=dark=>{
      document.documentElement.dataset.theme=dark?'dark':'light';
      themeButton.setAttribute('aria-pressed',String(dark));
    };
    let savedTheme;
    try{savedTheme=localStorage.getItem('portfolio-theme')}catch{}
    applyTheme(savedTheme?savedTheme==='dark':preference.matches);
    themeButton.addEventListener('click',()=>{
      const dark=document.documentElement.dataset.theme!=='dark';
      savedTheme=dark?'dark':'light';
      applyTheme(dark);
      try{localStorage.setItem('portfolio-theme',savedTheme)}catch{}
    });
    preference.addEventListener('change',e=>{if(!savedTheme)applyTheme(e.matches)});
  }
  const sectionMenu=document.querySelector('.section-menu');
  if(sectionMenu){
    const compact=matchMedia('(max-width:1319px)');
    const setMenu=()=>{sectionMenu.open=!compact.matches};
    setMenu();
    compact.addEventListener('change',setMenu);
    sectionMenu.addEventListener('click',e=>{
      if(compact.matches&&e.target.closest('a'))sectionMenu.open=false;
    });
    sectionMenu.addEventListener('keydown',e=>{
      if(compact.matches&&sectionMenu.open&&e.key==='Escape'){
        sectionMenu.open=false;
        sectionMenu.querySelector('summary').focus();
      }
    });
    const links=[...sectionMenu.querySelectorAll('a')];
    const sections=links.filter(link=>link.getAttribute('href').startsWith('#'))
      .map(link=>({link,section:document.getElementById(link.hash.slice(1))}))
      .filter(item=>item.section);
    const markCurrent=current=>{
      links.forEach(link=>{
        if(link===current)link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    };
    if(sections.length){
      let frame=0;
      let endTarget=null;
      let wasAtEnd=false;
      const readingLine=130;
      const rememberEndTarget=hash=>{
        const target=sections.find(item=>item.link.hash===hash);
        const maxScroll=document.documentElement.scrollHeight-window.innerHeight;
        // Short final sections may not reach the reading line when selected.
        endTarget=target&&target.section.getBoundingClientRect().top+window.scrollY-maxScroll>readingLine?target.link:null;
      };
      const updateCurrent=()=>{
        frame=0;
        let current=null;
        for(const item of sections){
          if(item.section.getBoundingClientRect().top>readingLine)break;
          current=item.link;
        }
        const atEnd=window.scrollY>0&&window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2;
        if(atEnd){
          current=endTarget||sections[sections.length-1].link;
        }else if(wasAtEnd){
          endTarget=null;
        }
        wasAtEnd=atEnd;
        markCurrent(current);
      };
      const scheduleUpdate=()=>{if(!frame)frame=requestAnimationFrame(updateCurrent)};
      const syncHash=()=>{rememberEndTarget(location.hash);scheduleUpdate()};
      window.addEventListener('scroll',scheduleUpdate,{passive:true});
      window.addEventListener('resize',scheduleUpdate);
      window.addEventListener('hashchange',syncHash);
      window.addEventListener('load',syncHash);
      sectionMenu.addEventListener('click',e=>{
        const link=e.target.closest('a');
        if(link){rememberEndTarget(link.hash);scheduleUpdate()}
      });
      rememberEndTarget(location.hash);
      updateCurrent();
    }else if(document.querySelector('.detail-body')){
      markCurrent(links.find(link=>link.hash==='#projects'));
    }
  }
  const buttons=[...document.querySelectorAll('[data-filter]')],cards=[...document.querySelectorAll('[data-category]')],status=document.querySelector('.filter-status');
  function filter(key){
    let count=0;
    cards.forEach(card=>{const show=key==='all'||card.dataset.category===key;card.hidden=!show;if(show)count++});
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));
    if(status)status.textContent=count+'개 프로젝트 표시';
  }
  buttons.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.filter)));
  document.querySelectorAll('[data-expand]').forEach(b=>b.addEventListener('click',()=>{
    cards.filter(card=>!card.hidden).forEach(card=>{
      const details=card.querySelector('.inline-project');
      if(details)details.open=b.dataset.expand==='open';
    });
  }));
  const toc=document.querySelector('.side-nav');
  if(toc){
    const panel=document.createElement('details'), title=document.createElement('summary');
    panel.className='mobile-toc';
    title.textContent='페이지 목차 · '+toc.querySelectorAll('a').length+'개 항목';
    toc.before(panel);
    panel.append(title,toc);
    const mobile=matchMedia('(max-width:760px)');
    function setLayout(){panel.open=!mobile.matches}
    setLayout();
    mobile.addEventListener('change',setLayout);
    toc.addEventListener('click',e=>{if(mobile.matches&&e.target.closest('a'))panel.open=false});
  }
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
