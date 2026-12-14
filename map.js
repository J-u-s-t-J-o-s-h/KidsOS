const {sin,cos,hypot,exp,atan2,min,max}=Math
export const clamp=x=>min(1,max(0,x))
export function smooth(a,b,x){let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
export const radius=a=>33+1.3*sin(5*a)+1.4*cos(3*a)+.68*sin(11*a)-3*exp(-((a-1.36)**2)/.055)
export const level=z=>2.55*(1-smooth(0,29,z))
export const river=z=>-5+2.1*sin(z*.23)*smooth(0,6,z)+.05*z
// Keep the race infield, runway and through road clear of procedural scenery.
export const oval=(x,z)=>hypot((x+44)/17.5,(z+2)/13.5)
export const road=x=>8+4.15*smooth(0,6,x)*smooth(22,12,x)
export function roadY(x){
 if(x< -26||x>29)return 2.66
 if(Math.abs(x-river(8))<3.8)return 3.02
 const gap=Math.abs(hypot(x/24,(road(x)+2)/16)-1)*18
 return 3.04+.39*smooth(2.2,.6,gap)-.38*max(smooth(-22,-26,x),smooth(24,29,x))
}
export const reserved=(x,z)=>hypot(x-31,z-3)<3.6||oval(x,z)<1.14||Math.abs(z-road(x))<3.25||(x>45&&x<62&&z>-13&&z<5)
export function height(x,z){
let r=hypot(x,z),d=radius(atan2(z,x))-r,L=hypot(x+5,z+6)
let noise=.25*sin(x*.54+cos(z))+.16*cos(z*.71)+.07*sin(1.3*x+z)
let h=2.76+noise*(1-.86*smooth(3,6,x)*smooth(-5,0,z))
const peak=(a,b,c,e)=>exp(-(((x-a)/c)**2+((z-b)/e)**2))
h+=(15*peak(-6,-19,8,6.7)+10*peak(16,-14,7,6)+6*peak(-17,-16,5,6)+5*peak(6,-21,5,6))*(1+noise*.29)
h+=(10-h)*smooth(3,1,Math.abs(x+5))*smooth(-15,-14,z)*smooth(-13.4,-14,z)
h+=(min(h,1+noise)-h)*smooth(7.55,6.2,L)
h+=.45*smooth(10,7.5,L)*smooth(6.7,7.4,L)
if(z>=-1){let u=Math.abs(x-river(z));h+=(min(h,level(z)-1.1+noise*.3)-h)*smooth(2.2,1.22,u);h=min(h,level(z)+.42+.25*max(0,u-2)**1.6)}
let shore=.23*d+.17*noise
h+=(shore-h)*smooth(7,1,d)
if(z>20)h=min(h,level(z)-.86+.36*Math.abs(x-river(z))**2);const base=max(-5+noise,h+min(0,d)*.48)
const wing=hypot((Math.abs(x)-43)/24.5,(z+2)/19)
let ground=max(base,min(2.62,(1-wing)*10))
ground+=(2.62-ground)*smooth(1.13,1.035,oval(x,z))
ground=max(ground,min(2.62,6.2-Math.abs(z-8),Math.abs(x)-50,(69-Math.abs(x))*1.1))
if(x>=-34&&x<=35&&Math.abs(x-river(8))>3.65){
 const blend=smooth(3.2,2.02,Math.abs(z-road(x)))
 ground+=(roadY(x)-.09-ground)*blend
}
return ground
}
export function clear(x,z){
return reserved(x,z)||hypot(x+17,z+5)<4||z>7&&z<26&&Math.abs(x-10-.5*sin((z-10)*.48))<1||height(x,z)<2.3||hypot(x+5,z+6)<7.8||z>0&&Math.abs(x-river(z))<2.6||Math.abs(hypot(x/24,(z+2)/16)-1)<.091||hypot(x-10,z-5)<8.3||hypot(x-16,z)<3||hypot(x+19,z-20)<3.5||hypot(x-10,z-29)<3||hypot(x+13,z-9)<2.8||hypot(x+17,z+5)<2.5
}

