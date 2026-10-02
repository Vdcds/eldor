import type { Region } from '@/types/library';
export function containedRect(width: number, height: number, imageWidth: number, imageHeight: number) {
  const ratio = Math.min(width / Math.max(1,imageWidth), height / Math.max(1,imageHeight));
  const w=imageWidth*ratio,h=imageHeight*ratio;
  return { x:(width-w)/2,y:(height-h)/2,width:w,height:h };
}
export function regionAt(x: number,y: number,rect: ReturnType<typeof containedRect>): Omit<Region,'id'> | null {
  const nx=(x-rect.x)/rect.width,ny=(y-rect.y)/rect.height;
  if(nx<0||ny<0||nx>1||ny>1)return null;
  return {x:Math.max(0,Math.min(.68,nx-.16)),y:Math.max(0,Math.min(.8,ny-.1)),width:.32,height:.2};
}
export function focusTransform(region: Region,rect: ReturnType<typeof containedRect>,width:number,height:number) {
  const scale=2;
  const x=rect.x+(region.x+region.width/2)*rect.width;
  const y=rect.y+(region.y+region.height/2)*rect.height;
  return {scale,x:Math.max(-width/2,Math.min(width/2,(width/2-x)*scale)),y:Math.max(-height/2,Math.min(height/2,(height/2-y)*scale))};
}
