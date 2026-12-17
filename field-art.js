'use strict';

const TAU=Math.PI*2;
const limit=(value,low,high)=>Math.max(low,Math.min(high,value));
const mix=(a,b,t)=>a+(b-a)*t;
function randomFrom(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

function fabricTexture(){
  const tile=document.createElement('canvas');tile.width=tile.height=768;
  const c=tile.getContext('2d'),rand=randomFrom(952);
  const cloth=c.createLinearGradient(0,0,0,768);
  cloth.addColorStop(0,'#0e4748');cloth.addColorStop(.36,'#28756e');cloth.addColorStop(.84,'#498a79');cloth.addColorStop(1,'#265c58');
  c.fillStyle=cloth;c.fillRect(0,0,768,768);
  for(let i=0;i<31000;i++){
    c.fillStyle=rand()<.49?'#aac4a329':'#0d3d413d';
    c.fillRect(rand()*768,rand()*768,.6+rand()*3,.55+rand()*1.35);
  }
  for(let i=0;i<24;i++){
    const x=i*32;
    const fade=c.createLinearGradient(x,0,x+12,0);
    fade.addColorStop(0,'#15371920');fade.addColorStop(.67,'#ffffff06');fade.addColorStop(1,'#ffffff00');
    c.fillStyle=fade;c.fillRect(x,0,12,768);
  }
  for(const y of [108,625]){
    c.fillStyle='#1f554e';c.fillRect(0,y,768,18);
    c.setLineDash([6,6]);c.strokeStyle='#d9cf99ad';c.lineWidth=2;
    c.beginPath();c.moveTo(0,y+5);c.lineTo(768,y+5);c.moveTo(0,y+14);c.lineTo(768,y+14);c.stroke();
  }
  c.setLineDash([]);
  c.save();c.translate(389,467);c.rotate(-.045);
  c.fillStyle='#1239347a';c.beginPath();c.roundRect(-67,-40,136,82,7);c.fill();
  c.fillStyle='#ebd7a3';c.beginPath();c.roundRect(-64,-44,131,79,7);c.fill();
  c.strokeStyle='#84754fb9';c.lineWidth=1.7;c.setLineDash([4,3]);c.beginPath();c.roundRect(-58,-38,119,67,5);c.stroke();
  c.fillStyle='#395e53';c.textAlign='center';c.font='bold 21px Georgia';c.fillText('✶',0,-10);
  c.font='bold 12px Arial';c.fillText('PLAY CLUB',0,10);c.restore();
  const texture=new THREE.CanvasTexture(tile);texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

function createBagView(){
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
  renderer.setSize(272,272,false);renderer.setClearColor(0,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
  const scene=new THREE.Scene(), item=new THREE.Group();
  const camera=new THREE.OrthographicCamera(-1.36,1.36,1.36,-1.36,.1,20);
  camera.position.set(0,1.0,5);camera.lookAt(0,0,0);
  const fill=new THREE.HemisphereLight('#fff3dd','#63584a',2.05);scene.add(fill);
  const key=new THREE.DirectionalLight('#fff2cb',2.9);key.position.set(-3,4,5);scene.add(key);
  const bounce=new THREE.DirectionalLight('#bbdcdf',1.18);bounce.position.set(4,2,-4);scene.add(bounce);
  scene.add(item);

  const sections=72, rows=47, pos=[],uv=[],indices=[];
  const profile=new THREE.SplineCurve([
    [.015,-.648],[.43,-.618],[.76,-.49],[.82,-.30],[.79,-.065],[.695,.16],
    [.53,.31],[.321,.44],[.205,.53],[.194,.65],[.235,.72],[.15,.78],[.02,.782]
  ].map(p=>new THREE.Vector2(...p)));
  for(let row=0;row<=rows;row++){
    const v=row/rows, sample=profile.getPoint(v);
    for(let col=0;col<=sections;col++){
      const u=col/sections,a=(u-.5)*TAU;
      const gathers=Math.pow(v,4)*.135;
      const r=sample.x*(1+.048*Math.sin(5*a+v*5.2)+.038*Math.cos(3*a-v*4)+gathers*Math.sin(a*12+v*6.5));
      const y=sample.y+.08*Math.sin(3*a+v*1.7)*Math.sin(v*Math.PI)+gathers*.3*Math.sin(a*9);
      pos.push(Math.sin(a)*r*1.07,y,Math.cos(a)*r*.75);uv.push(u,v);
      if(row<rows&&col<sections){
        const idx=row*(sections+1)+col;
        indices.push(idx,idx+1,idx+sections+1,idx+1,idx+sections+2,idx+sections+1);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  item.add(new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:fabricTexture(),roughness:.83,side:THREE.DoubleSide})));
  const cordMaterial=new THREE.MeshStandardMaterial({color:'#ca7851',roughness:.79});
  const tie=new THREE.Mesh(new THREE.TorusGeometry(.209,.025,10,44),cordMaterial);
  tie.rotation.x=Math.PI/2;tie.position.y=.612;tie.scale.y=.76;item.add(tie);
  const knot=new THREE.Mesh(new THREE.SphereGeometry(.074,16,12),cordMaterial);
  knot.position.set(.065,.65,.16);knot.scale.set(1.36,.85,1);item.add(knot);

  const tether=new THREE.Vector3();
  return (c,x,y,width,angle,spin,squeeze)=>{
    item.rotation.set(.17+Math.sin(spin)*.27,.21+spin,angle);
    item.scale.set(1+squeeze*.12,1-squeeze*.18,1+squeeze*.08);
    renderer.render(scene,camera);
    const side=width/2;
    c.drawImage(renderer.domElement,x-side,y-side,width,width);
    item.localToWorld(tether.copy(knot.position));tether.project(camera);
    return {x:x+tether.x*side,y:y-tether.y*side};
  };
}

function drawShoe(c,asset,x,y,side,air,lateral){
  const sourceWidth=asset.naturalWidth, sourceHeight=asset.naturalHeight;
  const seam=Math.round(sourceHeight*.71);
  const width=66, height=width*sourceHeight/sourceWidth, split=height*seam/sourceHeight;
  c.save();c.translate(x+lateral,y-air*129);
  c.rotate(side*.16-lateral*.006);
  c.scale(side*(1+air*.08),1+air*.08);
  c.drawImage(asset,0,0,sourceWidth,seam,-width/2,-74,width,split);
  c.drawImage(asset,0,seam,sourceWidth,sourceHeight-seam,-width/2,split-74,width,height-split+air*148);
  c.restore();
}

function drawApron(c,asset,sway){
  const width=269,height=width*asset.naturalHeight/asset.naturalWidth;
  c.save();c.translate(238+sway*5,752+Math.abs(sway)*9);c.rotate(sway*.035);
  c.drawImage(asset,-width/2,0,width,height);
  c.restore();
}

function drawShadow(c,x,y,width,height,strength){
  c.save();c.translate(x,y);c.scale(width,height);
  const dark=c.createRadialGradient(0,0,0,0,0,1);
  dark.addColorStop(0,'rgba(53,36,27,'+strength+')');
  dark.addColorStop(.6,'rgba(53,36,27,'+(strength*.42)+')');
  dark.addColorStop(1,'rgba(53,36,27,0)');
  c.fillStyle=dark;c.fillRect(-1,-1,2,2);c.restore();
}

function drawCord(c,grip,tip,phase){
  const dx=tip.x-grip.x, dy=tip.y-grip.y, length=Math.hypot(dx,dy);
  const bend=limit((211-length)*.18,6,30)*(dy<0?1:.57);
  const cx=grip.x+dx*.49+Math.sin(phase)*bend,cy=grip.y+dy*.46+bend*.86;
  c.lineCap='round';c.beginPath();c.moveTo(grip.x,grip.y);c.quadraticCurveTo(cx,cy,tip.x,tip.y);
  c.strokeStyle='#552c22b3';c.lineWidth=6.1;c.stroke();
  c.strokeStyle='#cf855a';c.lineWidth=4.1;c.stroke();
  c.strokeStyle='#ffd1a195';c.lineWidth=1.2;c.stroke();
}

function drawHand(c,asset,grip,tug){
  const w=asset.naturalWidth,h=asset.naturalHeight;
  const ix=w*.138,iy=h*.204,ex=w*.909,ey=h*.975;
  const ax=506,ay=865;
  const sx=ax-grip.x,sy=ay-grip.y;
  const angle=Math.atan2(sy,sx)-Math.atan2(ey-iy,ex-ix);
  const scale=Math.hypot(sx,sy)/Math.hypot(ex-ix,ey-iy);
  c.save();c.translate(grip.x,grip.y);c.rotate(angle+tug*.025);
  c.scale(scale,scale);c.drawImage(asset,-ix,-iy);c.restore();
}
