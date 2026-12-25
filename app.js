const G=window.GIFT;document.querySelectorAll('#name,#heroName').forEach(x=>x.textContent=G.name);
document.querySelector('#openingTitle').textContent=G.opening.title;
G.opening.text.split(/\n\s*\n/).forEach(paragraph=>{
  const p=document.createElement('p');p.textContent=paragraph.trim();document.querySelector('#openingText').append(p);
});
const openingVoice=document.querySelector('#openingVoice');
const voiceLabel=document.createElement('span');voiceLabel.className='voice-label';voiceLabel.textContent='♡ a voice note for you';
const openingAudio=document.createElement('audio');openingAudio.controls=true;openingAudio.preload='metadata';
openingAudio.setAttribute('aria-label','Voice recording of the anniversary letter');
const voiceFallback=document.createElement('p');voiceFallback.className='voice-fallback';voiceFallback.hidden=true;
voiceFallback.textContent="the voice note isn't here just yet. you can still read your letter below. ♡";
openingAudio.addEventListener('error',()=>{openingAudio.hidden=true;voiceFallback.hidden=false});
openingVoice.append(voiceLabel,openingAudio,voiceFallback);
openingAudio.src=G.opening.audio;
const letterGrid=document.querySelector('#letterGrid');
const letterCards=[];
G.letters.forEach((letter,i)=>{
  const card=document.createElement('article');
  card.className='letter-card';
  const toggle=document.createElement('button');
  toggle.type='button';toggle.id='letter-toggle-'+i;
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-controls','letter-body-'+i);
  toggle.textContent=letter.title+'　＋';
  const panel=document.createElement('div');
  panel.className='letter-body';panel.id='letter-body-'+i;panel.hidden=true;
  panel.setAttribute('role','region');panel.setAttribute('aria-labelledby',toggle.id);

  // The player appears before the letter. Load it only when the card is opened.
  const voice=document.createElement('div');voice.className='letter-voice';
  const label=document.createElement('span');label.className='voice-label';label.textContent='♡ a voice note for you';
  const audio=document.createElement('audio');audio.controls=true;audio.preload='metadata';
  audio.setAttribute('aria-label','Voice note: '+letter.title);
  const fallback=document.createElement('p');fallback.className='voice-fallback';fallback.hidden=true;
  fallback.textContent="the voice note isn't here just yet. you can still read your letter below. ♡";
  audio.addEventListener('error',()=>{audio.hidden=true;fallback.hidden=false});
  voice.append(label,audio,fallback);panel.append(voice);
  const text=document.createElement('div');text.className='letter-prose';
  letter.text.split(/\n\s*\n/).forEach(paragraph=>{
    const p=document.createElement('p');p.textContent=paragraph.trim();text.append(p);
  });
  panel.append(text);card.append(toggle,panel);
  let loaded=false;
  function setOpen(open){
    panel.hidden=!open;card.classList.toggle('is-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.textContent=letter.title+(open?'　−':'　＋');
    if(open&&!loaded){loaded=true;audio.src=letter.audio}
    if(!open)audio.pause();
  }
  toggle.addEventListener('click',()=>{
    const open=panel.hidden;
    if(open)letterCards.forEach(other=>{if(other!==setOpen)other(false)});
    setOpen(open);
  });
  letterCards.push(setOpen);letterGrid.append(card);
});
