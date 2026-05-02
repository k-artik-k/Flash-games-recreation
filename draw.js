// === THE CHICKEN-ATOR 2000 - Drawing Functions ===
function drawMenuScreen(ctx,W,H,gt,diff) {
  ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  // "2000" big green text behind title
  ctx.fillStyle='#00AA00'; ctx.font='bold 120px Impact';
  ctx.textAlign='center'; ctx.fillText('2000',W/2+20,220);
  // Title
  ctx.fillStyle='#CC0000'; ctx.font='bold 56px Impact';
  ctx.fillText('THE CHICKEN-ATOR',W/2,230);
  // Subtitle
  ctx.fillStyle='#00CC00'; ctx.font='italic bold 20px Georgia';
  ctx.fillText('NO MORE MISTER NICE CHICKEN',W/2+60,268);
  // Arcade cabinet
  drawArcadeCab(ctx,120,340);
  // Buttons with marquee borders
  drawMarqueeBtn(ctx,280,360,130,40,'PLAY',gt);
  drawMarqueeBtn(ctx,280,320,130,28,'instructions',gt);
  // Difficulty selector
  ctx.fillStyle='#888'; ctx.font='bold 11px Trebuchet MS'; ctx.textAlign='left';
  ctx.fillText('DIFFICULTY:',380,286);
  var diffs=['easy','medium','hard'], dx=[395,435,483];
  var cols=['#00CC00','#CCCC00','#CC0000'];
  for(var i=0;i<3;i++){
    ctx.fillStyle=(diff===diffs[i])?cols[i]:'#555';
    ctx.font=(diff===diffs[i])?'bold 12px Impact':'11px Impact';
    ctx.fillText(diffs[i].toUpperCase(),dx[i],300);
    if(diff===diffs[i]){ctx.fillRect(dx[i],302,diffs[i].length*8,2);}
  }
  ctx.textAlign='left';
}

function drawMarqueeBtn(ctx,x,y,w,h,text,gt) {
  ctx.fillStyle='#005500'; ctx.fillRect(x-w/2,y-h/2,w,h);
  ctx.strokeStyle='#00AA00'; ctx.lineWidth=2;
  ctx.strokeRect(x-w/2,y-h/2,w,h);
  // Dots around border
  var dots=Math.floor((w+h)*2/12);
  for(var i=0;i<dots;i++){
    var p=i/dots, px,py;
    var perim=(w+h)*2, d=p*perim;
    if(d<w){px=x-w/2+d;py=y-h/2;}
    else if(d<w+h){px=x+w/2;py=y-h/2+(d-w);}
    else if(d<w*2+h){px=x+w/2-(d-w-h);py=y+h/2;}
    else{px=x-w/2;py=y+h/2-(d-w*2-h);}
    ctx.fillStyle=((i+Math.floor(gt/8))%3===0)?'#FF0000':'#00FF00';
    ctx.beginPath(); ctx.arc(px,py,2.5,0,Math.PI*2); ctx.fill();
  }
  ctx.fillStyle='#CC0000'; ctx.font='bold '+(h>32?16:12)+'px Impact';
  ctx.textAlign='center'; ctx.fillText(text,x,y+5);
}

function drawArcadeCab(ctx,x,y) {
  // Cabinet body
  ctx.fillStyle='#CCCCCC'; ctx.fillRect(x-30,y-60,60,70);
  // Screen
  ctx.fillStyle='#335566'; ctx.fillRect(x-20,y-55,40,30);
  // Marquee
  ctx.fillStyle='#00AA00'; ctx.fillRect(x-22,y-72,44,14);
  ctx.fillStyle='#CC0000'; ctx.font='bold 8px Arial';
  ctx.textAlign='center'; ctx.fillText('CHICKEN-ATOR',x,y-62);
  // Joystick
  ctx.fillStyle='#000'; ctx.fillRect(x-15,y-18,4,12);
  ctx.fillStyle='#FF0000'; ctx.beginPath(); ctx.arc(x-13,y-20,4,0,Math.PI*2); ctx.fill();
  // Buttons
  ctx.fillStyle='#0000CC'; ctx.beginPath(); ctx.arc(x+5,y-14,4,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#CC0000'; ctx.beginPath(); ctx.arc(x+15,y-14,4,0,Math.PI*2); ctx.fill();
  // Coin slot
  ctx.fillStyle='#888'; ctx.fillRect(x-8,y+2,16,6);
  ctx.fillStyle='#666'; ctx.fillRect(x-3,y+3,6,4);
  ctx.textAlign='left';
}

function drawGameBG(ctx,W,H) {
  // Sky
  var grd=ctx.createLinearGradient(0,0,0,H*0.45);
  grd.addColorStop(0,'#88CCEE'); grd.addColorStop(1,'#BBDDEE');
  ctx.fillStyle=grd; ctx.fillRect(0,0,W,H*0.45);
  // Sun glow
  var sg=ctx.createRadialGradient(W/2,80,10,W/2,80,100);
  sg.addColorStop(0,'rgba(255,255,200,0.4)'); sg.addColorStop(1,'rgba(255,255,200,0)');
  ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(W/2,80,100,0,Math.PI*2); ctx.fill();
  // Mountains
  ctx.fillStyle='#8B6914';
  ctx.beginPath(); ctx.moveTo(0,H*0.45);
  var peaks=[[40,0.28],[120,0.32],[200,0.25],[280,0.30],[360,0.22],[440,0.35],[520,0.28],[550,0.38]];
  for(var i=0;i<peaks.length;i++) ctx.lineTo(peaks[i][0],H*peaks[i][1]);
  ctx.lineTo(W,H*0.45); ctx.closePath(); ctx.fill();
  // Mountain shading
  ctx.fillStyle='#7A5A10';
  ctx.beginPath(); ctx.moveTo(120,H*0.32); ctx.lineTo(160,H*0.45); ctx.lineTo(80,H*0.45); ctx.fill();
  ctx.beginPath(); ctx.moveTo(360,H*0.22); ctx.lineTo(400,H*0.45); ctx.lineTo(320,H*0.45); ctx.fill();
  // Green ground
  ctx.fillStyle='#00CC00'; ctx.fillRect(0,H*0.45,W,H*0.55);
  // River
  ctx.fillStyle='#3366FF';
  ctx.beginPath(); ctx.moveTo(0,H*0.7);
  ctx.bezierCurveTo(W*0.2,H*0.65,W*0.4,H*0.75,W*0.6,H*0.68);
  ctx.bezierCurveTo(W*0.8,H*0.62,W*0.9,H*0.72,W,H*0.7);
  ctx.lineTo(W,H*0.78);
  ctx.bezierCurveTo(W*0.9,H*0.8,W*0.8,H*0.7,W*0.6,H*0.76);
  ctx.bezierCurveTo(W*0.4,H*0.82,W*0.2,H*0.72,0,H*0.78);
  ctx.closePath(); ctx.fill();
  // Trees
  for(var i=0;i<6;i++){
    var tx=60+i*90, ty=H*0.6+Math.sin(i*2)*20;
    drawTree(ctx,tx,ty);
  }
}

function drawTree(ctx,x,y) {
  ctx.fillStyle='#663300'; ctx.fillRect(x-4,y,8,30);
  ctx.fillStyle='#006600';
  ctx.beginPath(); ctx.arc(x,y-5,22,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#005500';
  ctx.beginPath(); ctx.arc(x-8,y,18,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+10,y-2,16,0,Math.PI*2); ctx.fill();
}

function drawChickenPlayer(ctx,x,y,gt) {
  ctx.save(); ctx.translate(x,y);
  // Gun/cannon
  ctx.fillStyle='#555'; ctx.save();
  ctx.rotate(-0.3);
  ctx.fillRect(-5,-8,35,10);
  ctx.fillStyle='#333'; ctx.fillRect(25,-10,8,14);
  ctx.restore();
  // Chicken body (yellow)
  ctx.fillStyle='#FFDD00';
  ctx.beginPath(); ctx.ellipse(0,-12,12,10,0,0,Math.PI*2); ctx.fill();
  // Wings
  var wf=Math.sin(gt*0.15)*3;
  ctx.fillStyle='#DDBB00';
  ctx.beginPath(); ctx.ellipse(-10,-10+wf,6,7,-0.3,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10,-10-wf,6,7,0.3,0,Math.PI*2); ctx.fill();
  // Head
  ctx.fillStyle='#FFDD00';
  ctx.beginPath(); ctx.arc(0,-24,8,0,Math.PI*2); ctx.fill();
  // Comb (red)
  ctx.fillStyle='#FF0000';
  ctx.beginPath(); ctx.moveTo(-3,-31); ctx.lineTo(0,-36); ctx.lineTo(3,-31);
  ctx.lineTo(1,-28); ctx.lineTo(-1,-28); ctx.closePath(); ctx.fill();
  // Beak
  ctx.fillStyle='#FF8800';
  ctx.beginPath(); ctx.moveTo(5,-24); ctx.lineTo(12,-22); ctx.lineTo(5,-20); ctx.closePath(); ctx.fill();
  // Eyes
  ctx.fillStyle='#FFF';
  ctx.beginPath(); ctx.arc(-3,-25,3,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(3,-25,3,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#000';
  ctx.beginPath(); ctx.arc(-2,-25,1.5,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(4,-25,1.5,0,Math.PI*2); ctx.fill();
  ctx.restore();
}

function drawEgg(ctx,egg,gt) {
  ctx.save(); ctx.translate(egg.x,egg.y);
  // Trail
  ctx.fillStyle='rgba(255,100,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0,8,4,10,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(255,50,0,0.2)';
  ctx.beginPath(); ctx.ellipse(0,16,3,8,0,0,Math.PI*2); ctx.fill();
  // Egg
  ctx.fillStyle='#FFEE88';
  ctx.beginPath(); ctx.ellipse(0,0,5,7,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#FFDD44';
  ctx.beginPath(); ctx.ellipse(0,-1,3,4,0,0,Math.PI*2); ctx.fill();
  ctx.restore();
}

function drawEnemy(ctx,e,gt) {
  ctx.save(); ctx.translate(e.x,e.y);
  var dir=e.vx>0?1:-1;
  ctx.scale(dir,1);
  if(e.type==='bird') {
    // Red flame bird
    var bob=Math.sin(gt*0.1+e.x)*3;
    ctx.fillStyle='#CC0000';
    ctx.beginPath(); ctx.ellipse(0,bob,16,10,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#FF3333';
    ctx.beginPath(); ctx.ellipse(2,bob,12,7,0,0,Math.PI*2); ctx.fill();
    // Spiky wings
    var wf=Math.sin(gt*0.2)*5;
    ctx.fillStyle='#990000';
    ctx.beginPath(); ctx.moveTo(-8,bob-6); ctx.lineTo(-18,bob-14+wf); ctx.lineTo(-5,bob-2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8,bob+6); ctx.lineTo(-18,bob+14-wf); ctx.lineTo(-5,bob+2); ctx.fill();
    // Eye
    ctx.fillStyle='#FFFF00';
    ctx.beginPath(); ctx.arc(8,bob-2,3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#000';
    ctx.beginPath(); ctx.arc(9,bob-2,1.5,0,Math.PI*2); ctx.fill();
    // Beak
    ctx.fillStyle='#FF8800';
    ctx.beginPath(); ctx.moveTo(14,bob); ctx.lineTo(20,bob+2); ctx.lineTo(14,bob+4); ctx.closePath(); ctx.fill();
  } else if(e.type==='fish') {
    var bob=Math.sin(gt*0.08+e.y)*4;
    ctx.fillStyle='#CC0000';
    ctx.beginPath(); ctx.ellipse(0,bob,18,10,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#FF4444';
    ctx.beginPath(); ctx.ellipse(2,bob,14,7,0,0,Math.PI*2); ctx.fill();
    // Tail
    ctx.fillStyle='#990000';
    ctx.beginPath(); ctx.moveTo(-16,bob); ctx.lineTo(-26,bob-8); ctx.lineTo(-26,bob+8); ctx.closePath(); ctx.fill();
    // Teeth
    ctx.fillStyle='#FFF';
    for(var i=0;i<4;i++){
      ctx.fillRect(10+i*3,bob+5,2,3);
      ctx.fillRect(10+i*3,bob-8,2,3);
    }
    // Eye
    ctx.fillStyle='#FFFF00';
    ctx.beginPath(); ctx.arc(8,bob-2,3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#000';
    ctx.beginPath(); ctx.arc(9,bob-2,1.5,0,Math.PI*2); ctx.fill();
  } else if(e.type==='boss') {
    // Giant skull/head boss
    var s=Math.sin(gt*0.03)*5;
    ctx.fillStyle='#880000';
    ctx.beginPath(); ctx.ellipse(0,s,40,35,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#AA2222';
    ctx.beginPath(); ctx.ellipse(0,s,34,30,0,0,Math.PI*2); ctx.fill();
    // Eyes (hollow)
    ctx.fillStyle='#000';
    ctx.beginPath(); ctx.ellipse(-12,s-8,8,10,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12,s-8,8,10,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#FF0000';
    ctx.beginPath(); ctx.arc(-12,s-8,4,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(12,s-8,4,0,Math.PI*2); ctx.fill();
    // Mouth
    ctx.fillStyle='#000';
    ctx.beginPath(); ctx.ellipse(0,s+12,15,8,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#FFF';
    for(var i=0;i<6;i++) ctx.fillRect(-12+i*5,s+8,3,5);
    // Horns
    ctx.fillStyle='#660000';
    ctx.beginPath(); ctx.moveTo(-25,s-25); ctx.lineTo(-35,s-45); ctx.lineTo(-15,s-20); ctx.fill();
    ctx.beginPath(); ctx.moveTo(25,s-25); ctx.lineTo(35,s-45); ctx.lineTo(15,s-20); ctx.fill();
  }
  ctx.restore();
}

function drawHUD(ctx,W,H,score,health,mx,my,level,diff) {
  // Chicken Co-Ordinates
  ctx.fillStyle='#CC0000'; ctx.font='bold 13px Trebuchet MS'; ctx.textAlign='left';
  ctx.fillText('Chicken Co-Ordinates',10,15);
  ctx.font='bold 12px Trebuchet MS';
  ctx.fillStyle='#CC0000'; ctx.fillText('Alpha',10,32);
  ctx.fillStyle='#006666'; ctx.fillText(mx.toFixed(2),60,32);
  ctx.fillStyle='#CC0000'; ctx.fillText('Omega',10,48);
  ctx.fillStyle='#006666'; ctx.fillText(my.toFixed(1),60,48);
  // Score
  ctx.fillStyle='#CC0000'; ctx.font='bold 16px Trebuchet MS'; ctx.textAlign='right';
  ctx.fillText('SCORE',W-10,15);
  ctx.fillText(score,W-10,33);
  // Level + Difficulty
  ctx.fillStyle='#CC6600'; ctx.font='bold 11px Trebuchet MS';
  ctx.fillText('Wave '+(level+1)+' | '+diff.toUpperCase(),W-10,48);
  ctx.textAlign='left';
  // Health-O-Meter
  ctx.fillStyle='#CC0000'; ctx.font='bold italic 14px Georgia';
  ctx.fillText('Health-O-Meter',80,H-18);
  var bw=100, bh=14, bx=10, by=H-16;
  ctx.fillStyle='#333'; ctx.fillRect(bx,by,bw,bh);
  var hc=health>60?'#CCCC00':health>30?'#CC8800':'#CC0000';
  ctx.fillStyle=hc; ctx.fillRect(bx,by,bw*(health/100),bh);
  ctx.strokeStyle='#000'; ctx.lineWidth=1; ctx.strokeRect(bx,by,bw,bh);
  ctx.fillStyle='#000'; ctx.font='bold 10px Arial';
  ctx.fillText(Math.round(health)+'%',bx+bw+4,by+11);
}

function drawGameOver(ctx,W,H,score,gt) {
  ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#CC0000'; ctx.font='bold 60px Impact'; ctx.textAlign='center';
  ctx.fillText('YOU DIED',W/2,160);
  // Dead chicken
  ctx.save(); ctx.translate(W/2,230); ctx.rotate(Math.PI);
  ctx.fillStyle='#FFDD00';
  ctx.beginPath(); ctx.ellipse(0,0,14,11,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#FF0000'; // blood pool
  ctx.restore();
  ctx.fillStyle='#880000';
  ctx.beginPath(); ctx.ellipse(W/2,250,40,10,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#FFF'; ctx.font='18px Impact';
  ctx.fillText('Final Score: '+score,W/2,300);
  drawMarqueeBtn(ctx,W/2-80,355,120,35,'TRY again',gt);
  drawMarqueeBtn(ctx,W/2+80,355,100,35,'credits',gt);
  ctx.textAlign='left';
}

function drawWinScreen(ctx,W,H,score,gt) {
  ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#00CC00'; ctx.font='bold 48px Impact'; ctx.textAlign='center';
  ctx.fillText('YOU WIN!',W/2,140);
  ctx.fillStyle='#FFDD00'; ctx.font='bold 24px Impact';
  ctx.fillText('The Chickenator Triumphs!',W/2,190);
  ctx.fillStyle='#FFF'; ctx.font='20px Impact';
  ctx.fillText('Score: '+score,W/2,240);
  drawMarqueeBtn(ctx,W/2,320,140,40,'PLAY AGAIN',gt);
  ctx.textAlign='left';
}

function drawInstructions(ctx,W,H,page,gt) {
  ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#CC0000'; ctx.font='bold 28px Impact'; ctx.textAlign='center';
  if(page===0){
    ctx.fillText('INSTRUCTIONS',W/2,40);
    ctx.fillStyle='#00CC00'; ctx.font='16px Georgia'; ctx.textAlign='left';
    var lines=[
      'You are Bob the chicken.',
      'Farmer Pete has been mistreating you for years.',
      'Now its time for revenge!',
      '',
      'Bob follows your mouse cursor.',
      'Click to shoot flaming eggs at enemies.',
      'You can only have 3 eggs on screen at once.',
      '',
      'Survive all waves and defeat the DESTRUCTOR!'
    ];
    for(var i=0;i<lines.length;i++)
      ctx.fillText(lines[i],40,80+i*28);
  } else {
    ctx.fillText('ENEMIES',W/2,40);
    ctx.fillStyle='#00CC00'; ctx.font='16px Georgia'; ctx.textAlign='left';
    ctx.fillText('Flame Birds - Flying fire chickens',80,100);
    ctx.fillText('Spikeys - Red fish with sharp teeth',80,160);
    ctx.fillText('DESTRUCTOR - The final boss!',80,220);
    drawEnemy(ctx,{type:'bird',x:40,y:95,vx:1},gt);
    drawEnemy(ctx,{type:'fish',x:40,y:155,vx:1},gt);
  }
  ctx.textAlign='center';
  drawMarqueeBtn(ctx,W/2,H-30,100,30,page===0?'NEXT':'PLAY!',gt);
  ctx.textAlign='left';
}

function drawLevelBanner(ctx,W,H,level) {
  ctx.fillStyle='rgba(0,0,0,0.7)'; ctx.fillRect(0,H/2-40,W,80);
  ctx.fillStyle='#FFDD00'; ctx.font='bold 36px Impact'; ctx.textAlign='center';
  var names=['WAVE 1','WAVE 2','WAVE 3','WAVE 4','BOSS FIGHT!'];
  ctx.fillText(names[Math.min(level,4)]||'WAVE '+(level+1),W/2,H/2+12);
  ctx.textAlign='left';
}
