(function(){
  const canvas = document.getElementById('starCanvas');
  const ctx = canvas.getContext('2d');
  const dot  = document.getElementById('cursorDot');
  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;
  window.addEventListener('resize',()=>{W=canvas.width=window.innerWidth;H=canvas.height=window.innerHeight;});

  let mx=-200, my=-200;
  document.addEventListener('mousemove',e=>{
    mx=e.clientX; my=e.clientY;
    dot.style.left=mx+'px'; dot.style.top=my+'px';
    if(Math.random()<0.6) spawn(mx,my);
  });
  document.addEventListener('mousedown',()=>dot.style.transform='translate(-50%,-50%) scale(2)');
  document.addEventListener('mouseup',()=>dot.style.transform='translate(-50%,-50%) scale(1)');

  const SHAPES=['★','✦','·','✧','⋆','*'];
  const parts=[];

  function spawn(x,y){
    parts.push({
      x,y,
      vx:(Math.random()-0.5)*1.6,
      vy:(Math.random()-0.5)*1.6-0.5,
      life:1,
      decay:0.02+Math.random()*0.022,
      size:8+Math.random()*14,
      shape:SHAPES[Math.floor(Math.random()*SHAPES.length)],
      color:Math.random()<0.5
        ?'hsl('+(250+Math.random()*30)+',80%,'+(62+Math.random()*22)+'%)'
        :'hsl('+(44+Math.random()*14)+',92%,'+(68+Math.random()*18)+'%)',
      angle:0,
      spin:(Math.random()-0.5)*0.25
    });
  }

  const BG=Array.from({length:150},()=>({
    x:Math.random()*3000, y:Math.random()*2000,
    r:Math.random()*1.3+0.15,
    phase:Math.random()*Math.PI*2,
    spd:0.012+Math.random()*0.02
  }));

  function loop(){
    ctx.clearRect(0,0,W,H);

    for(const s of BG){
      s.phase+=s.spd;
      const a=0.2+0.5*Math.abs(Math.sin(s.phase));
      ctx.beginPath();
      ctx.arc(s.x%W, s.y%H, s.r, 0, 6.283);
      ctx.fillStyle='rgba(200,192,255,'+a+')';
      ctx.fill();
    }

    for(let i=parts.length-1;i>=0;i--){
      const p=parts[i];
      p.x+=p.vx; p.y+=p.vy; p.vy+=0.02;
      p.life-=p.decay; p.angle+=p.spin;
      if(p.life<=0){parts.splice(i,1);continue;}
      ctx.save();
      ctx.globalAlpha=p.life*p.life;
      ctx.translate(p.x,p.y);
      ctx.rotate(p.angle);
      ctx.font=(p.size*p.life)+'px serif';
      ctx.fillStyle=p.color;
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillText(p.shape,0,0);
      ctx.restore();
    }
    requestAnimationFrame(loop);
  }
  loop();
})();