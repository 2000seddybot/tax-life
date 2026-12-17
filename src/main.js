import Phaser from 'phaser';
import './style.css';

const defaults={xp:0,pay:0,energy:85,water:70,lesson:false,client:false,break:false,mentor:false,clock:9*60,near:null,deskVisible:true,deskClean:true,deskDecor:"none"};
let state={...defaults};
try{const saved=JSON.parse(localStorage.getItem('tax-life-save-v3')||localStorage.getItem('tax-life-save-v2')||'null');if(saved)state={...defaults,...saved}}catch{}
const $=id=>document.getElementById(id);
// Night mode is a presentation preference and does not reset or alter game progress.
let nightMode=false;
try{nightMode=localStorage.getItem('tax-life-night-mode')==='true'}catch{}
function applyNightMode(){
 document.body.classList.toggle('night-mode',nightMode);
 const toggle=$('theme-toggle');
 if(toggle){toggle.textContent=nightMode?'☀️ Day mode':'🌙 Night mode';toggle.setAttribute('aria-pressed',String(nightMode));toggle.setAttribute('aria-label',nightMode?'Turn off night mode':'Turn on night mode')}
 const theme=document.querySelector('meta[name="theme-color"]');if(theme)theme.content=nightMode?'#171a20':'#efe9df';
 try{localStorage.setItem('tax-life-night-mode',String(nightMode))}catch{}
}
applyNightMode();
$('theme-toggle').addEventListener('click',()=>{nightMode=!nightMode;applyNightMode()});
function saveGame(){try{localStorage.setItem('tax-life-save-v3',JSON.stringify(state))}catch{}}
function updateHud(){ saveGame(); $('xp').textContent=`${state.xp} XP`; $('pay').textContent=`$${state.pay}`; $('clock').textContent=`${(Math.floor(state.clock/60)%12)||12}:${String(state.clock%60).padStart(2,'0')} ${state.clock>=720?'PM':'AM'}`; $('energy-label').textContent=`${state.energy}%`; $('water-label').textContent=`${state.water}%`; $('energy-meter').style.width=state.energy+'%'; $('water-meter').style.width=state.water+'%'; $('task-computer').textContent=(state.lesson?'✓':'○')+' Complete your first lesson'; $('task-client').textContent=(state.client?'✓':'○')+' Help your first client'; $('task-break').textContent=(state.break?'✓':'○')+' Take a proper break'; if($('task-mentor'))$('task-mentor').textContent=(state.mentor?'✓':'○')+' Check in with your mentor'; if(state.lesson&&!state.client)$('objective').textContent='A client is waiting at reception. Go introduce yourself.'; else if(state.lesson&&state.client&&!state.break)$('objective').textContent='You have earned a break. Visit the kitchen for a coffee or water.'; else if(state.lesson&&state.client&&state.break)$('objective').textContent='Great work! Your first day is complete. Explore the office.'; }
function openModal(html){$('modal-content').innerHTML=html;$('modal').classList.remove('hidden')}
function closeModal(){$('modal').classList.add('hidden')}
$('close-modal').onclick=closeModal; $('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});
function complete(key,xp,pay){if(!state[key]){state[key]=true;state.xp+=xp;state.pay+=pay;state.clock+=20;state.energy=Math.max(10,state.energy-5);updateHud()}}

class Office extends Phaser.Scene{
 constructor(){super('office')}
 create(){
  const g=this.add.graphics();
  // floor and walls
  g.fillStyle(0xe8dfd1);g.fillRect(0,0,960,600);g.fillStyle(0xd2c5b4);g.fillRect(0,0,960,30);g.fillRect(0,0,30,600);g.fillRect(930,0,30,600);g.fillRect(0,570,960,30);
  // floorboards
  g.lineStyle(1,0xded3c4,.55);for(let y=65;y<560;y+=42){g.lineBetween(30,y,930,y)}
  // room partitions and rugs
  g.fillStyle(0xf0e9df);g.fillRoundedRect(55,55,370,210,14);g.fillStyle(0xd9e3d5);g.fillRoundedRect(500,55,390,210,14);g.fillStyle(0xe7ddd0);g.fillRoundedRect(55,315,370,220,14);g.fillStyle(0xdfe7e6);g.fillRoundedRect(500,315,390,220,14);
  g.lineStyle(5,0xc3b5a4);g.lineBetween(450,30,450,550);g.lineBetween(30,290,930,290);
  // desks, furniture and details
  if(state.deskVisible)this.drawDesk(g,180,140);this.drawDesk(g,330,140);this.drawPlant(g,390,85);this.drawSofa(g,620,140);this.drawCoworker(g,535,205);this.drawDesk(g,690,385);this.drawKitchen(g,170,410);this.drawMeeting(g,690,500);this.drawReception(g,690,400);this.drawWaitingClient(805,455);
  this.add.text(75,65,'YOUR WORKSPACE',{fontFamily:'DM Sans',fontSize:'12px',fontStyle:'bold',color:'#777064'});this.add.text(520,65,'MANAGER + LOUNGE',{fontFamily:'DM Sans',fontSize:'12px',fontStyle:'bold',color:'#777064'});this.add.text(75,325,'BREAK ROOM',{fontFamily:'DM Sans',fontSize:'12px',fontStyle:'bold',color:'#777064'});this.add.text(520,325,'RECEPTION + CLIENT MEETING',{fontFamily:'DM Sans',fontSize:'12px',fontStyle:'bold',color:'#777064'});
  this.deskDecorGraphics=this.add.graphics().setDepth(8);this.refreshDeskDisplay();
  this.objects=[...(state.deskVisible?[{x:180,y:150,label:'Your computer',type:'computer'},{x:180,y:205,label:'Your desk',type:'desk'}]:[]),{x:535,y:205,label:'Maya · senior associate',type:'coworker'},{x:690,y:400,label:'Reception · Jordan is waiting',type:'client'},{x:165,y:420,label:'Kitchen',type:'kitchen'},{x:700,y:470,label:'Meeting table',type:'meeting'},{x:620,y:145,label:'Manager lounge',type:'lounge'}];
  this.player=this.add.container(470,490);let shadow=this.add.ellipse(0,17,25,9,0x5a5149,.2);let body=this.add.ellipse(0,2,22,26,0x78917a);let head=this.add.circle(0,-15,9,0xc98f6e);let hair=this.add.arc(0,-18,9,190,350,false,0x49382f);let legs=this.add.rectangle(-5,17,7,12,0x514d59);let leg2=this.add.rectangle(5,17,7,12,0x514d59);this.player.add([shadow,legs,leg2,body,head,hair]);
  this.physics.world.setBounds(30,30,900,540);this.physics.add.existing(this.player);this.player.body.setSize(18,20);this.player.body.setCollideWorldBounds(true);
  this.cursors=this.input.keyboard.createCursorKeys();this.keys=this.input.keyboard.addKeys('W,A,S,D,E');this.input.keyboard.on('keydown-E',()=>this.interact());
  this.hint=this.add.text(480,540,'',{fontFamily:'DM Sans',fontSize:'13px',fontStyle:'bold',color:'#3f473e',backgroundColor:'#fffdf0',padding:{x:12,y:7}}).setOrigin(.5).setDepth(20);
  this.cameras.main.setBounds(0,0,960,600);this.cameras.main.setZoom(Math.min(this.scale.width/960,this.scale.height/600));
  this.scale.on('resize',size=>this.cameras.main.setZoom(Math.min(size.width/960,size.height/600)));
  this.destination=null;this.pendingObject=null;this.input.on('pointerdown',pointer=>{if(!$('modal').classList.contains('hidden'))return;const world=this.cameras.main.getWorldPoint(pointer.x,pointer.y);const tapped=this.objects.reduce((best,o)=>{const d=Phaser.Math.Distance.Between(world.x,world.y,o.x,o.y);return d<best.dist?{object:o,dist:d}:best},{object:null,dist:999});if(tapped.object&&tapped.dist<52){const playerDist=Phaser.Math.Distance.Between(this.player.x,this.player.y,tapped.object.x,tapped.object.y);if(playerDist<78){this.current=tapped.object;this.interact();}else{this.pendingObject=tapped.object;this.destination={x:tapped.object.x,y:tapped.object.y+35};}return;}this.pendingObject=null;this.destination={x:Phaser.Math.Clamp(world.x,45,915),y:Phaser.Math.Clamp(world.y,45,555)};});$('desk-customize').onclick=()=>this.deskMenu();
 }

 refreshDeskDisplay(){
  if(!this.deskDecorGraphics)return;
  const g=this.deskDecorGraphics;g.clear();if(!state.deskVisible)return;
  const x=180,y=140;
  if(!state.deskClean){g.fillStyle(0x806a57,.28);[[x-26,y-6],[x+22,y+3],[x-5,y+14]].forEach(([a,b])=>g.fillCircle(a,b,4));g.lineStyle(2,0x806a57,.35);g.lineBetween(x-35,y+2,x-22,y+7);}
  if(state.deskDecor==='christmas'){
   g.fillStyle(0x2f7654);g.fillTriangle(x+29,y-25,x+18,y-2,x+40,y-2);g.fillTriangle(x+29,y-18,x+15,y+4,x+43,y+4);g.fillStyle(0xc6a04d);g.fillCircle(x+29,y-27,3);g.fillStyle(0xb94f4b);g.fillCircle(x+23,y-8,2);g.fillCircle(x+35,y-1,2);g.fillStyle(0xe7c66e);g.fillCircle(x+26,y+2,2);g.lineStyle(2,0xd5a94e);g.lineBetween(x-40,y-22,x-22,y-27);[0,1,2,3].forEach(i=>{g.fillStyle(i%2?0xc85d55:0xe8c96f);g.fillCircle(x-38+i*6,y-22-(i%2)*4,2)});
  }else if(state.deskDecor==='winter'){
   g.lineStyle(2,0xb7cbd0);g.strokeCircle(x+29,y-8,9);g.lineBetween(x+22,y-8,x+36,y-8);g.lineBetween(x+29,y-15,x+29,y-1);g.fillStyle(0xe7f0ef);g.fillCircle(x-32,y-20,3);g.fillCircle(x-22,y-26,2);g.fillCircle(x-13,y-18,2);
  }else if(state.deskDecor==='plants'){
   g.fillStyle(0x9b7257);g.fillRoundedRect(x+21,y-1,13,12,3);g.fillStyle(0x6f8a6d);g.fillEllipse(x+27,y-8,17,9);g.fillEllipse(x+22,y-13,8,12);g.fillEllipse(x+32,y-15,8,12);
  }else if(state.deskDecor==='minimal'){
   g.fillStyle(0xd8c7a9);g.fillRoundedRect(x+21,y-12,18,15,3);g.fillStyle(0x657b68);g.fillRect(x+24,y-8,12,2);g.fillRect(x+24,y-3,8,2);
  }
 }
 findNearestObject(){let nearest=null,dist=999;for(const o of this.objects){const d=Phaser.Math.Distance.Between(this.player.x,this.player.y,o.x,o.y);if(d<dist){dist=d;nearest=o}}return {object:nearest,dist};}
 drawCoworker(g,x,y){const c=this.add.container(x,y);c.add([this.add.ellipse(0,18,25,8,0x51483f,.18),this.add.rectangle(-5,14,7,13,0x514d59),this.add.rectangle(5,14,7,13,0x514d59),this.add.ellipse(0,0,23,25,0xb77d68),this.add.circle(0,-17,9,0xc98f6e),this.add.arc(0,-20,10,185,355,false,0x49382f)]);c.setDepth(2);this.add.text(x,y+34,'MAYA',{fontFamily:'DM Sans',fontSize:'10px',fontStyle:'bold',color:'#596b59'}).setOrigin(.5)}
 drawDesk(g,x,y){g.fillStyle(0x98785e);g.fillRoundedRect(x-48,y-17,96,45,6);g.fillStyle(0xeee9df);g.fillRoundedRect(x-18,y-14,36,23,3);g.fillStyle(0x6d7d78);g.fillRoundedRect(x-14,y-11,28,16,2);g.fillStyle(0x54483d);g.fillRect(x-38,y+26,6,22);g.fillRect(x+32,y+26,6,22);g.fillStyle(0xc6aa8d);g.fillRoundedRect(x-13,y+31,26,13,4)}
 drawPlant(g,x,y){g.fillStyle(0x9b7257);g.fillRoundedRect(x-9,y+8,18,20,3);g.fillStyle(0x6f8a6d);g.fillEllipse(x,y,28,13);g.fillEllipse(x-9,y-9,15,20);g.fillEllipse(x+8,y-11,15,20)}
 drawSofa(g,x,y){g.fillStyle(0x839486);g.fillRoundedRect(x-65,y-22,130,48,10);g.fillStyle(0xaab6a7);g.fillRoundedRect(x-56,y-16,112,31,7)}
 drawKitchen(g,x,y){g.fillStyle(0x9b806a);g.fillRoundedRect(x-65,y-12,130,34,5);g.fillStyle(0xd9e3df);g.fillRoundedRect(x-48,y-26,30,15,4);g.fillStyle(0xeee8dc);g.fillRoundedRect(x+7,y-30,32,19,4);g.fillStyle(0x657d80);g.fillRect(x+13,y-26,20,10)}
 drawMeeting(g,x,y){g.fillStyle(0x9c8066);g.fillRoundedRect(x-58,y-20,116,42,7);g.fillStyle(0xd5c1a8);g.fillRoundedRect(x-22,y-12,44,25,4)}
 drawReception(g,x,y){g.fillStyle(0x9b806a);g.fillRoundedRect(x-55,y-18,110,42,6);g.fillStyle(0xf0e8da);g.fillRoundedRect(x-16,y-13,32,22,3)}
 drawWaitingClient(x,y){const c=this.add.container(x,y);c.add([this.add.ellipse(0,18,25,8,0x51483f,.18),this.add.rectangle(-5,14,7,13,0x514d59),this.add.rectangle(5,14,7,13,0x514d59),this.add.ellipse(0,0,23,25,0x6f8d9a),this.add.circle(0,-17,9,0xc98f6e),this.add.arc(0,-20,10,185,355,false,0x49382f)]);c.setDepth(2);this.add.text(x,y+34,'JORDAN · WAITING',{fontFamily:'DM Sans',fontSize:'10px',fontStyle:'bold',color:'#596b59'}).setOrigin(.5);this.add.text(x,y-42,'CLIENT',{fontFamily:'DM Sans',fontSize:'9px',fontStyle:'bold',color:'#536a73',backgroundColor:'#fffdf0',padding:{x:5,y:3}}).setOrigin(.5)}
 update(){const b=this.player.body;b.setVelocity(0);let dx=0,dy=0;if(this.cursors.left.isDown||this.keys.A.isDown)dx=-1;if(this.cursors.right.isDown||this.keys.D.isDown)dx=1;if(this.cursors.up.isDown||this.keys.W.isDown)dy=-1;if(this.cursors.down.isDown||this.keys.S.isDown)dy=1;if(dx||dy){this.destination=null;const len=Math.hypot(dx,dy);b.setVelocity(dx/len*175,dy/len*175);}else if(this.destination){const vx=this.destination.x-this.player.x,vy=this.destination.y-this.player.y,dist=Math.hypot(vx,vy);if(dist<8){this.destination=null;if(this.pendingObject){this.current=this.pendingObject;this.pendingObject=null;this.interact();}}else{b.setVelocity(vx/dist*175,vy/dist*175);}}const found=this.findNearestObject();this.current=found.dist<78?found.object:null;this.hint.setText(this.current?`TAP / E  ·  ${this.current.label}`:(this.destination?'Walking…':''));this.hint.setPosition(this.player.x,this.player.y-45);}
 interact(){if(!this.current){openModal('<span class="eyebrow">TAX LIFE</span><h2>Nothing nearby</h2><p>Walk closer to a desk, reception, or kitchen area to interact with it.</p>');return}switch(this.current.type){case'computer':this.computer();break;case'desk':this.deskMenu();break;case'coworker':this.coworker();break;case'client':this.client();break;case'kitchen':this.kitchen();break;case'meeting':this.meeting();break;case'lounge':openModal('<span class="eyebrow">MANAGER LOUNGE</span><h2>Quiet moment</h2><p>The manager is in a meeting. You can use this space to regroup before your next task.</p><button class="action" id="rest">Take five minutes</button>');$('rest').onclick=()=>{state.energy=Math.min(100,state.energy+10);state.clock+=5;updateHud();closeModal()};break}}
 deskMenu(){
  const decorName={none:'No seasonal decoration',christmas:'Christmas desk decorations',winter:'Winter sparkle',plants:'Little desk plant',minimal:'Minimal desk accessories'}[state.deskDecor]||'No decoration';
  openModal(`<span class="eyebrow">YOUR PERSONAL WORKSPACE</span><h2>Desk care & decoration</h2><p>Make your workstation feel like yours. Your choices are saved automatically on this device.</p><div class="desk-status"><b>Desk display:</b> ${state.deskVisible?'Shown':'Hidden'}<br><b>Cleanliness:</b> ${state.deskClean?'Fresh and tidy':'Needs a wipe'}<br><b>Current style:</b> ${decorName}</div><button class="choice" id="toggle-desk">${state.deskVisible?'🙈 Hide my desk':'👀 Show my desk'}</button><button class="choice" id="wipe-desk">🧽 ${state.deskClean?'Wipe desk anyway':'Clean / wipe the desk'}</button><p><b>Choose a desk look</b></p><button class="choice" data-decor="none">Clear decorations</button><button class="choice" data-decor="christmas">🎄 Christmas lights + mini tree</button><button class="choice" data-decor="winter">❄️ Winter sparkle</button><button class="choice" data-decor="plants">🪴 Little plant</button><button class="choice" data-decor="minimal">📒 Minimal accessories</button><div class="desk-preview"><span>✨ Decorations are visual</span><span>💾 Auto-saved</span></div>`);
  $('toggle-desk').onclick=()=>{state.deskVisible=!state.deskVisible;this.refreshDeskDisplay();updateHud();this.deskMenu()};
  $('wipe-desk').onclick=()=>{state.deskClean=true;state.clock+=5;state.energy=Math.max(0,state.energy-1);this.refreshDeskDisplay();updateHud();this.deskMenu()};
  document.querySelectorAll('[data-decor]').forEach(btn=>btn.onclick=()=>{state.deskDecor=btn.dataset.decor;state.deskClean=true;this.refreshDeskDisplay();updateHud();this.deskMenu()});
 }
 coworker(){if(state.mentor){openModal('<span class="eyebrow">TEAM CHECK-IN</span><h2>Maya, senior associate</h2><p>"You’re doing great. Remember: slow down, read every document, and verify the tax year before applying a rule."</p>');return}openModal(`<span class="eyebrow">MEET YOUR COWORKER</span><h2>Maya, senior associate</h2><p>"Welcome to the team! I can help you get comfortable with client documents. Quick question: which form commonly reports bank interest?"</p><button class="choice" data-mentor="w2">Form W-2</button><button class="choice" data-mentor="int">Form 1099-INT</button><div id="mentor-result"></div>`);document.querySelectorAll('[data-mentor]').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('[data-mentor]').forEach(b=>b.disabled=true);if(btn.dataset.mentor==='int'){btn.classList.add('correct');$('mentor-result').innerHTML='<p class="result">That’s right! 1099-INT reports interest income.</p><button class="action" id="mentor-done">Thank Maya · Earn 25 XP</button>';$('mentor-done').onclick=()=>{state.mentor=true;state.xp+=25;state.clock+=5;updateHud();closeModal()}}else{btn.classList.add('wrong');$('mentor-result').innerHTML='<p class="result">A W-2 reports wages. A 1099-INT reports interest income.</p><button class="action" id="mentor-retry">Try again</button>';$('mentor-retry').onclick=()=>this.coworker()}})}
  curriculum(){
  return [
   {title:'Tax Preparation Fundamentals',category:'Foundations'},
   {title:'Form W-2 and Wage Income',category:'Income'},
   {title:'Interest Income · Form 1099-INT',category:'Income'},
   {title:'Dividend Income · Form 1099-DIV',category:'Income'},
   {title:'Filing Status',category:'Filing'},
   {title:'Dependents',category:'Filing'},
   {title:'Taxable Income and Deductions',category:'Calculations'},
   {title:'Tax Credits',category:'Credits'},
   {title:'Calculating Federal Tax',category:'Calculations'},
   {title:'Reviewing a Tax Return',category:'Professional Practice'}
  ];
 }
 computer(){
 
const modules=[
 {title:'Interest income',lesson:'Interest from savings accounts, CDs and money market accounts is generally taxable as ordinary income. Taxable interest is reported on Form 1040 line 2b; tax-exempt interest on line 2a. Interest is reportable even if no Form 1099-INT arrives.',client:'Jordan Lee has a savings account that earned $84 in taxable interest. Jordan did not receive Form 1099-INT and assumes the income can be ignored.',task:'What should you do with the $84 of taxable interest?',qs:[
 ['A client earned $84 interest but received no 1099-INT. What should you do?',['Leave it off','Report the taxable interest','Put it on line 2a'],1,'Interest is reportable even when no 1099-INT is received.'],
 ['Where is tax-exempt interest generally reported?',['Line 2a','Line 2b','Schedule C'],0,'The ebook identifies line 2a for tax-exempt interest.'],
 ['How is interest income generally taxed?',['As ordinary income','At qualified-dividend rates','Always tax-free'],0,'The ebook says interest income is taxed as ordinary income.']]},
 {title:'Form 1099-INT',lesson:'Financial institutions use Form 1099-INT to report interest income. Review the amount and other information on the form; a missing form does not mean the income is not reportable.',client:'A new client, Morgan, brings a Form 1099-INT from a savings account. Box 1 shows $326 of interest income. Morgan also asks whether small amounts of interest need to be reported.',task:'Which document reports this income, and should it be included?',qs:[
 ['Which form commonly reports bank interest?',['W-2','1099-INT','1099-DIV'],1,'Form 1099-INT reports interest income.'],
 ['Interest was under $10 and no 1099-INT was issued. Is it reportable?',['Yes','No','Only if itemizing'],0,'The ebook says interest under $10 must still be reported.'],
 ['A savings-account 1099-INT reports what income?',['Dividends','Interest','Wages'],1,'1099-INT is an interest statement.']]},
 {title:'Schedule B',lesson:'Schedule B, Interest and Ordinary Dividends, lists interest and ordinary dividends. The course material explains that it may be required when taxable interest or ordinary dividends exceed $1,500, or in certain nominee, foreign-account, and foreign-trust situations. Verify the applicable tax-year instructions.',client:'Taylor reports $1,850 in taxable bank interest from several accounts. Taylor also received interest on behalf of another person and wants to know whether an additional schedule may be needed.',task:'What schedule should you review, and what details must you clarify?',qs:[
 ['Taxable interest totals $1,850. Which schedule is generally required under the course rule?',['Schedule A','Schedule B','Schedule C'],1,'The course material identifies Schedule B when taxable interest or ordinary dividends exceed $1,500. Verify the applicable tax-year instructions.'],
 ['A taxpayer receives dividends as a nominee. What does the course material say?',['Schedule B may be required','Never use Schedule B','Use Form W-2'],0,'Nominee interest or dividends can trigger Schedule B reporting.'],
 ['What is Schedule B titled?',['Interest and Ordinary Dividends','Additional Income','Capital Gains'],0,'That is the schedule title.']]},
 {title:'Form 1099-DIV',lesson:'Form 1099-DIV reports dividends and certain distributions. Include taxable dividends even if the taxpayer does not receive the form. Ordinary dividends are the total; qualified dividends are a subset.',client:'Alex owns shares in an investment fund and received $240 in taxable dividends. Alex cannot find the Form 1099-DIV but has a year-end investment statement showing the distribution.',task:'What should you investigate before completing the return?',qs:[
 ['Which form reports dividends and distributions?',['1099-INT','1099-DIV','W-2'],1,'Form 1099-DIV reports dividends and certain distributions.'],
 ['Taxable dividends were received but no 1099-DIV arrived. What should happen?',['Ignore them','Include taxable dividends','Report wages'],1,'Taxable dividends must not be ignored simply because the form is missing.'],
 ['Qualified dividends are:',['A subset of ordinary dividends','A type of wage','Tax-exempt interest'],0,'Qualified dividends are a subset of ordinary dividends.']]},
 {title:'Ordinary vs. qualified dividends',lesson:'Ordinary dividends are the total reported on Form 1099-DIV. Qualified dividends are a subset that may receive preferential tax treatment. The course material describes a holding-period requirement of more than 60 days within a 121-day period around the ex-dividend date, along with payer and exception rules. Verify eligibility before applying preferential rates.',client:'Riley received $900 in ordinary dividends, including $500 identified as qualified dividends on Form 1099-DIV. Riley assumes the entire $900 receives the same tax treatment.',task:'How would you explain the difference between ordinary and qualified dividends?',qs:[
 ['Which statement is correct?',['Qualified dividends are a subset of ordinary dividends','All ordinary dividends are qualified','They appear on 1099-INT'],0,'Qualified dividends are included within ordinary dividends.'],
 ['What holding period does the course material describe?',['More than 60 days within a 121-day period','One full year','Exactly 30 days'],0,'That is the holding-period description in the course material.'],
 ['How are ordinary dividends generally taxed?',['Ordinary income brackets','Always 0%','As tax-exempt interest'],0,'Ordinary dividends generally use ordinary income tax brackets.']]},
 {title:'Municipal-bond interest dividends',lesson:'Funds and ETFs may distribute interest from state or municipal bonds. The course material explains that these distributions are generally not taxable federally, subject to exceptions such as alternative minimum tax. Review the Form 1099-DIV boxes and tax-year instructions.',client:'Casey received a Form 1099-DIV from a municipal-bond fund. The statement identifies tax-exempt interest dividends and includes information relevant to possible AMT treatment.',task:'Which Form 1099-DIV information and potential tax implications should you review?',qs:[
 ['Where does the course material identify municipal-bond interest dividends?',['1099-DIV box 12','1099-INT box 1','W-2 box 1'],0,'The course material identifies box 12 of Form 1099-DIV.'],
 ['Are these interest dividends typically federally taxable?',['Not typically, subject to exceptions','Always treated as wages','Always subject to self-employment tax'],0,'The course material notes an AMT exception.'],
 ['What should you check for a municipal-bond fund distribution?',['1099-DIV details and AMT implications','Only the W-2','Mileage'],0,'Review the relevant statement details and possible AMT implications.']]},
 {title:'2025 qualified-dividend thresholds',lesson:'The course material lists 2025 qualified-dividend 0% thresholds: $48,350 for Single or Married Filing Separately, $64,750 for Head of Household, and $96,700 for Married Filing Jointly or Qualifying Surviving Spouse. These are historical 2025 figures. Always verify the correct tax year and applicable thresholds.',client:'Avery is reviewing a 2025 return and has qualified dividends. Avery asks whether the 0% threshold is the same for every filing status and whether the 2025 figures can be reused for a later year.',task:'Identify the correct filing-status threshold for 2025 and verify the tax year before applying it.',qs:[
 ['2025 0% threshold for Head of Household?',['$48,350','$64,750','$96,700'],1,'The course material lists $64,750 for Head of Household.'],
 ['2025 0% threshold for Single or Married Filing Separately?',['$48,350','$64,750','$96,700'],0,'The course material lists $48,350 for Single or Married Filing Separately.'],
 ['Can these 2025 figures be reused for another year without checking?',['Yes','No, verify the tax year','Only for dependents'],1,'Tax thresholds change. Always verify the applicable tax year.']]}
];

 const done=state.taxLessons||{};
 const rows=modules.map((m,i)=>'<button class="choice" data-module="'+i+'">'+(done[i]?'✓ ':'')+'MODULE '+String(i+1).padStart(2,'0')+' · '+m.title+'</button>').join('');
 openModal('<span class="eyebrow">TAX LIFE TRAINING ACADEMY</span><h2>Choose a skill to practice</h2><p>Seven lessons based on your Interest & Dividends training material. Each module has randomized questions, explanations and saved progress.</p><div class="lesson-box"><b>Learning path</b><p>Study notes · knowledge checks · fictional client scenarios · XP</p></div>'+rows);
 document.querySelectorAll('[data-module]').forEach(b=>b.onclick=()=>this.openTaxModule(modules,Number(b.dataset.module)));
 }
 openTaxModule(modules,i){
 const m=modules[i];
 openModal('<span class="eyebrow">TRAINING MODULE '+String(i+1).padStart(2,'0')+'</span><h2>'+m.title+'</h2><div class="lesson-box"><b>Study notes</b><p>'+m.lesson+'</p></div><button class="action" id="start-tax-quiz">Test this skill</button><button class="choice" id="back-academy">← Back to academy</button>');
 $('start-tax-quiz').onclick=()=>this.taxQuiz(modules,i);
 $('back-academy').onclick=()=>this.computer();
 }
 taxQuiz(modules,i){
 const m=modules[i],q=m.qs[Math.floor(Math.random()*m.qs.length)];
 openModal('<span class="eyebrow">SKILL CHECK · '+m.title+'</span><h2>'+q[0]+'</h2>'+q[1].map((a,n)=>'<button class="choice" data-tax-answer="'+n+'">'+a+'</button>').join('')+'<div id="tax-answer-result"></div>');
 document.querySelectorAll('[data-tax-answer]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-tax-answer]').forEach(x=>x.disabled=true);
 const ok=Number(b.dataset.taxAnswer)===q[2];b.classList.add(ok?'correct':'wrong');
 $('tax-answer-result').innerHTML='<p class="result">'+(ok?'Correct! ':'Not quite. ')+q[3]+'</p><button class="action" id="tax-next">'+(ok?'Complete module · Earn 25 XP':'Review lesson')+'</button>';
 $('tax-next').onclick=()=>{if(ok){state.taxLessons=state.taxLessons||{};if(!state.taxLessons[i]){state.taxLessons[i]=true;state.lesson=true;state.xp+=25;state.pay+=15;state.clock+=10;state.energy=Math.max(10,state.energy-3)}updateHud();this.computer()}else this.openTaxModule(modules,i)};
 });
 }
 
client(){
 const cases=[
  {title:'Jordan Lee · Bank interest',question:'Jordan earned $145 in taxable savings-account interest but did not receive Form 1099-INT. What should you do?',answers:['Ignore the income','Report the taxable interest','Report it as wages'],correct:1,explain:'Taxable interest must be reported even when the taxpayer does not receive Form 1099-INT.'},
  {title:'Morgan · Form 1099-INT',question:'Morgan brings a Form 1099-INT showing $326 in Box 1. What income does this represent?',answers:['Wages','Dividend income','Interest income'],correct:2,explain:'Form 1099-INT reports interest income.'},
  {title:'Taylor · Schedule B',question:'Taylor has $1,850 in taxable interest. Which schedule should you review under the course material?',answers:['Schedule A','Schedule B','Schedule C'],correct:1,explain:'The course material identifies Schedule B for interest or ordinary dividends exceeding $1,500. Verify the applicable tax-year instructions.'},
  {title:'Alex · Dividend income',question:'Alex received taxable dividends but cannot find Form 1099-DIV. What should you do?',answers:['Ignore the dividends','Include the taxable dividends using available records','Report them as wages'],correct:1,explain:'Taxable dividends must be included even if Form 1099-DIV is missing.'},
  {title:'Riley · Qualified dividends',question:'Riley received $900 in ordinary dividends, including $500 identified as qualified dividends. Which statement is correct?',answers:['All $900 are qualified','The $500 qualified dividends are a subset of ordinary dividends','Qualified dividends are tax-exempt'],correct:1,explain:'Qualified dividends are included within ordinary dividends and may receive preferential tax treatment if eligible.'},
  {title:'Casey · Municipal-bond fund',question:'Casey received tax-exempt interest dividends from a municipal-bond fund. What should you review?',answers:['Only the W-2','Form 1099-DIV details and possible AMT implications','Mileage records'],correct:1,explain:'Review the applicable Form 1099-DIV information and possible alternative minimum tax implications.'},
  {title:'Avery · Qualified-dividend thresholds',question:'Avery is preparing a 2025 return and asks whether the qualified-dividend 0% threshold is identical for every filing status. What should you explain?',answers:['Yes, it is always identical','No, it depends on filing status','It depends only on age'],correct:1,explain:'The 2025 thresholds differ by filing status. Always verify the correct tax year and applicable threshold.'}
 ];
 const done=state.taxLessons||{};
 const completed=cases.map((c,i)=>done[i]?i:-1).filter(i=>i>=0);
 const practiced=state.clientCases||{};
 const next=completed.find(i=>!practiced[i]);
 if(next===undefined){
  if(!completed.length){
   openModal('<span class="eyebrow">RECEPTION</span><h2>Your first client is waiting</h2><p>Complete a tax training lesson at your computer to unlock a matching client practice case.</p>');
   return;
  }
  openModal('<span class="eyebrow">RECEPTION</span><h2>All available cases completed!</h2><p>Complete another training lesson to unlock your next client appointment.</p>');
  return;
 }
 const c=cases[next];
 openModal('<span class="eyebrow">CLIENT PRACTICE CASE '+String(next+1).padStart(2,'0')+'</span><h2>'+c.title+'</h2><p>'+c.question+'</p>'+c.answers.map((a,i)=>'<button class="choice" data-client-answer="'+i+'">'+a+'</button>').join('')+'<div id="client-result"></div>');
 document.querySelectorAll('[data-client-answer]').forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll('[data-client-answer]').forEach(b=>b.disabled=true);
  const correct=Number(btn.dataset.clientAnswer)===c.correct;
  btn.classList.add(correct?'correct':'wrong');
  $('client-result').innerHTML='<p class="result">'+(correct?'Correct! ':'Not quite. ')+c.explain+'</p><button class="action" id="finish-client">'+(correct?'Complete case · Earn 50 XP':'Review lesson')+'</button>';
  $('finish-client').onclick=()=>{
   if(correct){
    state.clientCases=state.clientCases||{};
    state.clientCases[next]=true;
    state.client=true;
    state.xp+=50;
    state.pay+=35;
    state.clock+=15;
    updateHud();
    closeModal();
   }else{
    this.client();
   }
  };
 });
}

 kitchen(){openModal(`<span class="eyebrow">BREAK ROOM</span><h2>Take care of yourself</h2><p>A good workday includes breaks. Choose something to recharge.</p><button class="choice" id="water">💧 Drink water · Restore hydration</button><button class="choice" id="coffee">☕ Grab coffee · Restore energy</button><button class="choice" id="lunch">🥗 Eat lunch · Restore energy + hydration</button>`);$('water').onclick=()=>{state.water=Math.min(100,state.water+25);state.clock+=5;state.break=true;updateHud();closeModal()};$('coffee').onclick=()=>{state.energy=Math.min(100,state.energy+20);state.clock+=10;state.break=true;updateHud();closeModal()};$('lunch').onclick=()=>{state.energy=Math.min(100,state.energy+30);state.water=Math.min(100,state.water+15);state.clock+=30;state.break=true;updateHud();closeModal()}}
 meeting(){openModal('<span class="eyebrow">CLIENT MEETING ROOM</span><h2>Practice makes progress</h2><p>This room will host longer client appointments and tax-return simulations in a future update. For now, your first client case is waiting at reception.</p>')}
}
const config={type:Phaser.AUTO,parent:'game',backgroundColor:'#e8dfd1',width:960,height:600,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},physics:{default:'arcade',arcade:{debug:false}},scene:[Office]};
new Phaser.Game(config);
$('reset').onclick=()=>{Object.assign(state,{...defaults});localStorage.removeItem('tax-life-save-v2');localStorage.removeItem('tax-life-save-v3');updateHud();location.reload()};
updateHud();
