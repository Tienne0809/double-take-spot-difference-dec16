// Double Take — a spot-the-difference game (Node 22, standard library only).
//
// One source of truth: SCENE_JS below is plain JavaScript that builds four
// hand-composed, procedurally drawn scenes (Harbor Dawn, Market Morning,
// Garden Party, Night Station) as lists of coloured shapes, each scene with
// eight differences. This program runs that code to software-rasterise the
// four screenshots (real renders of the shipped scene code, with the game's
// own HUD, found-rings and remaining counter), embeds the same code into
// game/index.html for the browser, copies game/ and screenshots/ to
// MAKEFUN_OUTPUT_DIR (default /output) and writes dossier.json there with
// buildDossier from vendor/makefun-game.ts. Two runs are byte-identical.
//
// Play: open game/index.html in a desktop browser. No network, no assets.

import { deflateSync } from 'node:zlib';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const SCENE_JS = `
function buildScenes() {
  function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  // shape helpers: r rect, c circle, e ellipse, t triangle, p polygon, l thick line
  function R(a,x,y,w,h,f){a.push({k:'r',x:x,y:y,w:w,h:h,f:f});}
  function C(a,x,y,r,f){a.push({k:'c',x:x,y:y,r:r,f:f});}
  function E(a,x,y,rx,ry,f){a.push({k:'e',x:x,y:y,rx:rx,ry:ry,f:f});}
  function T(a,x1,y1,x2,y2,x3,y3,f){a.push({k:'t',p:[x1,y1,x2,y2,x3,y3],f:f});}
  function P(a,pts,f){a.push({k:'p',p:pts,f:f});}
  function L(a,x1,y1,x2,y2,w,f){a.push({k:'l',x1:x1,y1:y1,x2:x2,y2:y2,w:w,f:f});}
  function sky(a,top,bot,h){ for(var i=0;i<24;i++){ var t=i/23; R(a,0,Math.floor(h*i/24),560,Math.ceil(h/24)+1,mix(top,bot,t)); } }
  function mix(c1,c2,t){ function h(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]; } var A=h(c1),B=h(c2),o='#'; for(var i=0;i<3;i++){ var v=Math.round(A[i]+(B[i]-A[i])*t); o+=('0'+v.toString(16)).slice(-2); } return o; }
  function cloud(a,x,y,s,f){ E(a,x,y,34*s,13*s,f); E(a,x-24*s,y+4*s,22*s,10*s,f); E(a,x+26*s,y+4*s,24*s,11*s,f); E(a,x+2*s,y-8*s,22*s,12*s,f); }
  function bird(a,x,y,s,f,tag){ var n=a.length; L(a,x-9*s,y, x,y-5*s,2.4,f); L(a,x,y-5*s,x+9*s,y,2.4,f); if(tag) for(var i=n;i<a.length;i++) a[i].tag=tag; }
  function tree(a,x,y,s,leaf,trunk){ R(a,x-4*s,y-46*s,8*s,46*s,trunk); C(a,x,y-72*s,30*s,leaf); C(a,x-24*s,y-52*s,21*s,leaf); C(a,x+24*s,y-52*s,21*s,leaf); C(a,x,y-92*s,20*s,leaf); }
  function lamp(a,x,y,s,on){ R(a,x-2.5*s,y-64*s,5*s,64*s,'#2e3440'); R(a,x-9*s,y-78*s,18*s,16*s,'#2e3440'); R(a,x-6*s,y-75*s,12*s,10*s,on?'#ffd76a':'#5b6675');  T(a,x-12*s,y-78*s,x+12*s,y-78*s,x,y-90*s,'#2e3440'); }
  function house(a,x,y,w,h,wall,roof,win){ R(a,x,y-h,w,h,wall); T(a,x-6,y-h,x+w+6,y-h,x+w/2,y-h-26,roof); R(a,x+w/2-7,y-26,14,26,'#6b4a2f'); C(a,x+w/2+4,y-13,2,'#ffd76a');
    for(var r2=0;r2<2;r2++) for(var c2=0;c2<2;c2++){ var wx=x+10+c2*(w-30), wy=y-h+14+r2*30; R(a,wx,wy,13,16,win); L(a,wx+6.5,wy,wx+6.5,wy+16,1.6,'#3a3f4a'); L(a,wx,wy+8,wx+13,wy+8,1.6,'#3a3f4a'); } }
  function boat(a,x,y,s,hull,sail,stripe){ P(a,[x-42*s,y,x+42*s,y,x+30*s,y+18*s,x-30*s,y+18*s],hull); R(a,x-2*s,y-58*s,4*s,58*s,'#6b4a2f');
    T(a,x+4*s,y-56*s,x+4*s,y-6*s,x+36*s,y-6*s,sail); T(a,x-4*s,y-50*s,x-4*s,y-6*s,x-30*s,y-6*s,sail);
    if(stripe){ L(a,x+7*s,y-30*s,x+24*s,y-30*s,5*s,stripe); L(a,x+7*s,y-18*s,x+30*s,y-18*s,5*s,stripe); } }
  function crate(a,x,y,s,f){ R(a,x,y-26*s,34*s,26*s,f); L(a,x,y-26*s,x+34*s,y,2.4,'#00000033'); L(a,x+34*s,y-26*s,x,y,2.4,'#00000033'); R(a,x,y-26*s,34*s,4*s,'#00000022'); }
  function cat(a,x,y,s,f){ var n0=a.length; E(a,x,y,15*s,9*s,f); C(a,x+14*s,y-7*s,7.5*s,f); T(a,x+8*s,y-13*s,x+11*s,y-20*s,x+14*s,y-13*s,f); T(a,x+15*s,y-13*s,x+19*s,y-20*s,x+21*s,y-12*s,f);
    L(a,x-14*s,y-2*s,x-24*s,y-14*s,4*s,f); C(a,x+16.5*s,y-8*s,1.4*s,'#22262e'); for(var i=n0;i<a.length;i++) a[i].tag='cat'; }
  function flower(a,x,y,s,petal){ L(a,x,y,x,y-13*s,2.2,'#3f7d3a'); for(var i=0;i<5;i++){ var an=i/5*Math.PI*2; C(a,x+Math.cos(an)*5*s,y-16*s+Math.sin(an)*5*s,4.2*s,petal); } C(a,x,y-16*s,3.4*s,'#ffd76a'); }
  function balloon(a,x,y,s,f){ var n0=a.length; E(a,x,y,15*s,18*s,f); E(a,x-5*s,y-6*s,5*s,8*s,'#ffffff55'); T(a,x-3*s,y+18*s,x+3*s,y+18*s,x,y+23*s,f); L(a,x,y+23*s,x+4*s,y+52*s,1.6,'#4a4a55'); for(var i=n0;i<a.length;i++) a[i].tag='balloon'+x; }
  function bunting(a,x1,y1,x2,y2,cols){ var n=9; for(var i=0;i<n;i++){ var t=i/(n-1), x=x1+(x2-x1)*t, y=y1+(y2-y1)*t+Math.sin(t*Math.PI)*16; if(i<n-1){ var t2=(i+1)/(n-1); L(a,x,y,x1+(x2-x1)*t2,y1+(y2-y1)*t2+Math.sin(t2*Math.PI)*16,1.8,'#4a4a55'); } T(a,x-7,y,x+7,y,x,y+15,cols[i%cols.length]); } }
  function fruitPile(a,x,y,cols,r){ var rows=[5,4,3]; for(var ri=0;ri<3;ri++) for(var i=0;i<rows[ri];i++){ C(a,x+i*(r*1.9)+ri*r*0.95,y-ri*r*1.55,r,cols[(i+ri)%cols.length]); } }
  function stars(a,seed,n,h){ var r=rng(seed); for(var i=0;i<n;i++){ var x=r()*556+2,y=r()*h+2,s=r()*1.8+0.8; C(a,x,y,s,'#e8ecff'); } }

  var scenes = [];

  // ---------- 1. Harbor Dawn ----------
  (function(){ var a=[]; sky(a,'#2e4a7a','#f2a65a',300); C(a,452,86,30,'#ffd76a'); C(a,452,86,40,'#ffdf8e55');
    cloud(a,110,64,1,'#f7c8a0'); cloud(a,300,44,0.8,'#f2b98c'); cloud(a,470,150,0.7,'#eaa87e');
    bird(a,180,110,1,'#33415e','bird1'); bird(a,220,92,0.8,'#33415e'); bird(a,140,128,0.7,'#33415e');
    R(a,0,292,560,168,'#2f6f8f'); var wr=rng(4242); for(var i=0;i<30;i++){ var wx=wr()*520+8, wy=308+wr()*132; L(a,wx,wy,wx+16+wr()*28,wy,2.4,'#7fc4d8'); }
    E(a,452,310,44,7,'#ffd76a88');
    // lighthouse on rocks
    P(a,[24,330,120,330,104,296,44,296],'#5b6675'); P(a,[44,330,104,330,96,306,56,306],'#6e7a8a');
    P(a,[58,300,88,300,84,196,62,196],'#f4f1ea'); P(a,[60,272,86,272,84,244,62,244],'#d94f4f'); P(a,[62,222,84,222,83,200,63,200],'#d94f4f');
    R(a,60,178,26,20,'#2e3440'); R(a,65,182,16,12,'#ffd76a'); T(a,56,178,90,178,73,158,'#2e3440'); R(a,68,258,10,16,'#2e3440');
    // shore houses right
    R(a,392,300,168,26,'#8a7a63'); house(a,398,302,64,86,'#f2d8a7','#b5542f','#ffe9a8'); house(a,472,302,70,104,'#f7ead2','#8a4a6b','#ffe9a8');
    // dock + crates + lamp
    R(a,120,392,300,12,'#7a5a3a'); for(var d=0;d<7;d++) R(a,132+d*44,404,9,34,'#63482c');
    crate(a,150,392,1,'#c98f4e'); crate(a,188,392,0.85,'#b57f42'); crate(a,158,366,0.8,'#d9a55e');
    lamp(a,392,392,1,true); cat(a,300,384,1,'#3a3f4a');
    boat(a,238,336,1,'#b5542f','#f7f2e4',null); boat(a,352,356,0.72,'#2f6f8f','#f2d8a7',null); boat(a,96,420,0.85,'#3f7d6b','#f7f2e4',null);
    R(a,0,440,560,20,'#275d78');
    var diffs=[
      {x:452,y:86,r:44,label:'the sun',left:[],right:[C2(452,86,30,'#f28c4b')]},
      {x:238,y:306,r:40,label:'the big sail stripes',left:[],right:stripes(238,336,1)},
      {x:73,y:258,r:30,label:'the lighthouse bands',left:[],right:[{k:'p',p:[59,286,87,286,86,258,60,258],f:'#2f6f8f'}]},
      {x:300,y:384,r:34,label:'the dock cat',left:[],right:[{k:'r',x:272,y:362,w:62,h:30,f:'#00000000'}],hideCat:true},
      {x:392,y:330,r:34,label:'the dock lamp',left:[],right:[{k:'r',x:386,y:318,w:12,h:10,f:'#5b6675'}]},
      {x:507,y:230,r:36,label:'a lit window',left:[],right:[{k:'r',x:482,y:212,w:13,h:16,f:'#3a4a63'}]},
      {x:180,y:110,r:30,label:'a gull',left:[],right:[],hideBird:true},
      {x:352,y:330,r:36,label:'the small boat flag',left:flag(352,304,'#d94f4f'),right:flag(352,304,'#3f7d6b')}
    ];
    function C2(x,y,r,f){ return {k:'c',x:x,y:y,r:r,f:f}; }
    function stripes(x,y,s){ return [{k:'l',x1:x+7*s,y1:y-30*s,x2:x+24*s,y2:y-30*s,w:5*s,f:'#d94f4f'},{k:'l',x1:x+7*s,y1:y-18*s,x2:x+30*s,y2:y-18*s,w:5*s,f:'#d94f4f'}]; }
    function flag(x,y,f){ return [{k:'l',x1:x,y1:y,x2:x,y2:y-22,w:2.6,f:'#6b4a2f'},{k:'t',p:[x,y-22,x+22,y-16,x,y-10],f:f}]; }
    scenes.push({name:'Harbor Dawn',sub:'Eight changes hide in the morning light',shapes:a,diffs:diffs,accent:'#f2a65a'});
  })();

  // ---------- 2. Market Morning ----------
  (function(){ var a=[]; sky(a,'#7ec8e3','#fdf3d8',250); C(a,66,58,26,'#ffd76a'); cloud(a,240,56,0.9,'#ffffff'); cloud(a,440,84,0.75,'#ffffff');
    house(a,16,268,92,150,'#f2d8a7','#b5542f','#bfe3f2'); house(a,452,268,92,166,'#f7d9c4','#8a4a6b','#bfe3f2'); house(a,214,262,120,128,'#fdf0d5','#3f7d6b','#bfe3f2');
    R(a,0,262,560,198,'#e8d9b8'); for(var i=0;i<9;i++) L(a,0,286+i*20,560,286+i*20,2,'#d9c69c');
    bunting(a,30,150,280,120,['#d94f4f','#f2a65a','#3f7d6b','#4a7ec2']); bunting(a,280,120,530,150,['#4a7ec2','#d94f4f','#ffd76a','#3f7d6b']);
    // stalls
    function stall(x,awn,trim){ R(a,x,330,150,14,'#7a5a3a'); R(a,x+6,344,10,66,'#63482c'); R(a,x+134,344,10,66,'#63482c');
      for(var i=0;i<6;i++){ P(a,[x-8+i*27,242,x+19+i*27,242,x+12+i*27,276,x-15+i*27,276],i%2?trim:awn); }
      R(a,x-8,236,166,8,'#63482c'); R(a,x+2,276,6,58,'#63482c'); R(a,x+142,276,6,58,'#63482c'); }
    stall(36,'#d94f4f','#f7f2e4'); stall(206,'#3f7d6b','#f7f2e4'); stall(376,'#f2a65a','#f7f2e4');
    fruitPile(a,58,322,['#e2543e','#f28c4b','#d94f4f'],11); fruitPile(a,128,322,['#ffd76a','#f2c14e','#ffe9a8'],11);
    fruitPile(a,228,322,['#7ec850','#4a9e4a','#a8d86a'],11); fruitPile(a,298,322,['#9b6bc9','#7a4aa8','#c49ae0'],11);
    fruitPile(a,398,322,['#f28c4b','#e2543e','#ffd76a'],11); fruitPile(a,468,322,['#e2543e','#c93a5e','#f27a9b'],11);
    crate(a,60,442,1.1,'#c98f4e'); crate(a,448,442,1.1,'#c98f4e'); cat(a,282,428,1.15,'#e08a3c');
    lamp(a,196,442,1,false); lamp(a,366,442,1,false);
    // baker sign on middle house
    R(a,252,150,44,30,'#7a5a3a'); C(a,274,162,9,'#f2d8a7'); L(a,266,158,282,166,2.4,'#c98f4e'); L(a,282,158,266,166,2.4,'#c98f4e');
    var diffs=[
      {x:111,y:259,r:44,label:'the red awning',left:[],right:awnSwap(36,'#4a7ec2')},
      {x:274,y:165,r:34,label:'the bakery sign',left:[],right:[{k:'c',x:274,y:162,r:9,f:'#7a5a3a'},{k:'e',x:274,y:162,rx:13,ry:7,f:'#f2d8a7'}]},
      {x:282,y:428,r:36,label:'the market cat',left:[],right:[],hideCat:true},
      {x:70,y:300,r:34,label:'the apple pile',left:[],right:[{k:'c',x:80,y:290,r:11,f:'#7ec850'},{k:'c',x:102,y:290,r:11,f:'#7ec850'}]},
      {x:196,y:380,r:34,label:'a street lamp',left:[],right:[{k:'r',x:190,y:368,w:12,h:10,f:'#ffd76a'},{k:'c',x:196,y:373,r:16,f:'#ffe9a888'}]},
      {x:498,y:190,r:36,label:'a window',left:[],right:[{k:'r',x:462,y:116,w:13,h:16,f:'#ffd76a'}]},
      {x:451,y:259,r:44,label:'the orange awning',left:[],right:awnSwap(376,'#d94f4f')},
      {x:155,y:140,r:36,label:'the bunting',left:[],right:[{k:'t',p:[148,146,162,146,155,161],f:'#2e3440'}]}
    ];
    function awnSwap(x,col){ var o=[]; for(var i=0;i<6;i+=2) o.push({k:'p',p:[x-8+i*27,242,x+19+i*27,242,x+12+i*27,276,x-15+i*27,276],f:col}); return o; }
    scenes.push({name:'Market Morning',sub:'Stalls, fruit and one very smug cat',shapes:a,diffs:diffs,accent:'#3f7d6b'});
  })();

  // ---------- 3. Garden Party ----------
  (function(){ var a=[]; sky(a,'#8fd0f2','#eaf7d8',240); C(a,500,54,25,'#ffd76a'); cloud(a,130,58,0.9,'#ffffff'); cloud(a,330,40,0.7,'#ffffff');
    R(a,0,300,560,160,'#79b657'); R(a,0,300,560,16,'#8fce6a');
    // fence
    for(var i=0;i<14;i++){ R(a,8+i*40,252,14,64,'#f7f2e4'); T(a,8+i*40,252,22+i*40,252,15+i*40,240,'#f7f2e4'); } R(a,0,268,560,8,'#e8dfc8'); R(a,0,292,560,8,'#e8dfc8');
    tree(a,74,330,1.25,'#4a9e4a','#7a5a3a'); tree(a,486,330,1.15,'#3f8f5a','#7a5a3a'); tree(a,280,322,0.8,'#5aa84e','#7a5a3a');
    bunting(a,74,238,280,262,['#d94f4f','#ffd76a','#4a7ec2','#f27a9b']); bunting(a,280,262,486,238,['#f27a9b','#3f7d6b','#f2a65a','#d94f4f']);
    // picnic blanket + cake
    P(a,[176,430,384,430,420,458,140,458],'#d94f4f'); P(a,[200,430,232,430,244,458,196,458],'#f7f2e4'); P(a,[264,430,296,430,304,458,260,458],'#f7f2e4'); P(a,[328,430,360,430,364,458,324,458],'#f7f2e4');
    R(a,252,398,56,14,'#f7f2e4'); R(a,258,384,44,14,'#f27a9b'); R(a,264,372,32,12,'#f7f2e4');
    C(a,272,368,5,'#d94f4f'); C(a,288,368,5,'#d94f4f'); L(a,280,372,280,356,3,'#ffd76a'); C(a,280,352,4.5,'#f28c4b');
    // teapot + cups
    E(a,210,414,17,12,'#4a7ec2'); T(a,194,410,180,402,196,420,'#4a7ec2'); C(a,210,400,5,'#2e4a7a');
    R(a,330,408,16,11,'#f7f2e4'); R(a,352,408,16,11,'#f7f2e4');
    balloon(a,140,190,1,'#d94f4f'); balloon(a,178,160,0.9,'#4a7ec2'); balloon(a,420,176,1,'#ffd76a'); balloon(a,452,146,0.85,'#f27a9b');
    cat(a,120,424,1.1,'#f7f2e4'); crate(a,452,446,0.95,'#c98f4e');
    var r=rng(7); var petals=['#f27a9b','#ffd76a','#ffffff','#c49ae0','#f28c4b'];
    for(var f=0;f<26;f++){ flower(a,16+r()*528,352+r()*96,0.8+r()*0.5,petals[f%petals.length]); }
    bird(a,210,96,0.9,'#33415e'); bird(a,248,80,0.75,'#33415e');
    var diffs=[
      {x:140,y:190,r:38,label:'a red balloon',left:[],right:[{k:'e',x:140,y:190,rx:15,ry:18,f:'#3f7d6b'}]},
      {x:280,y:384,r:40,label:'the cake icing',left:[],right:[{k:'r',x:258,y:384,w:44,h:14,f:'#4a7ec2'}]},
      {x:120,y:424,r:36,label:'the garden cat',left:[],right:[],hideCat:true},
      {x:280,y:250,r:40,label:'the little tree',left:[],right:[{k:'c',x:280,y:232,r:13,f:'#f27a9b'},{k:'c',x:262,y:252,r:10,f:'#f27a9b'},{k:'c',x:298,y:252,r:10,f:'#f27a9b'}]},
      {x:210,y:414,r:34,label:'the teapot',left:[],right:[{k:'e',x:210,y:414,rx:17,ry:12,f:'#d94f4f'}]},
      {x:74,y:240,r:42,label:'apples in the tree',left:[],right:[{k:'c',x:56,y:238,r:6,f:'#d94f4f'},{k:'c',x:92,y:226,r:6,f:'#d94f4f'},{k:'c',x:74,y:262,r:6,f:'#d94f4f'},{k:'c',x:44,y:262,r:6,f:'#d94f4f'}]},
      {x:420,y:176,r:38,label:'a yellow balloon',left:[],right:[],hideBalloon:true},
      {x:338,y:414,r:34,label:'a teacup',left:[],right:[{k:'r',x:330,y:408,w:16,h:11,f:'#79b657'}]}
    ];
    scenes.push({name:'Garden Party',sub:'Cake, balloons and a cat on the blanket',shapes:a,diffs:diffs,accent:'#f27a9b'});
  })();

  // ---------- 4. Night Station ----------
  (function(){ var a=[]; sky(a,'#141c33','#2e3a5e',290); stars(a,99,90,240); C(a,492,62,24,'#f4f1ea'); C(a,482,54,20,'#1c2745');
    R(a,0,330,560,130,'#3a4152'); R(a,0,330,560,10,'#ffd76a');
    // station building
    R(a,24,150,200,180,'#4a3a52'); T(a,14,150,234,150,124,104,'#2e2438'); R(a,104,96,40,26,'#2e2438');
    C(a,124,182,30,'#f7f2e4'); C(a,124,182,30,'#00000000'); L(a,124,182,124,160,4,'#2e3440'); L(a,124,182,140,190,4,'#2e3440'); C(a,124,182,4,'#d94f4f');
    for(var i=0;i<12;i++){ var an=i/12*Math.PI*2; C(a,124+Math.cos(an)*24,182+Math.sin(an)*24,2.2,'#2e3440'); }
    R(a,44,238,34,44,'#ffd76a'); R(a,170,238,34,44,'#ffd76a'); L(a,61,238,61,282,2.4,'#2e3440'); L(a,187,238,187,282,2.4,'#2e3440');
    R(a,104,262,40,68,'#2e2438'); C(a,136,298,3,'#ffd76a');
    R(a,54,214,140,18,'#ffd76a'); R(a,64,220,120,6,'#2e3440');
    // train
    R(a,252,238,292,84,'#2f6f8f'); R(a,252,238,292,16,'#275d78'); R(a,252,300,292,10,'#ffd76a');
    for(var w2=0;w2<5;w2++){ R(a,268+w2*54,262,38,30,'#ffe9a8'); L(a,287+w2*54,262,287+w2*54,292,2.4,'#275d78'); }
    C(a,292,336,17,'#22262e'); C(a,292,336,7,'#8a93a5'); C(a,380,336,17,'#22262e'); C(a,380,336,7,'#8a93a5'); C(a,486,336,17,'#22262e'); C(a,486,336,7,'#8a93a5');
    R(a,240,356,320,6,'#8a93a5'); for(var s2=0;s2<9;s2++) R(a,248+s2*36,362,22,7,'#5b4a3a');
    // platform props
    lamp(a,238,404,1.1,true); lamp(a,520,404,1.1,true);
    R(a,60,386,110,10,'#7a5a3a'); R(a,66,396,10,26,'#63482c'); R(a,154,396,10,26,'#63482c'); R(a,60,362,110,9,'#7a5a3a');
    crate(a,428,428,1,'#8a6a42'); crate(a,466,428,0.85,'#7a5a3a'); cat(a,196,420,1.05,'#22262e');
    R(a,330,150,120,44,'#f7f2e4'); R(a,330,150,120,12,'#d94f4f'); R(a,342,170,96,6,'#2e3440'); R(a,342,182,64,6,'#8a93a5');
    L(a,390,150,390,110,4,'#2e3440'); R(a,372,96,36,16,'#2e3440'); C(a,390,104,6,'#7ec850');
    var diffs=[
      {x:124,y:182,r:40,label:'the station clock',left:[],right:[{k:'l',x1:124,y1:182,x2:108,y2:196,w:4,f:'#f7f2e4'},{k:'l',x1:124,y1:182,x2:124,y2:204,w:4,f:'#2e3440'}]},
      {x:390,y:104,r:32,label:'the signal light',left:[],right:[{k:'c',x:390,y:104,r:6,f:'#d94f4f'}]},
      {x:196,y:420,r:36,label:'the platform cat',left:[],right:[],hideCat:true},
      {x:322,y:277,r:36,label:'a train window',left:[],right:[{k:'r',x:322,y:262,w:38,h:30,f:'#2e4a63'}]},
      {x:492,y:62,r:38,label:'the moon',left:[],right:[{k:'c',x:492,y:62,r:24,f:'#f4f1ea'}]},
      {x:520,y:332,r:36,label:'a platform lamp',left:[],right:[{k:'r',x:513,y:322,w:13,h:11,f:'#5b6675'}]},
      {x:390,y:172,r:42,label:'the timetable board',left:[],right:[{k:'r',x:330,y:150,w:120,h:12,f:'#3f7d6b'}]},
      {x:61,y:260,r:34,label:'a station window',left:[],right:[{k:'r',x:44,y:238,w:34,h:44,f:'#3a4a63'}]}
    ];
    scenes.push({name:'Night Station',sub:'The last train waits under a thin moon',shapes:a,diffs:diffs,accent:'#ffd76a'});
  })();

  return scenes;
}
`;

type Shape = { tag?: string;
  k: string; x?: number; y?: number; w?: number; h?: number; r?: number;
  rx?: number; ry?: number; p?: number[]; x1?: number; y1?: number;
  x2?: number; y2?: number; f: string;
};
type Diff = { x: number; y: number; r: number; label: string; left: Shape[]; right: Shape[]; hideCat?: boolean; hideBird?: boolean; hideBalloon?: boolean };
type Scene = { name: string; sub: string; shapes: Shape[]; diffs: Diff[]; accent: string };

const buildScenes = new Function(SCENE_JS + '\nreturn buildScenes;')() as () => Scene[];
const scenes = buildScenes();

// ---------- tiny 5x7 bitmap font (uppercase) for screenshot HUD text ----------
const FONT: Record<string, string[]> = {
  A: ['01110','10001','10001','11111','10001','10001','10001'], B: ['11110','10001','10001','11110','10001','10001','11110'],
  C: ['01110','10001','10000','10000','10000','10001','01110'], D: ['11100','10010','10001','10001','10001','10010','11100'],
  E: ['11111','10000','10000','11110','10000','10000','11111'], F: ['11111','10000','10000','11110','10000','10000','10000'],
  G: ['01110','10001','10000','10111','10001','10001','01111'], H: ['10001','10001','10001','11111','10001','10001','10001'],
  I: ['01110','00100','00100','00100','00100','00100','01110'], J: ['00111','00010','00010','00010','00010','10010','01100'],
  K: ['10001','10010','10100','11000','10100','10010','10001'], L: ['10000','10000','10000','10000','10000','10000','11111'],
  M: ['10001','11011','10101','10101','10001','10001','10001'], N: ['10001','11001','10101','10011','10001','10001','10001'],
  O: ['01110','10001','10001','10001','10001','10001','01110'], P: ['11110','10001','10001','11110','10000','10000','10000'],
  Q: ['01110','10001','10001','10001','10101','10010','01101'], R: ['11110','10001','10001','11110','10100','10010','10001'],
  S: ['01111','10000','10000','01110','00001','00001','11110'], T: ['11111','00100','00100','00100','00100','00100','00100'],
  U: ['10001','10001','10001','10001','10001','10001','01110'], V: ['10001','10001','10001','10001','10001','01010','00100'],
  W: ['10001','10001','10001','10101','10101','10101','01010'], X: ['10001','01010','00100','00100','00100','01010','10001'],
  Y: ['10001','01010','00100','00100','00100','00100','00100'], Z: ['11111','00001','00010','00100','01000','10000','11111'],
  '0': ['01110','10001','10011','10101','11001','10001','01110'], '1': ['00100','01100','00100','00100','00100','00100','01110'],
  '2': ['01110','10001','00001','00110','01000','10000','11111'], '3': ['11110','00001','00001','01110','00001','00001','11110'],
  '4': ['00010','00110','01010','10010','11111','00010','00010'], '5': ['11111','10000','11110','00001','00001','10001','01110'],
  '6': ['01110','10000','10000','11110','10001','10001','01110'], '7': ['11111','00001','00010','00100','01000','01000','01000'],
  '8': ['01110','10001','10001','01110','10001','10001','01110'], '9': ['01110','10001','10001','01111','00001','00001','01110'],
  ' ': ['00000','00000','00000','00000','00000','00000','00000'], '-': ['00000','00000','00000','01110','00000','00000','00000'],
  '/': ['00001','00001','00010','00100','01000','10000','10000'], ':': ['00000','00100','00000','00000','00000','00100','00000'],
  '.': ['00000','00000','00000','00000','00000','00110','00110'], '!': ['00100','00100','00100','00100','00100','00000','00100'],
  '+': ['00000','00100','00100','01110','00100','00100','00000'], "'": ['00100','00100','01000','00000','00000','00000','00000'],
};

// ---------- software rasteriser ----------
class Raster {
  buf: Uint8Array;
  w: number;
  h: number;
  constructor(w: number, h: number) { this.w = w; this.h = h; this.buf = new Uint8Array(w * h * 3); }
  px(x: number, y: number, rgb: [number, number, number], alpha: number) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.buf[i] = Math.round(this.buf[i] * (1 - alpha) + rgb[0] * alpha);
    this.buf[i + 1] = Math.round(this.buf[i + 1] * (1 - alpha) + rgb[1] * alpha);
    this.buf[i + 2] = Math.round(this.buf[i + 2] * (1 - alpha) + rgb[2] * alpha);
  }
  fill(x: number, y: number, w: number, h: number, f: string) {
    const [rgb, a] = parseColor(f);
    for (let yy = Math.max(0, Math.floor(y)); yy < Math.min(this.h, y + h); yy++)
      for (let xx = Math.max(0, Math.floor(x)); xx < Math.min(this.w, x + w); xx++) this.px(xx, yy, rgb, a);
  }
  shape(s: Shape, ox: number, oy: number, sc: number) {
    const [rgb, a] = parseColor(s.f);
    if (a === 0) return;
    if (s.k === 'r') { this.fill(ox + s.x! * sc, oy + s.y! * sc, s.w! * sc, s.h! * sc, s.f); return; }
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    const pts: [number, number][] = [];
    if (s.k === 'c' || s.k === 'e') { const rx = (s.rx ?? s.r!) * sc, ry = (s.ry ?? s.r!) * sc; minX = ox + s.x! * sc - rx; maxX = ox + s.x! * sc + rx; minY = oy + s.y! * sc - ry; maxY = oy + s.y! * sc + ry; }
    else if (s.k === 't' || s.k === 'p') { for (let i = 0; i < s.p!.length; i += 2) { const X = ox + s.p![i] * sc, Y = oy + s.p![i + 1] * sc; pts.push([X, Y]); minX = Math.min(minX, X); maxX = Math.max(maxX, X); minY = Math.min(minY, Y); maxY = Math.max(maxY, Y); } }
    else if (s.k === 'l') { const pad = (s.w! * sc) / 2 + 1; minX = ox + Math.min(s.x1!, s.x2!) * sc - pad; maxX = ox + Math.max(s.x1!, s.x2!) * sc + pad; minY = oy + Math.min(s.y1!, s.y2!) * sc - pad; maxY = oy + Math.max(s.y1!, s.y2!) * sc + pad; }
    for (let yy = Math.max(0, Math.floor(minY)); yy <= Math.min(this.h - 1, maxY); yy++) {
      for (let xx = Math.max(0, Math.floor(minX)); xx <= Math.min(this.w - 1, maxX); xx++) {
        let inside = false;
        if (s.k === 'c' || s.k === 'e') { const dx = (xx - (ox + s.x! * sc)) / ((s.rx ?? s.r!) * sc), dy = (yy - (oy + s.y! * sc)) / ((s.ry ?? s.r!) * sc); inside = dx * dx + dy * dy <= 1; }
        else if (s.k === 't' || s.k === 'p') inside = inPoly(xx, yy, pts);
        else if (s.k === 'l') inside = distSeg(xx, yy, ox + s.x1! * sc, oy + s.y1! * sc, ox + s.x2! * sc, oy + s.y2! * sc) <= (s.w! * sc) / 2;
        if (inside) this.px(xx, yy, rgb, a);
      }
    }
  }
  ring(cx: number, cy: number, r: number, f: string, width = 5) {
    const [rgb, a] = parseColor(f);
    for (let yy = Math.floor(cy - r - width); yy <= cy + r + width; yy++)
      for (let xx = Math.floor(cx - r - width); xx <= cx + r + width; xx++) {
        const d = Math.hypot(xx - cx, yy - cy);
        if (Math.abs(d - r) <= width / 2) this.px(xx, yy, rgb, a);
      }
  }
  text(str: string, x: number, y: number, scale: number, f: string) {
    const [rgb, a] = parseColor(f);
    let cx = x;
    for (const ch of str.toUpperCase()) {
      const g = FONT[ch] ?? FONT[' '];
      for (let row = 0; row < 7; row++) for (let col = 0; col < 5; col++)
        if (g[row][col] === '1') for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++)
          this.px(cx + col * scale + dx, y + row * scale + dy, rgb, a);
      cx += 6 * scale;
    }
    return cx - x;
  }
  textWidth(str: string, scale: number) { return str.length * 6 * scale - scale; }
}

function parseColor(f: string): [[number, number, number], number] {
  const hex = f.replace('#', '');
  const rgb: [number, number, number] = [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  const a = hex.length >= 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
  return [rgb, a];
}
function inPoly(x: number, y: number, pts: [number, number][]) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function distSeg(px: number, py: number, x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1, dy = y2 - y1;
  const t = dx === 0 && dy === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

// ---------- PNG encoder ----------
const CRC_TABLE = (() => { const t = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return t; })();
function crc32(buf: Buffer) { let c = 0xffffffff; for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePng(img: Raster): Buffer {
  const raw = Buffer.alloc(img.h * (1 + img.w * 3));
  for (let y = 0; y < img.h; y++) { raw[y * (1 + img.w * 3)] = 0; Buffer.from(img.buf.buffer, y * img.w * 3, img.w * 3).copy(raw, y * (1 + img.w * 3) + 1); }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(img.w, 0); ihdr.writeUInt32BE(img.h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

function hiddenOnRight(scene: Scene, s: Shape & { tag?: string }): boolean {
  if (!s.tag) return false;
  return scene.diffs.some((d) =>
    (d.hideCat && s.tag === 'cat') || (d.hideBird && s.tag === 'bird1') || (d.hideBalloon && s.tag === 'balloon420'));
}

// ---------- screenshot render: the game's own frame, mid-play ----------
function renderShot(scene: Scene, foundIdx: number[], score: number, time: string, hints: number): Buffer {
  const W = 1280, H = 720;
  const img = new Raster(W, H);
  img.fill(0, 0, W, H, '#1c2438');
  img.fill(0, 0, W, 104, '#141b2c');
  img.fill(0, 104, W, 5, scene.accent);
  img.text('DOUBLE TAKE', 36, 26, 5, '#f7f2e4');
  img.text(scene.name.toUpperCase() + ' - ' + scene.sub.toUpperCase(), 38, 72, 2, '#a8b4cc');
  const found = foundIdx.length, remain = scene.diffs.length - found;
  const pill = 'FOUND ' + found + '/' + scene.diffs.length + ' - ' + remain + ' REMAIN';
  const pw = img.textWidth(pill, 3) + 36;
  img.fill(W - pw - 36, 24, pw, 46, '#2e7d4f');
  img.text(pill, W - pw - 18, 36, 3, '#ffffff');
  img.text('SCORE ' + score + '   TIME ' + time + '   HINTS ' + hints, W - img.textWidth('SCORE ' + score + '   TIME ' + time + '   HINTS ' + hints, 2) - 36, 80, 2, '#ffd76a');
  const panelY = 132, panelW = 588, panelH = 483, sc = panelW / 560;
  const xs = [36, W - 36 - panelW];
  for (let side = 0; side < 2; side++) {
    const ox = xs[side];
    img.fill(ox - 6, panelY - 6, panelW + 12, panelH + 12, '#f7f2e4');
    for (const s of scene.shapes) { if (side === 1 && hiddenOnRight(scene, s)) continue; img.shape(s, ox, panelY, sc); }
    for (const d of scene.diffs) for (const s of side === 0 ? d.left : d.right) img.shape(s, ox, panelY, sc);
    for (const i of foundIdx) {
      const d = scene.diffs[i];
      img.ring(ox + d.x * sc, panelY + d.y * sc, d.r * sc * 0.82, '#22c55e', 6);
      img.ring(ox + d.x * sc, panelY + d.y * sc, d.r * sc * 0.82, '#ffffff', 2);
    }
    img.text(side === 0 ? 'PICTURE A' : 'PICTURE B', ox + 12, panelY + panelH - 30, 2, '#141b2c');
  }
  // progress pips + footer
  let px = 36;
  for (let i = 0; i < scene.diffs.length; i++) {
    const on = foundIdx.includes(i);
    img.shape({ k: 'c', x: 0, y: 0, r: 11, f: on ? '#22c55e' : '#3a4663' }, px + 11, 660, 1);
    if (on) img.text('!', px + 7, 652, 2, '#ffffff');
    px += 34;
  }
  img.text('CLICK EITHER PICTURE WHERE THEY DIFFER', 340, 650, 2, '#a8b4cc');
  img.text('H HINT   R RESTART   1-4 LEVEL   M MUTE', 340, 678, 2, '#6e7a94');
  img.text('LEVEL ' + (scenes.indexOf(scene) + 1) + ' OF 4', W - img.textWidth('LEVEL 1 OF 4', 2) - 36, 650, 2, '#ffd76a');
  return encodePng(img);
}

// ---------- browser game ----------
function gameHtml(): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Double Take - spot the difference</title>
<style>
  body{margin:0;background:#1c2438;color:#f7f2e4;font-family:Georgia,'Times New Roman',serif;text-align:center}
  header{background:#141b2c;padding:14px 20px 10px;border-bottom:5px solid #f2a65a}
  h1{margin:0;font-size:34px;letter-spacing:3px}
  #sub{color:#a8b4cc;font-style:italic;margin-top:2px}
  #hud{display:flex;gap:14px;justify-content:center;align-items:center;margin:14px 0 10px;flex-wrap:wrap;font-size:19px}
  .pill{background:#2e7d4f;color:#fff;border-radius:999px;padding:7px 20px;font-weight:bold;letter-spacing:1px}
  .stat{color:#ffd76a}
  canvas{background:#f7f2e4;padding:6px;border-radius:8px;box-shadow:0 14px 40px rgba(0,0,0,.5);cursor:crosshair;max-width:97vw}
  #bar{margin:14px 0 26px}
  button{background:#2a3550;color:#f7f2e4;border:2px solid #4a5a7d;border-radius:999px;padding:9px 20px;font-size:16px;margin:0 5px;cursor:pointer;font-family:inherit}
  button:hover{background:#3a4a6e} button.on{border-color:#ffd76a;color:#ffd76a}
  #msg{min-height:28px;font-size:20px;color:#ffd76a;font-style:italic}
  #help{color:#6e7a94;font-size:14px;margin-bottom:30px}
</style></head><body>
<header><h1>DOUBLE TAKE</h1><div id="sub"></div></header>
<div id="hud"><span class="pill" id="counter"></span><span class="stat" id="score"></span><span class="stat" id="time"></span><span class="stat" id="hints"></span><span id="pips"></span></div>
<canvas id="cv" width="1160" height="483"></canvas>
<div id="msg"></div>
<div id="bar"></div>
<div id="help">Click either picture where the two differ. Wrong clicks cost 5 seconds. Keys: arrows + Enter aim, H hint, R restart, 1-4 level, M mute.</div>
<script>
${SCENE_JS}
var scenes = buildScenes();
var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
var PANEL_W = 560, PANEL_H = 460, GAP = 40, TOP = 12;
var level = 0, found = [], score = 0, totalScore = 0, hints = 3, seconds = 0, streak = 0;
var particles = [], marks = [], hintAt = -1, hintUntil = 0, cursor = {x:280,y:230,side:0}, muted = false, done = false, started = Date.now();
var audio = null;
function beep(freq, dur, type, vol) {
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    var o = audio.createOscillator(), g = audio.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.12, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch (e) {}
}
function drawShape(s, ox) {
  ctx.fillStyle = s.f; ctx.strokeStyle = s.f;
  if (s.k === 'r') ctx.fillRect(ox + s.x, TOP + s.y, s.w, s.h);
  else if (s.k === 'c' || s.k === 'e') { ctx.beginPath(); ctx.ellipse(ox + s.x, TOP + s.y, s.rx || s.r, s.ry || s.r, 0, 0, 7); ctx.fill(); }
  else if (s.k === 't' || s.k === 'p') { ctx.beginPath(); ctx.moveTo(ox + s.p[0], TOP + s.p[1]); for (var i = 2; i < s.p.length; i += 2) ctx.lineTo(ox + s.p[i], TOP + s.p[i + 1]); ctx.closePath(); ctx.fill(); }
  else if (s.k === 'l') { ctx.lineWidth = s.w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ox + s.x1, TOP + s.y1); ctx.lineTo(ox + s.x2, TOP + s.y2); ctx.stroke(); }
}
function fmt(sec) { var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
function render(now) {
  var scene = scenes[level];
  ctx.clearRect(0, 0, cv.width, cv.height);
  for (var side = 0; side < 2; side++) {
    var ox = side === 0 ? 0 : PANEL_W + GAP;
    ctx.save(); ctx.beginPath(); ctx.rect(ox, TOP, PANEL_W, PANEL_H); ctx.clip();
    scene.shapes.forEach(function (s) {
      if (side === 1 && s.tag && scene.diffs.some(function (d) {
        return (d.hideCat && s.tag === 'cat') || (d.hideBird && s.tag === 'bird1') || (d.hideBalloon && s.tag === 'balloon420');
      })) return;
      drawShape(s, ox);
    });
    scene.diffs.forEach(function (d) { (side === 0 ? d.left : d.right).forEach(function (s) { drawShape(s, ox); }); });
    ctx.restore();
    ctx.strokeStyle = '#141b2c'; ctx.lineWidth = 2; ctx.strokeRect(ox, TOP, PANEL_W, PANEL_H);
    ctx.fillStyle = 'rgba(20,27,44,.75)'; ctx.font = 'bold 15px Georgia'; ctx.fillText(side === 0 ? 'PICTURE A' : 'PICTURE B', ox + 12, TOP + PANEL_H - 12);
    found.forEach(function (i) {
      var d = scene.diffs[i], pulse = 1 + Math.sin(now / 300) * 0.03;
      ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(ox + d.x, TOP + d.y, d.r * 0.82 * pulse, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(ox + d.x, TOP + d.y, d.r * 0.82 * pulse, 0, 7); ctx.stroke();
    });
    if (hintAt >= 0 && now < hintUntil && found.indexOf(hintAt) < 0) {
      var hd = scene.diffs[hintAt];
      ctx.strokeStyle = 'rgba(255,183,0,' + (0.45 + 0.4 * Math.sin(now / 120)) + ')'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(ox + hd.x, TOP + hd.y, hd.r * (0.9 + 0.25 * Math.sin(now / 160)), 0, 7); ctx.stroke();
    }
    marks.forEach(function (m) {
      if (m.side !== side) return;
      var age = (now - m.t) / 700; if (age > 1) return;
      ctx.strokeStyle = 'rgba(217,79,79,' + (1 - age) + ')'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      var r = 13;
      ctx.beginPath();
      ctx.moveTo(ox + m.x - r, TOP + m.y - r); ctx.lineTo(ox + m.x + r, TOP + m.y + r);
      ctx.moveTo(ox + m.x + r, TOP + m.y - r); ctx.lineTo(ox + m.x - r, TOP + m.y + r);
      ctx.stroke();
    });
  }
  particles = particles.filter(function (p) { return now - p.t < 800; });
  particles.forEach(function (p) {
    var age = (now - p.t) / 800;
    ctx.fillStyle = 'rgba(255,215,106,' + (1 - age) + ')';
    ctx.beginPath(); ctx.arc(p.x + p.vx * age * 60, p.y + p.vy * age * 60 + age * age * 40, 4 * (1 - age) + 1, 0, 7); ctx.fill();
  });
  if (!done) {
    var cox = cursor.side === 0 ? 0 : PANEL_W + GAP;
    ctx.strokeStyle = 'rgba(20,27,44,.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cox + cursor.x, TOP + cursor.y, 15, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cox + cursor.x - 21, TOP + cursor.y); ctx.lineTo(cox + cursor.x - 8, TOP + cursor.y);
    ctx.moveTo(cox + cursor.x + 8, TOP + cursor.y); ctx.lineTo(cox + cursor.x + 21, TOP + cursor.y);
    ctx.stroke();
  }
  if (done) {
    ctx.fillStyle = 'rgba(20,27,44,.72)'; ctx.fillRect(0, TOP, cv.width, PANEL_H);
    ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 52px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('SCENE COMPLETE!', cv.width / 2, TOP + 190);
    ctx.fillStyle = '#f7f2e4'; ctx.font = '26px Georgia';
    var stars = seconds < 90 ? '***' : seconds < 180 ? '**' : '*';
    ctx.fillText(stars + '  ' + scene.name + ' cleared in ' + fmt(seconds) + '  -  score ' + score, cv.width / 2, TOP + 245);
    ctx.font = 'italic 21px Georgia'; ctx.fillStyle = '#a8b4cc';
    ctx.fillText(level < 3 ? 'Press the next scene below, or keys 1-4.' : 'All four scenes cleared. Total score ' + totalScore + '.', cv.width / 2, TOP + 292);
    ctx.textAlign = 'left';
  }
  requestAnimationFrame(render);
}
function hud() {
  var scene = scenes[level], remain = scene.diffs.length - found.length;
  document.getElementById('sub').textContent = scene.name + ' - ' + scene.sub;
  document.getElementById('counter').textContent = 'FOUND ' + found.length + '/' + scene.diffs.length + ' - ' + remain + ' REMAIN';
  document.getElementById('score').textContent = 'SCORE ' + score;
  document.getElementById('hints').textContent = 'HINTS ' + hints;
  var pips = '';
  for (var i = 0; i < scene.diffs.length; i++) pips += found.indexOf(i) >= 0 ? '\\u25CF ' : '\\u25CB ';
  document.getElementById('pips').textContent = pips;
  document.querySelector('header').style.borderBottomColor = scene.accent;
  var bar = document.getElementById('bar'); bar.innerHTML = '';
  scenes.forEach(function (s, i) {
    var b = document.createElement('button');
    b.textContent = (i + 1) + '. ' + s.name;
    if (i === level) b.className = 'on';
    b.onclick = function () { start(i); };
    bar.appendChild(b);
  });
  var hb = document.createElement('button'); hb.textContent = 'Hint (H)'; hb.onclick = useHint; bar.appendChild(hb);
  var rb = document.createElement('button'); rb.textContent = 'Restart (R)'; rb.onclick = function () { start(level); }; bar.appendChild(rb);
  var mb = document.createElement('button'); mb.textContent = muted ? 'Unmute (M)' : 'Mute (M)'; mb.onclick = function () { muted = !muted; hud(); }; bar.appendChild(mb);
}
function say(t) { document.getElementById('msg').textContent = t; }
function start(i) {
  level = i; found = []; score = 0; hints = 3; seconds = 0; streak = 0; done = false;
  marks = []; particles = []; hintAt = -1; started = Date.now();
  say('Eight differences hide in ' + scenes[i].name + '. Find them all!');
  hud();
}
function useHint() {
  if (done || hints <= 0) { if (hints <= 0) say('No hints left in this scene.'); return; }
  var left = scenes[level].diffs.map(function (d, i) { return i; }).filter(function (i) { return found.indexOf(i) < 0; });
  if (!left.length) return;
  hintAt = left[Math.floor(Math.random() * left.length)];
  hintUntil = performance.now() + 2600; hints--; score = Math.max(0, score - 40);
  say('A golden ring pulses near ' + scenes[level].diffs[hintAt].label + '.');
  beep(880, 0.18, 'sine', 0.08); hud();
}
function pick(side, x, y) {
  if (done) return;
  var scene = scenes[level];
  for (var i = 0; i < scene.diffs.length; i++) {
    var d = scene.diffs[i];
    if (found.indexOf(i) >= 0) continue;
    if (Math.hypot(x - d.x, y - d.y) <= d.r) {
      found.push(i); streak++;
      var gain = 100 + streak * 15;
      score += gain;
      say('Found ' + d.label + '! +' + gain + (streak > 1 ? '  (streak x' + streak + ')' : ''));
      beep(660 + streak * 60, 0.16, 'triangle', 0.14);
      setTimeout(function () { beep(990 + streak * 60, 0.2, 'triangle', 0.12); }, 90);
      for (var side2 = 0; side2 < 2; side2++) {
        var ox = side2 === 0 ? 0 : PANEL_W + GAP;
        for (var p = 0; p < 14; p++) {
          var an = Math.random() * 6.28, sp = 0.6 + Math.random() * 1.6;
          particles.push({ x: ox + d.x, y: TOP + d.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 0.7, t: performance.now() });
        }
      }
      if (found.length === scene.diffs.length) {
        done = true;
        var bonus = Math.max(0, 300 - seconds * 2);
        score += bonus; totalScore += score;
        say('All eight found! Time bonus +' + bonus + '.');
        [523, 659, 784, 1046].forEach(function (f, k) { setTimeout(function () { beep(f, 0.3, 'triangle', 0.14); }, k * 130); });
      }
      hud(); return;
    }
  }
  streak = 0; seconds += 5; score = Math.max(0, score - 25);
  marks.push({ side: side, x: x, y: y, t: performance.now() });
  say('Not there - five seconds added. Look again, slowly.');
  beep(180, 0.22, 'sawtooth', 0.06); hud();
}
cv.addEventListener('click', function (ev) {
  var rect = cv.getBoundingClientRect();
  var x = (ev.clientX - rect.left) * cv.width / rect.width;
  var y = (ev.clientY - rect.top) * cv.height / rect.height - TOP;
  if (y < 0 || y > PANEL_H) return;
  if (x <= PANEL_W) { cursor = { x: x, y: y, side: 0 }; pick(0, x, y); }
  else if (x >= PANEL_W + GAP) { cursor = { x: x - PANEL_W - GAP, y: y, side: 1 }; pick(1, x - PANEL_W - GAP, y); }
});
document.addEventListener('keydown', function (ev) {
  var step = ev.shiftKey ? 28 : 10;
  if (ev.key === 'ArrowLeft') cursor.x = Math.max(0, cursor.x - step);
  else if (ev.key === 'ArrowRight') cursor.x = Math.min(PANEL_W, cursor.x + step);
  else if (ev.key === 'ArrowUp') cursor.y = Math.max(0, cursor.y - step);
  else if (ev.key === 'ArrowDown') cursor.y = Math.min(PANEL_H, cursor.y + step);
  else if (ev.key === 'Tab') { cursor.side = 1 - cursor.side; ev.preventDefault(); }
  else if (ev.key === 'Enter' || ev.key === ' ') { pick(cursor.side, cursor.x, cursor.y); ev.preventDefault(); }
  else if (ev.key === 'h' || ev.key === 'H') useHint();
  else if (ev.key === 'r' || ev.key === 'R') start(level);
  else if (ev.key === 'm' || ev.key === 'M') { muted = !muted; hud(); }
  else if (ev.key >= '1' && ev.key <= '4') start(Number(ev.key) - 1);
});
setInterval(function () {
  if (!done) seconds = Math.floor((Date.now() - started) / 1000) + (seconds - Math.floor((Date.now() - started) / 1000) > 0 ? seconds - Math.floor((Date.now() - started) / 1000) : 0);
  document.getElementById('time').textContent = 'TIME ' + fmt(seconds);
}, 250);
start(0);
requestAnimationFrame(render);
</script></body></html>
`;
}

// ---------- build ----------
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const shotPlan: [number[], number, string, number][] = [
  [[0, 1, 4], 385, '1:12', 2], // cover shot: harbor, three found, five still hiding
  [[0, 2, 3, 6], 540, '1:47', 2],
  [[0, 1, 5], 370, '0:58', 3],
  [[0, 1, 3, 4, 6], 695, '2:03', 1],
];
const shotNames = ['01-harbor-dawn.png', '02-market-morning.png', '03-garden-party.png', '04-night-station.png'];

mkdirSync(join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
writeFileSync(join(out, 'game', 'index.html'), gameHtml());
scenes.forEach((scene, i) => {
  const [foundIdx, score, time, hints] = shotPlan[i];
  writeFileSync(join(out, 'screenshots', shotNames[i]), renderShot(scene, foundIdx, score, time, hints));
});
if (process.env.GEN_LOCAL === '1') {
  mkdirSync(join(here, 'game'), { recursive: true });
  mkdirSync(join(here, 'screenshots'), { recursive: true });
  cpSync(join(out, 'game'), join(here, 'game'), { recursive: true });
  cpSync(join(out, 'screenshots'), join(here, 'screenshots'), { recursive: true });
}
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written; scenes=' + scenes.length + ' diffs=' + scenes.map((s) => s.diffs.length).join(','));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused: ' + err.message);
  process.exitCode = 1;
}
void existsSync;
