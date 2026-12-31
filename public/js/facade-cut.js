import * as T from 'three/webgpu';

// Clip indexed city triangles while interpolating every facade shader attribute.
function clip(poly, distance) {
  const out = [];
  for (let i=0;i<poly.length;i++) {
    const a=poly[i], b=poly[(i+1)%poly.length], da=distance(a), db=distance(b);
    if (da>=0) out.push(a);
    if ((da<0)!==(db<0)) out.push(a.map((x,k)=>x+(b[k]-x)*da/(da-db)));
  }
  return out;
}

export function cutFacade(col, center, normal=null) {
  const rec=col?.buildingRecord ?? col, slice=rec?._footprintSlice;
  if (!slice || rec.lifted) return;
  const {mesh,vStart,vEnd}=slice, geo=mesh.geometry, idx=geo.index;
  const attrs=Object.entries(geo.attributes).sort(([a],[b])=>Number(b==='position')-Number(a==='position'));
  const vertex=i=>attrs.flatMap(([,a])=>Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize)));
  const parts=[[],[]], hidden=[];
  const emit=(poly,out)=>{
    for(let i=2;i<poly.length;i++) out.push(poly[0],poly[i-1],poly[i]);
  };
  const planes=normal && [
    v=>3.15-((v[0]-center.x)*normal.z-(v[2]-center.z)*normal.x),
    v=>3.15+((v[0]-center.x)*normal.z-(v[2]-center.z)*normal.x),
    v=>v[1]-center.y, v=>center.y+3.25-v[1],
    v=>.6+(v[0]-center.x)*normal.x+(v[2]-center.z)*normal.z,
    v=>.6-(v[0]-center.x)*normal.x-(v[2]-center.z)*normal.z
  ];
  for(let i=0;i<idx.count;i+=3){
    const a=idx.array[i],b=idx.array[i+1],c=idx.array[i+2];
    if(a<vStart||a>=vEnd||a===b) continue;
    const tri=[vertex(a),vertex(b),vertex(c)];
    if(normal){
      let inside=tri;
      const scraps=[];
      for(const plane of planes){
        emit(clip(inside,v=>-plane(v)),scraps);
        inside=clip(inside,plane);
        if(inside.length<3) break;
      }
      if(inside.length<3) continue;
      parts[0].push(...scraps);
    } else {
      emit(clip(tri,v=>center.x-v[0]),parts[0]);
      emit(clip(tri,v=>v[0]-center.x),parts[1]);
    }
    hidden.push([i,b,c]);
  }
  if(!hidden.length) return;
  const pieces=parts.map(rows=>{
    const g=new T.BufferGeometry();
    let offset=0;
    for(const [name,a] of attrs){
      g.setAttribute(name,new T.Float32BufferAttribute(rows.flatMap(v=>v.slice(offset,offset+a.itemSize)),a.itemSize));
      offset+=a.itemSize;
    }
    g.translate(-center.x,-center.y,-center.z);
    const part=new T.Mesh(g,mesh.material);
    part.castShadow=part.receiveShadow=true;
    return part;
  });
  for(const [i] of hidden) idx.array[i+1]=idx.array[i+2]=idx.array[i];
  idx.needsUpdate=true;
  if(!normal) rec.lifted=true;
  return {pieces,restore(){
    for(const [i,b,c] of hidden){idx.array[i+1]=b;idx.array[i+2]=c;}
    idx.needsUpdate=true;
    if(!normal) rec.lifted=false;
    for(const part of pieces){part.removeFromParent();part.geometry.dispose();}
  }};
}
