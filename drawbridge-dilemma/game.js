(()=>{var dp=0,eu=1,fp=2;var ka=1,Dl=2,Nr=3,qn=0,rn=1,pn=2,Os=0,rs=1,za=2,tu=3,nu=4,pp=5;var Bs=100,mp=101,gp=102,xp=103,_p=104,yp=200,vp=201,bp=202,Mp=203,iu=204,su=205,Sp=206,wp=207,Tp=208,Ep=209,Ap=210,Rp=211,Cp=212,Ip=213,Pp=214,il=0,sl=1,rl=2,fr=3,al=4,ol=5,ll=6,cl=7,ru=0,Lp=1,Np=2,xi=0,au=1,ou=2,lu=3,cu=4,hu=5,uu=6,Ha=7,Bh="attached",Dp="detached",du=300,qi=301,as=302,Ga=303,Va=304,di=1e3,Gn=1001,pr=1002,It=1003,Dr=1004;var Wa=1005;var Zt=1006,Ul=1007;var _i=1008;var Pn=1009,fu=1010,pu=1011,Ur=1012,Fl=1013,ii=1014,mn=1015,kn=1016,Ol=1017,Bl=1018,ks=1020,mu=35902,gu=35899,xu=1021,_u=1022,Xn=1023,fi=1026,yi=1027,kl=1028,zl=1029,os=1030,Hl=1031;var Gl=1033,qa=33776,Xa=33777,Ya=33778,Ka=33779,Vl=35840,Wl=35841,ql=35842,Xl=35843,Yl=36196,Kl=37492,$l=37496,Zl=37488,Jl=37489,$a=37490,jl=37491,Ql=37808,ec=37809,tc=37810,nc=37811,ic=37812,sc=37813,rc=37814,ac=37815,oc=37816,lc=37817,cc=37818,hc=37819,uc=37820,dc=37821,fc=36492,pc=36494,mc=36495,gc=36283,xc=36284,Za=36285,_c=36286;var Ss=2300,ws=2301,tl=2302,kh=2303,zh=2400,Hh=2401,Gh=2402,Up=2500;var yu=0,Ja=1,Fr=2,Fp=3200;var yc=0,Op=1,Xi="",Bt="srgb",bn="srgb-linear",ca="linear",St="srgb";var nl=7680;var Bp=519,kp=512,zp=513,Hp=514,vu=515,Gp=516,Vp=517,bu=518,Mu=519,Su=35044;var wu="300 es",Vn=2e3,mr=2001;function P0(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}var L0={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(L0.Float16Array=Float16Array);function N0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function gr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Wp(){let i=gr("canvas");return i.style.display="block",i}var xf={},xr=null;function ha(...i){let e="THREE."+i.shift();xr?xr("log",e,...i):console.log(e,...i)}function qp(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ke(...i){i=qp(i);let e="THREE."+i.shift();if(xr)xr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ke(...i){i=qp(i);let e="THREE."+i.shift();if(xr)xr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Wn(...i){let e=i.join(" ");e in xf||(xf[e]=!0,ke(...i))}function Xp(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Yp={[il]:il,[rl]:ll,[al]:al,[fr]:ol,[sl]:sl,[ll]:rl,[cl]:cl,[ol]:fr},pi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},hn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],_f=1234567,ra=Math.PI/180,Ts=180/Math.PI;function si(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(hn[i&255]+hn[i>>8&255]+hn[i>>16&255]+hn[i>>24&255]+"-"+hn[e&255]+hn[e>>8&255]+"-"+hn[e>>16&15|64]+hn[e>>24&255]+"-"+hn[t&63|128]+hn[t>>8&255]+"-"+hn[t>>16&255]+hn[t>>24&255]+hn[n&255]+hn[n>>8&255]+hn[n>>16&255]+hn[n>>24&255]).toLowerCase()}function rt(i,e,t){return Math.max(e,Math.min(t,i))}function Tu(i,e){return(i%e+e)%e}function D0(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function U0(i,e,t){return i!==e?(t-i)/(e-i):0}function aa(i,e,t){return(1-t)*i+t*e}function F0(i,e,t,n){return aa(i,e,1-Math.exp(-t*n))}function O0(i,e=1){return e-Math.abs(Tu(i,e*2)-e)}function B0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function k0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function z0(i,e){return i+Math.floor(Math.random()*(e-i+1))}function H0(i,e){return i+Math.random()*(e-i)}function G0(i){return i*(.5-Math.random())}function V0(i){i!==void 0&&(_f=i);let e=_f+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function W0(i){return i*ra}function q0(i){return i*Ts}function X0(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Y0(i){return Math.pow(2,Math.ceil(Math.log2(i)))}function ja(i){return Math.pow(2,Math.floor(Math.log2(i)))}function K0(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),u=r((e-n)/2),d=a((e-n)/2),f=r((n-e)/2),p=a((n-e)/2);switch(s){case"XYX":i.set(o*h,l*u,l*d,o*c);break;case"YZY":i.set(l*d,o*h,l*u,o*c);break;case"ZXZ":i.set(l*u,l*d,o*h,o*c);break;case"XZX":i.set(o*h,l*p,l*f,o*c);break;case"YXY":i.set(l*f,o*h,l*p,o*c);break;case"ZYZ":i.set(l*p,l*f,o*h,o*c);break;default:ke("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function vc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Eu(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=vc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Au(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=vc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var bc={DEG2RAD:ra,RAD2DEG:Ts,generateUUID:si,clamp:rt,euclideanModulo:Tu,mapLinear:D0,inverseLerp:U0,lerp:aa,damp:F0,pingpong:O0,smoothstep:B0,smootherstep:k0,randInt:z0,randFloat:H0,randFloatSpread:G0,seededRandom:V0,degToRad:W0,radToDeg:q0,isPowerOfTwo:X0,ceilPowerOfTwo:Y0,floorPowerOfTwo:ja,setQuaternionFromProperEuler:K0,normalize:Au,denormalize:Eu},Nu=class Nu{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=rt(this.x,e.x,t.x),this.y=rt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=rt(this.x,e,t),this.y=rt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(rt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(rt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Nu.prototype.isVector2=!0;var me=Nu,Mn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],p=r[a+2],y=r[a+3];if(u!==y||l!==d||c!==f||h!==p){let x=l*d+c*f+h*p+u*y;x<0&&(d=-d,f=-f,p=-p,y=-y,x=-x);let g=1-o;if(x<.9995){let b=Math.acos(x),E=Math.sin(b);g=Math.sin(g*b)/E,o=Math.sin(o*b)/E,l=l*g+d*o,c=c*g+f*o,h=h*g+p*o,u=u*g+y*o}else{l=l*g+d*o,c=c*g+f*o,h=h*g+p*o,u=u*g+y*o;let b=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=b,c*=b,h*=b,u*=b}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],p=r[a+3];return e[t]=o*p+h*u+l*f-c*d,e[t+1]=l*p+h*d+c*u-o*f,e[t+2]=c*p+h*f+o*d-l*u,e[t+3]=h*p-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),f=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:ke("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(rt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Du=class Du{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(yf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(yf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=rt(this.x,e.x,t.x),this.y=rt(this.y,e.y,t.y),this.z=rt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=rt(this.x,e,t),this.y=rt(this.y,e,t),this.z=rt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(rt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ch.copy(this).projectOnVector(e),this.sub(ch)}reflect(e){return this.sub(ch.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(rt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Du.prototype.isVector3=!0;var P=Du,ch=new P,yf=new Mn,Uu=class Uu{constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],y=s[0],x=s[3],g=s[6],b=s[1],E=s[4],w=s[7],A=s[2],T=s[5],_=s[8];return r[0]=a*y+o*b+l*A,r[3]=a*x+o*E+l*T,r[6]=a*g+o*w+l*_,r[1]=c*y+h*b+u*A,r[4]=c*x+h*E+u*T,r[7]=c*g+h*w+u*_,r[2]=d*y+f*b+p*A,r[5]=d*x+f*E+p*T,r[8]=d*g+f*w+p*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,p=t*u+n*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/p;return e[0]=u*y,e[1]=(s*c-h*n)*y,e[2]=(o*n-s*a)*y,e[3]=d*y,e[4]=(h*t-s*l)*y,e[5]=(s*r-o*t)*y,e[6]=f*y,e[7]=(n*l-c*t)*y,e[8]=(a*t-n*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Wn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(hh.makeScale(e,t)),this}rotate(e){return Wn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(hh.makeRotation(-e)),this}translate(e,t){return Wn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(hh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Uu.prototype.isMatrix3=!0;var Qe=Uu,hh=new Qe,vf=new Qe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),bf=new Qe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function $0(){let i={enabled:!0,workingColorSpace:bn,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===St&&(s.r=Ui(s.r),s.g=Ui(s.g),s.b=Ui(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===St&&(s.r=dr(s.r),s.g=dr(s.g),s.b=dr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Xi?ca:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[bn]:{primaries:e,whitePoint:n,transfer:ca,toXYZ:vf,fromXYZ:bf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Bt},outputColorSpaceConfig:{drawingBufferColorSpace:Bt}},[Bt]:{primaries:e,whitePoint:n,transfer:St,toXYZ:vf,fromXYZ:bf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Bt}}}),i}var ot=$0();function Ui(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function dr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var js,hl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{js===void 0&&(js=gr("canvas")),js.width=e.width,js.height=e.height;let s=js.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=js}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=gr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ui(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ui(t[n]/255)*255):t[n]=Ui(t[n]);return{data:t,width:e.width,height:e.height}}else return ke("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Z0=0,_r=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Z0++}),this.uuid=si(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(uh(s[a].image)):r.push(uh(s[a]))}else r=uh(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function uh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?hl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ke("Texture: Unable to serialize Texture."),{})}var J0=0,dh=new P,Jt=class i extends pi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Gn,s=Gn,r=Zt,a=_i,o=Xn,l=Pn,c=i.DEFAULT_ANISOTROPY,h=Xi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:J0++}),this.uuid=si(),this.name="",this.source=new _r(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new me(0,0),this.repeat=new me(1,1),this.center=new me(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Qe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(dh).x}get height(){return this.source.getSize(dh).y}get depth(){return this.source.getSize(dh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){ke(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ke(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==du)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case di:e.x=e.x-Math.floor(e.x);break;case Gn:e.x=e.x<0?0:1;break;case pr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case di:e.y=e.y-Math.floor(e.y);break;case Gn:e.y=e.y<0?0:1;break;case pr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Jt.DEFAULT_IMAGE=null;Jt.DEFAULT_MAPPING=du;Jt.DEFAULT_ANISOTROPY=1;var Fu=class Fu{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=rt(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],y=l[2],x=l[6],g=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(p-x)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(p+x)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let E=(c+1)/2,w=(f+1)/2,A=(g+1)/2,T=(h+d)/4,_=(u+y)/4,v=(p+x)/4;return E>w&&E>A?E<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(E),s=T/n,r=_/n):w>A?w<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),n=T/s,r=v/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=_/r,s=v/r),this.set(n,s,r,t),this}let b=Math.sqrt((x-p)*(x-p)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(b)<.001&&(b=1),this.x=(x-p)/b,this.y=(u-y)/b,this.z=(d-h)/b,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=rt(this.x,e.x,t.x),this.y=rt(this.y,e.y,t.y),this.z=rt(this.z,e.z,t.z),this.w=rt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=rt(this.x,e,t),this.y=rt(this.y,e,t),this.z=rt(this.z,e,t),this.w=rt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(rt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Fu.prototype.isVector4=!0;var gt=Fu,ul=class extends pi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Zt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new gt(0,0,e,t),this.scissorTest=!1,this.viewport=new gt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Jt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Zt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new _r(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Sn=class extends ul{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ua=class extends Jt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=It,this.minFilter=It,this.wrapR=Gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var dl=class extends Jt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=It,this.minFilter=It,this.wrapR=Gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Nl=class Nl{constructor(e,t,n,s,r,a,o,l,c,h,u,d,f,p,y,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,u,d,f,p,y,x)}set(e,t,n,s,r,a,o,l,c,h,u,d,f,p,y,x){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=y,g[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Nl().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Qs.setFromMatrixColumn(e,0).length(),r=1/Qs.setFromMatrixColumn(e,1).length(),a=1/Qs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,f=a*u,p=o*h,y=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+p*c,t[5]=d-y*c,t[9]=-o*l,t[2]=y-d*c,t[6]=p+f*c,t[10]=a*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,p=c*h,y=c*u;t[0]=d+y*o,t[4]=p*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-p,t[6]=y+d*o,t[10]=a*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,p=c*h,y=c*u;t[0]=d-y*o,t[4]=-a*u,t[8]=p+f*o,t[1]=f+p*o,t[5]=a*h,t[9]=y-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let d=a*h,f=a*u,p=o*h,y=o*u;t[0]=l*h,t[4]=p*c-f,t[8]=d*c+y,t[1]=l*u,t[5]=y*c+d,t[9]=f*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let d=a*l,f=a*c,p=o*l,y=o*c;t[0]=l*h,t[4]=y-d*u,t[8]=p*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+p,t[10]=d-y*u}else if(e.order==="XZY"){let d=a*l,f=a*c,p=o*l,y=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+y,t[5]=a*h,t[9]=f*u-p,t[2]=p*u-f,t[6]=o*h,t[10]=y*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(j0,e,Q0)}lookAt(e,t,n){let s=this.elements;return Un.subVectors(e,t),Un.lengthSq()===0&&(Un.z=1),Un.normalize(),Zi.crossVectors(n,Un),Zi.lengthSq()===0&&(Math.abs(n.z)===1?Un.x+=1e-4:Un.z+=1e-4,Un.normalize(),Zi.crossVectors(n,Un)),Zi.normalize(),So.crossVectors(Un,Zi),s[0]=Zi.x,s[4]=So.x,s[8]=Un.x,s[1]=Zi.y,s[5]=So.y,s[9]=Un.y,s[2]=Zi.z,s[6]=So.z,s[10]=Un.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],y=n[6],x=n[10],g=n[14],b=n[3],E=n[7],w=n[11],A=n[15],T=s[0],_=s[4],v=s[8],I=s[12],R=s[1],D=s[5],O=s[9],N=s[13],B=s[2],k=s[6],X=s[10],W=s[14],J=s[3],G=s[7],Z=s[11],he=s[15];return r[0]=a*T+o*R+l*B+c*J,r[4]=a*_+o*D+l*k+c*G,r[8]=a*v+o*O+l*X+c*Z,r[12]=a*I+o*N+l*W+c*he,r[1]=h*T+u*R+d*B+f*J,r[5]=h*_+u*D+d*k+f*G,r[9]=h*v+u*O+d*X+f*Z,r[13]=h*I+u*N+d*W+f*he,r[2]=p*T+y*R+x*B+g*J,r[6]=p*_+y*D+x*k+g*G,r[10]=p*v+y*O+x*X+g*Z,r[14]=p*I+y*N+x*W+g*he,r[3]=b*T+E*R+w*B+A*J,r[7]=b*_+E*D+w*k+A*G,r[11]=b*v+E*O+w*X+A*Z,r[15]=b*I+E*N+w*W+A*he,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],p=e[3],y=e[7],x=e[11],g=e[15],b=l*f-c*d,E=o*f-c*u,w=o*d-l*u,A=a*f-c*h,T=a*d-l*h,_=a*u-o*h;return t*(y*b-x*E+g*w)-n*(p*b-x*A+g*T)+s*(p*E-y*A+g*_)-r*(p*w-y*T+x*_)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],p=e[12],y=e[13],x=e[14],g=e[15],b=t*o-n*a,E=t*l-s*a,w=t*c-r*a,A=n*l-s*o,T=n*c-r*o,_=s*c-r*l,v=h*y-u*p,I=h*x-d*p,R=h*g-f*p,D=u*x-d*y,O=u*g-f*y,N=d*g-f*x,B=b*N-E*O+w*D+A*R-T*I+_*v;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/B;return e[0]=(o*N-l*O+c*D)*k,e[1]=(s*O-n*N-r*D)*k,e[2]=(y*_-x*T+g*A)*k,e[3]=(d*T-u*_-f*A)*k,e[4]=(l*R-a*N-c*I)*k,e[5]=(t*N-s*R+r*I)*k,e[6]=(x*w-p*_-g*E)*k,e[7]=(h*_-d*w+f*E)*k,e[8]=(a*O-o*R+c*v)*k,e[9]=(n*R-t*O-r*v)*k,e[10]=(p*T-y*w+g*b)*k,e[11]=(u*w-h*T-f*b)*k,e[12]=(o*I-a*D-l*v)*k,e[13]=(t*D-n*I+s*v)*k,e[14]=(y*E-p*A-x*b)*k,e[15]=(h*A-u*E+d*b)*k,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,p=r*u,y=a*h,x=a*u,g=o*u,b=l*c,E=l*h,w=l*u,A=n.x,T=n.y,_=n.z;return s[0]=(1-(y+g))*A,s[1]=(f+w)*A,s[2]=(p-E)*A,s[3]=0,s[4]=(f-w)*T,s[5]=(1-(d+g))*T,s[6]=(x+b)*T,s[7]=0,s[8]=(p+E)*_,s[9]=(x-b)*_,s[10]=(1-(d+y))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Qs.set(s[0],s[1],s[2]).length(),o=Qs.set(s[4],s[5],s[6]).length(),l=Qs.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Jn.copy(this);let c=1/a,h=1/o,u=1/l;return Jn.elements[0]*=c,Jn.elements[1]*=c,Jn.elements[2]*=c,Jn.elements[4]*=h,Jn.elements[5]*=h,Jn.elements[6]*=h,Jn.elements[8]*=u,Jn.elements[9]*=u,Jn.elements[10]*=u,t.setFromRotationMatrix(Jn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=Vn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s),p,y;if(l)p=r/(a-r),y=a*r/(a-r);else if(o===Vn)p=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===mr)p=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Vn,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-s),d=-(t+e)/(t-e),f=-(n+s)/(n-s),p,y;if(l)p=1/(a-r),y=a/(a-r);else if(o===Vn)p=-2/(a-r),y=-(a+r)/(a-r);else if(o===mr)p=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Nl.prototype.isMatrix4=!0;var $e=Nl,Qs=new P,Jn=new $e,j0=new P(0,0,0),Q0=new P(1,1,1),Zi=new P,So=new P,Un=new P,Mf=new $e,Sf=new Mn,Fi=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(rt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-rt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(rt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-rt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(rt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-rt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:ke("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Mf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Mf,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Sf.setFromEuler(this),this.setFromQuaternion(Sf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Fi.DEFAULT_ORDER="XYZ";var da=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},eg=0,wf=new P,er=new Mn,Ci=new $e,wo=new P,Kr=new P,tg=new P,ng=new Mn,Tf=new P(1,0,0),Ef=new P(0,1,0),Af=new P(0,0,1),Rf={type:"added"},ig={type:"removed"},tr={type:"childadded",child:null},fh={type:"childremoved",child:null},ph=!0,mh=!0,Wt=class i extends pi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:eg++}),this.uuid=si(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new P,t=new Fi,n=new Mn,s=new P(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new $e},normalMatrix:{value:new Qe}}),this.matrix=new $e,this.matrixWorld=new $e,this.matrixAutoUpdate=ph,this.matrixWorldAutoUpdate=mh,this.matrixWorldNeedsUpdate=!1,this.layers=new da,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return er.setFromAxisAngle(e,t),this.quaternion.multiply(er),this}rotateOnWorldAxis(e,t){return er.setFromAxisAngle(e,t),this.quaternion.premultiply(er),this}rotateX(e){return this.rotateOnAxis(Tf,e)}rotateY(e){return this.rotateOnAxis(Ef,e)}rotateZ(e){return this.rotateOnAxis(Af,e)}translateOnAxis(e,t){return wf.copy(e).applyQuaternion(this.quaternion),this.position.add(wf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Tf,e)}translateY(e){return this.translateOnAxis(Ef,e)}translateZ(e){return this.translateOnAxis(Af,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ci.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?wo.copy(e):wo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Kr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ci.lookAt(Kr,wo,this.up):Ci.lookAt(wo,Kr,this.up),this.quaternion.setFromRotationMatrix(Ci),s&&(Ci.extractRotation(s.matrixWorld),er.setFromRotationMatrix(Ci),this.quaternion.premultiply(er.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ke("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Rf),tr.child=e,this.dispatchEvent(tr),tr.child=null):Ke("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ig),fh.child=e,this.dispatchEvent(fh),fh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ci.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ci.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ci),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Rf),tr.child=e,this.dispatchEvent(tr),tr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Kr,e,tg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Kr,ng,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Wn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ph}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Wn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ph=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Wn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),mh}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Wn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),mh=e}};Wt.DEFAULT_UP=new P(0,1,0);var Dt=class extends Wt{constructor(){super(),this.isGroup=!0,this.type="Group"}},sg={type:"move"},yr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Dt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Dt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Dt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let y of e.hand.values()){let x=t.getJointPose(y,n),g=this._getHandJoint(c,y);x!==null&&(g.matrix.fromArray(x.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=x.radius),g.visible=x!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(sg)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Dt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Kp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},jn={h:0,s:0,l:0},xs={h:0,s:0,l:0};function gh(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var ze=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Bt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ot.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=ot.workingColorSpace){return this.r=e,this.g=t,this.b=n,ot.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=ot.workingColorSpace){if(e=Tu(e,1),t=rt(t,0,1),n=rt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=gh(a,r,e+1/3),this.g=gh(a,r,e),this.b=gh(a,r,e-1/3)}return ot.colorSpaceToWorking(this,s),this}setStyle(e,t=Bt){function n(r){r!==void 0&&parseFloat(r)<1&&ke("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:ke("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);ke("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Bt){let n=Kp[e.toLowerCase()];return n!==void 0?this.setHex(n,t):ke("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ui(e.r),this.g=Ui(e.g),this.b=Ui(e.b),this}copyLinearToSRGB(e){return this.r=dr(e.r),this.g=dr(e.g),this.b=dr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Bt){return ot.workingToColorSpace(un.copy(this),e),Math.round(rt(un.r*255,0,255))*65536+Math.round(rt(un.g*255,0,255))*256+Math.round(rt(un.b*255,0,255))}getHexString(e=Bt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ot.workingColorSpace){ot.workingToColorSpace(un.copy(this),t);let n=un.r,s=un.g,r=un.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=ot.workingColorSpace){return ot.workingToColorSpace(un.copy(this),t),e.r=un.r,e.g=un.g,e.b=un.b,e}getStyle(e=Bt){ot.workingToColorSpace(un.copy(this),e);let t=un.r,n=un.g,s=un.b;return e!==Bt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(jn),this.setHSL(jn.h+e,jn.s+t,jn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(jn),e.getHSL(xs),jn.s===0&&(jn.h=xs.h),xs.s===0&&(xs.h=jn.h);let n=aa(jn.h,xs.h,t),s=aa(jn.s,xs.s,t),r=aa(jn.l,xs.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},un=new ze;ze.NAMES=Kp;var fa=class i{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new ze(e),this.near=t,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},pa=class extends Wt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Fi,this.environmentIntensity=1,this.environmentRotation=new Fi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Qn=new P,Ii=new P,xh=new P,Pi=new P,nr=new P,ir=new P,Cf=new P,_h=new P,yh=new P,vh=new P,bh=new gt,Mh=new gt,Sh=new gt,ma=class i{constructor(e=new P,t=new P,n=new P){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Qn.subVectors(e,t),s.cross(Qn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Qn.subVectors(s,t),Ii.subVectors(n,t),xh.subVectors(e,t);let a=Qn.dot(Qn),o=Qn.dot(Ii),l=Qn.dot(xh),c=Ii.dot(Ii),h=Ii.dot(xh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,p=(a*h-o*l)*d;return r.set(1-f-p,p,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Pi)===null?!1:Pi.x>=0&&Pi.y>=0&&Pi.x+Pi.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,Pi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Pi.x),l.addScaledVector(a,Pi.y),l.addScaledVector(o,Pi.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return bh.setScalar(0),Mh.setScalar(0),Sh.setScalar(0),bh.fromBufferAttribute(e,t),Mh.fromBufferAttribute(e,n),Sh.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(bh,r.x),a.addScaledVector(Mh,r.y),a.addScaledVector(Sh,r.z),a}static isFrontFacing(e,t,n,s){return Qn.subVectors(n,t),Ii.subVectors(e,t),Qn.cross(Ii).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Qn.subVectors(this.c,this.b),Ii.subVectors(this.a,this.b),Qn.cross(Ii).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;nr.subVectors(s,n),ir.subVectors(r,n),_h.subVectors(e,n);let l=nr.dot(_h),c=ir.dot(_h);if(l<=0&&c<=0)return t.copy(n);yh.subVectors(e,s);let h=nr.dot(yh),u=ir.dot(yh);if(h>=0&&u<=h)return t.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(n).addScaledVector(nr,a);vh.subVectors(e,r);let f=nr.dot(vh),p=ir.dot(vh);if(p>=0&&f<=p)return t.copy(r);let y=f*c-l*p;if(y<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(ir,o);let x=h*p-f*u;if(x<=0&&u-h>=0&&f-p>=0)return Cf.subVectors(r,s),o=(u-h)/(u-h+(f-p)),t.copy(s).addScaledVector(Cf,o);let g=1/(x+y+d);return a=y*g,o=d*g,t.copy(n).addScaledVector(nr,a).addScaledVector(ir,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},wn=class{constructor(e=new P(1/0,1/0,1/0),t=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ei.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ei.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ei.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,ei):ei.fromBufferAttribute(r,a),ei.applyMatrix4(e.matrixWorld),this.expandByPoint(ei);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),To.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),To.copy(n.boundingBox)),To.applyMatrix4(e.matrixWorld),this.union(To)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,ei),ei.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter($r),Eo.subVectors(this.max,$r),sr.subVectors(e.a,$r),rr.subVectors(e.b,$r),ar.subVectors(e.c,$r),!wh(rg,sr,rr,ar,Eo)))return!1;Ji.subVectors(rr,sr),ji.subVectors(ar,rr),_s.subVectors(sr,ar);let t=[0,-Ji.z,Ji.y,0,-ji.z,ji.y,0,-_s.z,_s.y,Ji.z,0,-Ji.x,ji.z,0,-ji.x,_s.z,0,-_s.x,-Ji.y,Ji.x,0,-ji.y,ji.x,0,-_s.y,_s.x,0];return wh(t,sr,rr,ar,Eo)?(Ao.crossVectors(Ji,ji),t=[Ao.x,Ao.y,Ao.z],wh(t,sr,rr,ar,Eo)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ei).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ei).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Li[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Li[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Li[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Li[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Li[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Li[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Li[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Li[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Li),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Li=[new P,new P,new P,new P,new P,new P,new P,new P],ei=new P,To=new wn,sr=new P,rr=new P,ar=new P,Ji=new P,ji=new P,_s=new P,$r=new P,Eo=new P,Ao=new P,ys=new P,rg=[1,0,0,0,1,0,0,0,1];function wh(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){ys.fromArray(i,r);let o=s.x*Math.abs(ys.x)+s.y*Math.abs(ys.y)+s.z*Math.abs(ys.z),l=e.dot(ys),c=t.dot(ys),h=n.dot(ys);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Kt=new P,Ro=new me,ag=0,Ut=class extends pi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ag++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Su,this.updateRanges=[],this.gpuType=mn,this.version=0,this._normalizationScale=e!==void 0?vc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ro.fromBufferAttribute(this,t),Ro.applyMatrix3(e),this.setXY(t,Ro.x,Ro.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Kt.fromBufferAttribute(this,t),Kt.applyMatrix3(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Kt.fromBufferAttribute(this,t),Kt.applyMatrix4(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Kt.fromBufferAttribute(this,t),Kt.applyNormalMatrix(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Kt.fromBufferAttribute(this,t),Kt.transformDirection(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Eu(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Au(e,this.array)}};var vr=class extends Ut{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var br=class extends Ut{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Tt=class extends Ut{constructor(e,t,n){super(new Float32Array(e),t,n)}},og=new wn,Zr=new P,Th=new P,An=class{constructor(e=new P,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):og.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Zr.subVectors(e,this.center);let t=Zr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Zr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Th.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Zr.copy(e.center).add(Th)),this.expandByPoint(Zr.copy(e.center).sub(Th))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},lg=0,Hn=new $e,Eh=new Wt,or=new P,Fn=new wn,Jr=new wn,ci=new P,Co=new P,Io=new P,Ft=class i extends pi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:lg++}),this.uuid=si(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(P0(e)?br:vr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Qe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Hn.makeRotationFromQuaternion(e),this.applyMatrix4(Hn),this}rotateX(e){return Hn.makeRotationX(e),this.applyMatrix4(Hn),this}rotateY(e){return Hn.makeRotationY(e),this.applyMatrix4(Hn),this}rotateZ(e){return Hn.makeRotationZ(e),this.applyMatrix4(Hn),this}translate(e,t,n){return Hn.makeTranslation(e,t,n),this.applyMatrix4(Hn),this}scale(e,t,n){return Hn.makeScale(e,t,n),this.applyMatrix4(Hn),this}lookAt(e){return Eh.lookAt(e),Eh.updateMatrix(),this.applyMatrix4(Eh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(or).negate(),this.translate(or.x,or.y,or.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Tt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&ke("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ke("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Fn.setFromBufferAttribute(r),this.morphTargetsRelative?(Co.addVectors(this.boundingBox.min,Fn.min),Io.addVectors(this.boundingBox.max,Fn.max),this.boundingBox.expandByPoint(Co),this.boundingBox.expandByPoint(Io)):(this.boundingBox.expandByPoint(Fn.min),this.boundingBox.expandByPoint(Fn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ke('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new An);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ke("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(e){let n=this.boundingSphere.center;if(Fn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Jr.setFromBufferAttribute(o),this.morphTargetsRelative?(Co.addVectors(Fn.min,Jr.min),Io.addVectors(Fn.max,Jr.max),Fn.expandByPoint(Co),Fn.expandByPoint(Io)):(Fn.expandByPoint(Jr.min),Fn.expandByPoint(Jr.max))}Fn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)ci.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(ci));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ci.fromBufferAttribute(o,c),l&&(or.fromBufferAttribute(e,c),ci.add(or)),s=Math.max(s,n.distanceToSquared(ci))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ke('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ke("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Ut(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let I=0;I<n.count;I++)o[I]=new P,l[I]=new P;let h=new P,u=new P,d=new P,f=new me,p=new me,y=new me,x=new P,g=new P;function b(I,R,D){c[I]=c[R]=c[D]=1,h.fromBufferAttribute(n,I),u.fromBufferAttribute(n,R),d.fromBufferAttribute(n,D),f.fromBufferAttribute(r,I),p.fromBufferAttribute(r,R),y.fromBufferAttribute(r,D),u.sub(h),d.sub(h),p.sub(f),y.sub(f);let O=1/(p.x*y.y-y.x*p.y);isFinite(O)&&(x.copy(u).multiplyScalar(y.y).addScaledVector(d,-p.y).multiplyScalar(O),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-y.x).multiplyScalar(O),o[I].add(x),o[R].add(x),o[D].add(x),l[I].add(g),l[R].add(g),l[D].add(g))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let I=0,R=E.length;I<R;++I){let D=E[I],O=D.start,N=D.count;for(let B=O,k=Math.min(e.count,O+N);B<k;B+=3)b(e.getX(B+0),e.getX(B+1),e.getX(B+2))}let w=new P,A=new P,T=new P,_=new P;function v(I){T.fromBufferAttribute(s,I),_.copy(T);let R=o[I];w.copy(R),w.sub(T.multiplyScalar(T.dot(R))).normalize(),w.lengthSq()===0&&(Math.abs(_.x)<.9?w.set(1,0,0):w.set(0,1,0),w.crossVectors(_,w).normalize()),A.crossVectors(_,R);let O=A.dot(l[I])<0?-1:1;a.setXYZW(I,w.x,w.y,w.z,O)}for(let I=0,R=n.count;I<R;++I)c[I]&&v(I);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Ut(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new P,r=new P,a=new P,o=new P,l=new P,c=new P,h=new P,u=new P;if(e)for(let d=0,f=e.count;d<f;d+=3){let p=e.getX(d+0),y=e.getX(d+1),x=e.getX(d+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,y),a.fromBufferAttribute(t,x),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,x),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(x,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)ci.fromBufferAttribute(e,t),ci.normalize(),e.setXYZ(t,ci.x,ci.y,ci.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,p=0;for(let y=0,x=l.length;y<x;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*h;for(let g=0;g<h;g++)d[p++]=c[f++]}return new Ut(d,h,u)}if(this.index===null)return ke("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Mr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Su,this.updateRanges=[],this.version=0,this.uuid=si()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=If(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=If(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function If(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=si()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var vn=new P,Sr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?vc(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)vn.fromBufferAttribute(this,t),vn.applyMatrix4(e),this.setXYZ(t,vn.x,vn.y,vn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)vn.fromBufferAttribute(this,t),vn.applyNormalMatrix(e),this.setXYZ(t,vn.x,vn.y,vn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)vn.fromBufferAttribute(this,t),vn.transformDirection(e),this.setXYZ(t,vn.x,vn.y,vn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){ha("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Ut(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){ha("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Eu(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Au(e,this.data.array)}},Ah=new P,cg=new P,hg=new Qe,On=class{constructor(e=new P(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Ah.subVectors(n,t).cross(cg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Ah),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||hg.getNormalMatrix(e),s=this.coplanarPoint(Ah).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},ug=0,Rn=class extends pi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ug++}),this.uuid=si(),this.name="",this.type="Material",this.blending=rs,this.side=qn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=iu,this.blendDst=su,this.blendEquation=Bs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ze(0,0,0),this.blendAlpha=0,this.depthFunc=fr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Bp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=nl,this.stencilZFail=nl,this.stencilZPass=nl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){ke(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ke(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new On().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new me().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new me().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Ni=new P,Rh=new P,Po=new P,Lo=new P,Es=class{constructor(e=new P,t=new P(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ni)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ni.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ni.copy(this.origin).addScaledVector(this.direction,t),Ni.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Rh.copy(e).add(t).multiplyScalar(.5),Po.copy(t).sub(e).normalize(),Lo.copy(this.origin).sub(Rh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Po),o=Lo.dot(this.direction),l=-Lo.dot(Po),c=Lo.lengthSq(),h=Math.abs(1-a*a),u,d,f,p;if(h>0)if(u=a*l-o,d=a*o-l,p=r*h,u>=0)if(d>=-p)if(d<=p){let y=1/h;u*=y,d*=y,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Rh).addScaledVector(Po,d),f}intersectSphere(e,t){if(e.radius<0)return null;Ni.subVectors(e.center,this.origin);let n=Ni.dot(this.direction),s=Ni.dot(Ni)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Ni)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,y=t.y-a.y,x=t.z-a.z,g=n.x-a.x,b=n.y-a.y,E=n.z-a.z,w=Math.abs(l),A=Math.abs(c),T=Math.abs(h),_,v,I,R,D,O,N,B,k,X,W,J;if(w>=A&&w>=T?(I=l,O=u,k=p,J=g,l>=0?(_=c,v=h,R=d,D=f,N=y,B=x,X=b,W=E):(_=h,v=c,R=f,D=d,N=x,B=y,X=E,W=b)):A>=T?(I=c,O=d,k=y,J=b,c>=0?(_=h,v=l,R=f,D=u,N=x,B=p,X=E,W=g):(_=l,v=h,R=u,D=f,N=p,B=x,X=g,W=E)):(I=h,O=f,k=x,J=E,h>=0?(_=l,v=c,R=u,D=d,N=p,B=y,X=g,W=b):(_=c,v=l,R=d,D=u,N=y,B=p,X=b,W=g)),I===0)return null;let G=_/I,Z=v/I,he=1/I,Te=R-G*O,Ye=D-Z*O,Q=N-G*k,de=B-Z*k,Ce=X-G*J,Be=W-Z*J,$=Ce*de-Be*Q,K=Te*Be-Ye*Ce,qe=Q*Ye-de*Te;if(s){if($<0||K<0||qe<0)return null}else if(($<0||K<0||qe<0)&&($>0||K>0||qe>0))return null;let Pe=$+K+qe;if(Pe===0)return null;let We=he*($*O+K*k+qe*J);return(Pe>0?We<0:We>0)?null:this.at(We/Pe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},dn=class extends Rn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fi,this.combine=ru,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Pf=new $e,vs=new Es,No=new An,Lf=new P,Do=new P,Uo=new P,Fo=new P,Nf=new P,Df=new P,Uf=new P,Oo=new me,Bo=new me,ko=new me,Ch=new gt,zo=new gt,Ff=new P,Ho=new P,lt=class extends Wt{constructor(e=new Ft,t=new dn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);let l=this.morphTargetInfluences;if(a&&l){zo.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(Ch.fromBufferAttribute(a[c],t),o?zo.addScaledVector(Ch,u):zo.addScaledVector(Ch.sub(n),u))}n.add(zo)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),No.copy(n.boundingSphere),No.applyMatrix4(r),vs.copy(e.ray).recast(e.near),!(No.containsPoint(vs.origin)===!1&&(vs.intersectSphere(No,Lf)===null||vs.origin.distanceToSquared(Lf)>(e.far-e.near)**2))&&(Pf.copy(r).invert(),vs.copy(e.ray).applyMatrix4(Pf),!(n.boundingBox!==null&&vs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,vs)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,y=d.length;p<y;p++){let x=d[p],g=a[x.materialIndex],b=Math.max(x.start,f.start),E=Math.min(o.count,Math.min(x.start+x.count,f.start+f.count));for(let w=b,A=E;w<A;w+=3){let T=o.getX(w),_=o.getX(w+1),v=o.getX(w+2);s=Go(this,g,e,n,c,h,u,T,_,v),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let x=p,g=y;x<g;x+=3){let b=o.getX(x),E=o.getX(x+1),w=o.getX(x+2);s=Go(this,a,e,n,c,h,u,b,E,w),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,y=d.length;p<y;p++){let x=d[p],g=a[x.materialIndex],b=Math.max(x.start,f.start),E=Math.min(l.count,Math.min(x.start+x.count,f.start+f.count));for(let w=b,A=E;w<A;w+=3){let T=w,_=w+1,v=w+2;s=Go(this,g,e,n,c,h,u,T,_,v),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let x=p,g=y;x<g;x+=3){let b=x,E=x+1,w=x+2;s=Go(this,a,e,n,c,h,u,b,E,w),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}}};function dg(i,e,t,n,s,r,a,o){let l;if(e.side===rn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===qn,o),l===null)return null;Ho.copy(o),Ho.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Ho);return c<t.near||c>t.far?null:{distance:c,point:Ho.clone(),object:i}}function Go(i,e,t,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,Do),i.getVertexAttribute("position",l,Uo),i.getVertexAttribute("position",c,Fo);let h=dg(i,e,t,n,Do,Uo,Fo,Ff);if(h){let u=new P;ma.getBarycoord(Ff,Do,Uo,Fo,u),s&&(i.getVertexAttribute("uv",o,Oo),i.getVertexAttribute("uv",l,Bo),i.getVertexAttribute("uv",c,ko),h.uv=new me().addScaledVector(Oo,u.x).addScaledVector(Bo,u.y).addScaledVector(ko,u.z)),r&&(i.getVertexAttribute("uv1",o,Oo),i.getVertexAttribute("uv1",l,Bo),i.getVertexAttribute("uv1",c,ko),h.uv1=new me().addScaledVector(Oo,u.x).addScaledVector(Bo,u.y).addScaledVector(ko,u.z)),a&&(i.getVertexAttribute("normal",o,Nf),i.getVertexAttribute("normal",l,Df),i.getVertexAttribute("normal",c,Uf),h.normal=new P().addScaledVector(Nf,u.x).addScaledVector(Df,u.y).addScaledVector(Uf,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new P,materialIndex:0};ma.getNormal(Do,Uo,Fo,d.normal),h.face=d,h.barycoord=u}return h}var jr=new gt,Of=new gt,Bf=new gt,kf=new gt,Qr=new gt,Vo=new P,Ih=new An,zf=new $e,Ph=new Es,ga=class extends lt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Bh,this.bindMatrix=new $e,this.bindMatrixInverse=new $e,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new wn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Vo),this.boundingBox.expandByPoint(Vo)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new An),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Vo),this.boundingSphere.expandByPoint(Vo)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ih.copy(this.boundingSphere),Ih.applyMatrix4(s),e.ray.intersectsSphere(Ih)!==!1&&(zf.copy(s).invert(),Ph.copy(e.ray).applyMatrix4(zf),!(this.boundingBox!==null&&Ph.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Ph)))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e==="position"?this.applyBoneTransform(t,n):(e==="normal"||e==="tangent")&&(Qr.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,Qr),n.x=Qr.x,n.y=Qr.y,n.z=Qr.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new gt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Bh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Dp?this.bindMatrixInverse.copy(this.bindMatrix).invert():ke("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;Of.fromBufferAttribute(s.attributes.skinIndex,e),Bf.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(jr.copy(t),t.set(0,0,0,0)):(jr.set(t.x,t.y,t.z,1),t.set(0,0,0)),jr.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=Bf.getComponent(r);if(a!==0){let o=Of.getComponent(r);kf.copy(jr).applyMatrix4(n.boneInverses[o]).applyMatrix4(n.bones[o].matrixWorld),t.addScaledVector(kf,a)}}return t.isVector4&&(t.w=jr.w),t.applyMatrix4(this.bindMatrixInverse)}},wr=class extends Wt{constructor(){super(),this.isBone=!0,this.type="Bone"}},Tr=class extends Jt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=It,h=It,u,d){super(null,a,o,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Hf=new $e,fg=new $e,xa=class i{constructor(e=[],t=[]){this.uuid=si(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){ke("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new $e)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new $e;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:fg;Hf.multiplyMatrices(o,t[r]),Hf.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Tr(t,e,e,Xn,mn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],a=t[r];a===void 0&&(ke("Skeleton: No bone found with UUID:",r),a=new wr),this.bones.push(a),this.boneInverses.push(new $e().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=n[s];e.boneInverses.push(o.toArray())}return e}},Oi=class extends Ut{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},lr=new $e,Gf=new $e,Wo=[],Vf=new wn,pg=new $e,ea=new lt,ta=new An,As=class extends lt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Oi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,pg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new wn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,lr),Vf.copy(e.boundingBox).applyMatrix4(lr),this.boundingBox.union(Vf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new An),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,lr),ta.copy(e.boundingSphere).applyMatrix4(lr),this.boundingSphere.union(ta)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(ea.geometry=this.geometry,ea.material=this.material,ea.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ta.copy(this.boundingSphere),ta.applyMatrix4(n),e.ray.intersectsSphere(ta)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,lr),Gf.multiplyMatrices(n,lr),ea.matrixWorld=Gf,ea.raycast(e,Wo);for(let a=0,o=Wo.length;a<o;a++){let l=Wo[a];l.instanceId=r,l.object=this,t.push(l)}Wo.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Oi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Tr(new Float32Array(s*this.count),s,this.count,kl,mn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},bs=new An,mg=new me(.5,.5),qo=new P,ts=class{constructor(e=new On,t=new On,n=new On,s=new On,r=new On,a=new On){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Vn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],y=r[9],x=r[10],g=r[11],b=r[12],E=r[13],w=r[14],A=r[15];if(s[0].setComponents(c-a,f-h,g-p,A-b).normalize(),s[1].setComponents(c+a,f+h,g+p,A+b).normalize(),s[2].setComponents(c+o,f+u,g+y,A+E).normalize(),s[3].setComponents(c-o,f-u,g-y,A-E).normalize(),n)s[4].setComponents(l,d,x,w).normalize(),s[5].setComponents(c-l,f-d,g-x,A-w).normalize();else if(s[4].setComponents(c-l,f-d,g-x,A-w).normalize(),t===Vn)s[5].setComponents(c+l,f+d,g+x,A+w).normalize();else if(t===mr)s[5].setComponents(l,d,x,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),bs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),bs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(bs)}intersectsSprite(e){bs.center.set(0,0,0);let t=mg.distanceTo(e.center);return bs.radius=.7071067811865476+t,bs.applyMatrix4(e.matrixWorld),this.intersectsSphere(bs)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(qo.x=s.normal.x>0?e.max.x:e.min.x,qo.y=s.normal.y>0?e.max.y:e.min.y,qo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(qo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Wf=new $e,fl=class i{constructor(){this.coordinateSystem=Vn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Wf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ts),n[s].setFromProjectionMatrix(Wf,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ts),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var ns=class extends Rn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ze(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},pl=new P,ml=new P,qf=new $e,na=new Es,Xo=new An,Lh=new P,Xf=new P,Rs=class extends Wt{constructor(e=new Ft,t=new ns){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)pl.fromBufferAttribute(t,s-1),ml.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=pl.distanceTo(ml);e.setAttribute("lineDistance",new Tt(n,1))}else ke("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Xo.copy(n.boundingSphere),Xo.applyMatrix4(s),Xo.radius+=r,e.ray.intersectsSphere(Xo)===!1)return;qf.copy(s).invert(),na.copy(e.ray).applyMatrix4(qf);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let y=f,x=p-1;y<x;y+=c){let g=h.getX(y),b=h.getX(y+1),E=Yo(this,e,na,l,g,b,y);E&&t.push(E)}if(this.isLineLoop){let y=h.getX(p-1),x=h.getX(f),g=Yo(this,e,na,l,y,x,p-1);g&&t.push(g)}}else{let f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let y=f,x=p-1;y<x;y+=c){let g=Yo(this,e,na,l,y,y+1,y);g&&t.push(g)}if(this.isLineLoop){let y=Yo(this,e,na,l,p-1,f,p-1);y&&t.push(y)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Yo(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(pl.fromBufferAttribute(o,s),ml.fromBufferAttribute(o,r),t.distanceSqToSegment(pl,ml,Lh,Xf)>n)return;Lh.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Lh);if(!(c<e.near||c>e.far))return{distance:c,point:Xf.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Yf=new P,Kf=new P,Cs=class extends Rs{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Yf.fromBufferAttribute(t,s),Kf.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Yf.distanceTo(Kf);e.setAttribute("lineDistance",new Tt(n,1))}else ke("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},_a=class extends Rs{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Er=class extends Rn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ze(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},$f=new $e,Vh=new Es,Ko=new An,$o=new P,Is=class extends Wt{constructor(e=new Ft,t=new Er){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ko.copy(n.boundingSphere),Ko.applyMatrix4(s),Ko.radius+=r,e.ray.intersectsSphere(Ko)===!1)return;$f.copy(s).invert(),Vh.copy(e.ray).applyMatrix4($f);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=d,y=f;p<y;p++){let x=c.getX(p);$o.fromBufferAttribute(u,x),Zf($o,x,l,s,e,t,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let p=d,y=f;p<y;p++)$o.fromBufferAttribute(u,p),Zf($o,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Zf(i,e,t,n,s,r,a){let o=Vh.distanceSqToPoint(i);if(o<t){let l=new P;Vh.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var ya=class extends Jt{constructor(e=[],t=qi,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Bi=class extends Jt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ki=class extends Jt{constructor(e,t,n=ii,s,r,a,o=It,l=It,c,h=fi,u=1){if(h!==fi&&h!==yi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new _r(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},va=class extends ki{constructor(e,t=ii,n=qi,s,r,a=It,o=It,l,c=fi){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},ba=class extends Jt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Cn=class i extends Ft{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;p("z","y","x",-1,-1,n,t,e,a,r,0),p("z","y","x",1,-1,n,t,-e,a,r,1),p("x","z","y",1,1,e,n,t,s,a,2),p("x","z","y",1,-1,e,n,-t,s,a,3),p("x","y","z",1,-1,e,t,n,s,r,4),p("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Tt(c,3)),this.setAttribute("normal",new Tt(h,3)),this.setAttribute("uv",new Tt(u,2));function p(y,x,g,b,E,w,A,T,_,v,I){let R=w/_,D=A/v,O=w/2,N=A/2,B=T/2,k=_+1,X=v+1,W=0,J=0,G=new P;for(let Z=0;Z<X;Z++){let he=Z*D-N;for(let Te=0;Te<k;Te++){let Ye=Te*R-O;G[y]=Ye*b,G[x]=he*E,G[g]=B,c.push(G.x,G.y,G.z),G[y]=0,G[x]=0,G[g]=T>0?1:-1,h.push(G.x,G.y,G.z),u.push(Te/_),u.push(1-Z/v),W+=1}}for(let Z=0;Z<v;Z++)for(let he=0;he<_;he++){let Te=d+he+k*Z,Ye=d+he+k*(Z+1),Q=d+(he+1)+k*(Z+1),de=d+(he+1)+k*Z;l.push(Te,Ye,de),l.push(Ye,Q,de),J+=6}o.addGroup(f,J,I),f+=J,d+=W}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Ma=class i extends Ft{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+r,y=s+1,x=new P,g=new P;for(let b=0;b<=p;b++){let E=0,w=0,A=0,T=0;if(b<=n){let I=b/n,R=I*Math.PI/2;w=-h-e*Math.cos(R),A=e*Math.sin(R),T=-e*Math.cos(R),E=I*u}else if(b<=n+r){let I=(b-n)/r;w=-h+I*t,A=e,T=0,E=u+I*d}else{let I=(b-n-r)/n,R=I*Math.PI/2;w=h+e*Math.sin(R),A=e*Math.cos(R),T=e*Math.sin(R),E=u+d+I*u}let _=Math.max(0,Math.min(1,E/f)),v=0;b===0?v=-.5/s:b===p&&(v=.5/s);for(let I=0;I<=s;I++){let R=I/s,D=R*Math.PI*2,O=Math.sin(D),N=Math.cos(D);g.x=-A*N,g.y=w,g.z=A*O,o.push(g.x,g.y,g.z),x.set(-A*N,T,A*O),x.normalize(),l.push(x.x,x.y,x.z),c.push(R+v,_)}if(b>0){let I=(b-1)*y;for(let R=0;R<s;R++){let D=I+R,O=I+R+1,N=b*y+R,B=b*y+R+1;a.push(D,O,N),a.push(O,B,N)}}}this.setIndex(a),this.setAttribute("position",new Tt(o,3)),this.setAttribute("normal",new Tt(l,3)),this.setAttribute("uv",new Tt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}};var ti=class i extends Ft{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],p=0,y=[],x=n/2,g=0;b(),a===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new Tt(u,3)),this.setAttribute("normal",new Tt(d,3)),this.setAttribute("uv",new Tt(f,2));function b(){let w=new P,A=new P,T=0,_=(t-e)/n;for(let v=0;v<=r;v++){let I=[],R=v/r,D=R*(t-e)+e;for(let O=0;O<=s;O++){let N=O/s,B=N*l+o,k=Math.sin(B),X=Math.cos(B);A.x=D*k,A.y=-R*n+x,A.z=D*X,u.push(A.x,A.y,A.z),w.set(k,_,X).normalize(),d.push(w.x,w.y,w.z),f.push(N,1-R),I.push(p++)}y.push(I)}for(let v=0;v<s;v++)for(let I=0;I<r;I++){let R=y[I][v],D=y[I+1][v],O=y[I+1][v+1],N=y[I][v+1];(e>0||I!==0)&&(h.push(R,D,N),T+=3),(t>0||I!==r-1)&&(h.push(D,O,N),T+=3)}c.addGroup(g,T,0),g+=T}function E(w){let A=p,T=new me,_=new P,v=0,I=w===!0?e:t,R=w===!0?1:-1;for(let O=1;O<=s;O++)u.push(0,x*R,0),d.push(0,R,0),f.push(.5,.5),p++;let D=p;for(let O=0;O<=s;O++){let B=O/s*l+o,k=Math.cos(B),X=Math.sin(B);_.x=I*X,_.y=x*R,_.z=I*k,u.push(_.x,_.y,_.z),d.push(0,R,0),T.x=k*.5+.5,T.y=X*.5*R+.5,f.push(T.x,T.y),p++}for(let O=0;O<s;O++){let N=A+O,B=D+O;w===!0?h.push(B,B+1,N):h.push(B+1,B,N),v+=3}c.addGroup(g,v,w===!0?1:2),g+=v}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Bn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ke("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,f=(a-h)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new me:new P);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new P,s=[],r=[],a=[],o=new P,l=new $e;for(let f=0;f<=e;f++){let p=f/e;s[f]=this.getTangentAt(p,new P)}r[0]=new P,a[0]=new P;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(rt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(rt(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],f*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Ar=class extends Bn{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new me){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},gl=class extends Ar{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Ru(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var Jf=new P,jf=new P,Nh=new Ru,Dh=new Ru,Uh=new Ru,xl=class extends Bn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new P){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(jf.subVectors(s[0],s[1]).add(s[0]),c=jf);let u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Jf.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Jf),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),f),y=Math.pow(u.distanceToSquared(d),f),x=Math.pow(d.distanceToSquared(h),f);y<1e-4&&(y=1),p<1e-4&&(p=y),x<1e-4&&(x=y),Nh.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,y,x),Dh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,y,x),Uh.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,y,x)}else this.curveType==="catmullrom"&&(Nh.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Dh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Uh.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Nh.calc(l),Dh.calc(l),Uh.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new P().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Qf(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function gg(i,e){let t=1-i;return t*t*e}function xg(i,e){return 2*(1-i)*i*e}function _g(i,e){return i*i*e}function oa(i,e,t,n){return gg(i,e)+xg(i,t)+_g(i,n)}function yg(i,e){let t=1-i;return t*t*t*e}function vg(i,e){let t=1-i;return 3*t*t*i*e}function bg(i,e){return 3*(1-i)*i*i*e}function Mg(i,e){return i*i*i*e}function la(i,e,t,n,s){return yg(i,e)+vg(i,t)+bg(i,n)+Mg(i,s)}var Sa=class extends Bn{constructor(e=new me,t=new me,n=new me,s=new me){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new me){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(la(e,s.x,r.x,a.x,o.x),la(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},_l=class extends Bn{constructor(e=new P,t=new P,n=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new P){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(la(e,s.x,r.x,a.x,o.x),la(e,s.y,r.y,a.y,o.y),la(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},wa=class extends Bn{constructor(e=new me,t=new me){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new me){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new me){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},yl=class extends Bn{constructor(e=new P,t=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new P){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new P){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ta=class extends Bn{constructor(e=new me,t=new me,n=new me){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new me){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(oa(e,s.x,r.x,a.x),oa(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},vl=class extends Bn{constructor(e=new P,t=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new P){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(oa(e,s.x,r.x,a.x),oa(e,s.y,r.y,a.y),oa(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ea=class extends Bn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new me){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(Qf(o,l.x,c.x,h.x,u.x),Qf(o,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new me().fromArray(s))}return this}},Wh=Object.freeze({__proto__:null,ArcCurve:gl,CatmullRomCurve3:xl,CubicBezierCurve:Sa,CubicBezierCurve3:_l,EllipseCurve:Ar,LineCurve:wa,LineCurve3:yl,QuadraticBezierCurve:Ta,QuadraticBezierCurve3:vl,SplineCurve:Ea}),bl=class extends Bn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Wh[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new Wh[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},Aa=class extends bl{constructor(e){super(),this.type="Path",this.currentPoint=new me,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new wa(this.currentPoint.clone(),new me(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new Ta(this.currentPoint.clone(),new me(e,t),new me(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){let o=new Sa(this.currentPoint.clone(),new me(e,t),new me(n,s),new me(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Ea(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,s,r,a,o,l),this}absellipse(e,t,n,s,r,a,o,l){let c=new Ar(e,t,n,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Rr=class extends Aa{constructor(e){super(e),this.uuid=si(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new Aa().fromJSON(s))}return this}};function Sg(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=$p(i,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=Rg(i,e,r,t)),i.length>80*t){o=i[0],l=i[1];let h=o,u=l;for(let d=t;d<s;d+=t){let f=i[d],p=i[d+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Ra(r,a,t,o,l,c,0),a}function $p(i,e,t,n,s){let r;if(s===kg(i,e,t,n)>0)for(let a=e;a<t;a+=n)r=ep(a/n|0,i[a],i[a+1],r);else for(let a=t-n;a>=e;a-=n)r=ep(a/n|0,i[a],i[a+1],r);return r&&Cr(r,r.next)&&(Ia(r),r=r.next),r}function Ps(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Cr(t,t.next)||kt(t.prev,t,t.next)===0)){if(Ia(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Ra(i,e,t,n,s,r,a){if(!i)return;!a&&r&&Ng(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?Tg(i,n,s,r):wg(i)){e.push(l.i,i.i,c.i),Ia(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=Eg(Ps(i),e),Ra(i,e,t,n,s,r,2)):a===2&&Ag(i,e,t,n,s,r):Ra(Ps(i),e,t,n,s,r,1);break}}}function wg(i){let e=i.prev,t=i,n=i.next;if(kt(e,t,n)>=0)return!1;let s=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=Math.min(s,r,a),u=Math.min(o,l,c),d=Math.max(s,r,a),f=Math.max(o,l,c),p=n.next;for(;p!==e;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&ia(s,o,r,l,a,c,p.x,p.y)&&kt(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Tg(i,e,t,n){let s=i.prev,r=i,a=i.next;if(kt(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,d=a.y,f=Math.min(o,l,c),p=Math.min(h,u,d),y=Math.max(o,l,c),x=Math.max(h,u,d),g=qh(f,p,e,t,n),b=qh(y,x,e,t,n),E=i.prevZ,w=i.nextZ;for(;E&&E.z>=g&&w&&w.z<=b;){if(E.x>=f&&E.x<=y&&E.y>=p&&E.y<=x&&E!==s&&E!==a&&ia(o,h,l,u,c,d,E.x,E.y)&&kt(E.prev,E,E.next)>=0||(E=E.prevZ,w.x>=f&&w.x<=y&&w.y>=p&&w.y<=x&&w!==s&&w!==a&&ia(o,h,l,u,c,d,w.x,w.y)&&kt(w.prev,w,w.next)>=0))return!1;w=w.nextZ}for(;E&&E.z>=g;){if(E.x>=f&&E.x<=y&&E.y>=p&&E.y<=x&&E!==s&&E!==a&&ia(o,h,l,u,c,d,E.x,E.y)&&kt(E.prev,E,E.next)>=0)return!1;E=E.prevZ}for(;w&&w.z<=b;){if(w.x>=f&&w.x<=y&&w.y>=p&&w.y<=x&&w!==s&&w!==a&&ia(o,h,l,u,c,d,w.x,w.y)&&kt(w.prev,w,w.next)>=0)return!1;w=w.nextZ}return!0}function Eg(i,e){let t=i;do{let n=t.prev,s=t.next.next;!Cr(n,s)&&Jp(n,t,t.next,s)&&Ca(n,s)&&Ca(s,n)&&(e.push(n.i,t.i,s.i),Ia(t),Ia(t.next),t=i=s),t=t.next}while(t!==i);return Ps(t)}function Ag(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Fg(a,o)){let l=jp(a,o);a=Ps(a,a.next),l=Ps(l,l.next),Ra(a,e,t,n,s,r,0),Ra(l,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function Rg(i,e,t,n){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*n,l=r<a-1?e[r+1]*n:i.length,c=$p(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(Ug(c))}s.sort(Cg);for(let r=0;r<s.length;r++)t=Ig(s[r],t);return t}function Cg(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function Ig(i,e){let t=Pg(i,e);if(!t)return e;let n=jp(t,i);return Ps(n,n.next),Ps(t,t.next)}function Pg(i,e){let t=e,n=i.x,s=i.y,r=-1/0,a;if(Cr(i,t))return t;do{if(Cr(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,a=t.x<t.next.x?t:t.next,u===n))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;t=a;do{if(n>=t.x&&t.x>=l&&n!==t.x&&Zp(s<c?n:r,s,l,c,s<c?r:n,s,t.x,t.y)){let u=Math.abs(s-t.y)/(n-t.x);Ca(t,i)&&(u<h||u===h&&(t.x>a.x||t.x===a.x&&Lg(a,t)))&&(a=t,h=u)}t=t.next}while(t!==o);return a}function Lg(i,e){return kt(i.prev,i,e.prev)<0&&kt(e.next,i,i.next)<0}function Ng(i,e,t,n){let s=i;do s.z===0&&(s.z=qh(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Dg(s)}function Dg(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let a=n,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,t*=2}while(e>1);return i}function qh(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function Ug(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Zp(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function ia(i,e,t,n,s,r,a,o){return!(i===a&&e===o)&&Zp(i,e,t,n,s,r,a,o)}function Fg(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!Og(i,e)&&(Ca(i,e)&&Ca(e,i)&&Bg(i,e)&&(kt(i.prev,i,e.prev)||kt(i,e.prev,e))||Cr(i,e)&&kt(i.prev,i,i.next)>0&&kt(e.prev,e,e.next)>0)}function kt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Cr(i,e){return i.x===e.x&&i.y===e.y}function Jp(i,e,t,n){let s=Jo(kt(i,e,t)),r=Jo(kt(i,e,n)),a=Jo(kt(t,n,i)),o=Jo(kt(t,n,e));return!!(s!==r&&a!==o||s===0&&Zo(i,t,e)||r===0&&Zo(i,n,e)||a===0&&Zo(t,i,n)||o===0&&Zo(t,e,n))}function Zo(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Jo(i){return i>0?1:i<0?-1:0}function Og(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Jp(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Ca(i,e){return kt(i.prev,i,i.next)<0?kt(i,e,i.next)>=0&&kt(i,i.prev,e)>=0:kt(i,e,i.prev)<0||kt(i,i.next,e)<0}function Bg(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function jp(i,e){let t=Xh(i.i,i.x,i.y),n=Xh(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function ep(i,e,t,n){let s=Xh(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ia(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Xh(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function kg(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Yh=class{static triangulate(e,t,n=2){return Sg(e,t,n)}},Ms=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];tp(e),np(n,e);let a=e.length;t.forEach(tp);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,np(n,t[l]);let o=Yh.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function tp(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function np(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Pa=class i extends Ft{constructor(e=new Rr([new me(.5,.5),new me(-.5,.5),new me(-.5,-.5),new me(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new Tt(s,3)),this.setAttribute("uv",new Tt(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,p=t.bevelSize!==void 0?t.bevelSize:f-.1,y=t.bevelOffset!==void 0?t.bevelOffset:0,x=t.bevelSegments!==void 0?t.bevelSegments:3,g=t.extrudePath,b=t.UVGenerator!==void 0?t.UVGenerator:zg,E,w=!1,A,T,_,v;if(g){E=g.getSpacedPoints(h),w=!0,d=!1;let ie=g.isCatmullRomCurve3?g.closed:!1;A=g.computeFrenetFrames(h,ie),T=new P,_=new P,v=new P}d||(x=0,f=0,p=0,y=0);let I=o.extractPoints(c),R=I.shape,D=I.holes;!Ms.isClockWise(R)&&(R=R.reverse());for(let ie=0,j=D.length;ie<j;ie++){let re=D[ie];Ms.isClockWise(re)&&(D[ie]=re.reverse())}function N(ie){let re=10000000000000001e-36,Se=ie[0];for(let be=1;be<=ie.length;be++){let nt=be%ie.length,He=ie[nt],ut=He.x-Se.x,pt=He.y-Se.y,vt=ut*ut+pt*pt,F=Math.max(Math.abs(He.x),Math.abs(He.y),Math.abs(Se.x),Math.abs(Se.y)),Xt=re*F*F;if(vt<=Xt){ie.splice(nt,1),be--;continue}Se=He}}N(R),D.forEach(N);let B=D.length,k=R;for(let ie=0;ie<B;ie++){let j=D[ie];R=R.concat(j)}function X(ie,j,re){return j||Ke("ExtrudeGeometry: vec does not exist"),ie.clone().addScaledVector(j,re)}let W=R.length;function J(ie,j,re){let Se,be,nt,He=ie.x-j.x,ut=ie.y-j.y,pt=re.x-ie.x,vt=re.y-ie.y,F=He*He+ut*ut,Xt=He*vt-ut*pt;if(Math.abs(Xt)>Number.EPSILON){let dt=Math.sqrt(F),Et=Math.sqrt(pt*pt+vt*vt),fe=j.x-ut/dt,Gt=j.y+He/dt,Xe=re.x-vt/Et,je=re.y+pt/Et,C=((Xe-fe)*vt-(je-Gt)*pt)/(He*vt-ut*pt);Se=fe+He*C-ie.x,be=Gt+ut*C-ie.y;let M=Se*Se+be*be;if(M<=2)return new me(Se,be);nt=Math.sqrt(M/2)}else{let dt=!1;He>Number.EPSILON?pt>Number.EPSILON&&(dt=!0):He<-Number.EPSILON?pt<-Number.EPSILON&&(dt=!0):Math.sign(ut)===Math.sign(vt)&&(dt=!0),dt?(Se=-ut,be=He,nt=Math.sqrt(F)):(Se=He,be=ut,nt=Math.sqrt(F/2))}return new me(Se/nt,be/nt)}let G=[];for(let ie=0,j=k.length,re=j-1,Se=ie+1;ie<j;ie++,re++,Se++)re===j&&(re=0),Se===j&&(Se=0),G[ie]=J(k[ie],k[re],k[Se]);let Z=[],he,Te=G.concat();for(let ie=0,j=B;ie<j;ie++){let re=D[ie];he=[];for(let Se=0,be=re.length,nt=be-1,He=Se+1;Se<be;Se++,nt++,He++)nt===be&&(nt=0),He===be&&(He=0),he[Se]=J(re[Se],re[nt],re[He]);Z.push(he),Te=Te.concat(he)}let Ye;if(x===0)Ye=Ms.triangulateShape(k,D);else{let ie=[],j=[];for(let re=0;re<x;re++){let Se=re/x,be=f*Math.cos(Se*Math.PI/2),nt=p*Math.sin(Se*Math.PI/2)+y;for(let He=0,ut=k.length;He<ut;He++){let pt=X(k[He],G[He],nt);K(pt.x,pt.y,-be),Se===0&&ie.push(pt)}for(let He=0,ut=B;He<ut;He++){let pt=D[He];he=Z[He];let vt=[];for(let F=0,Xt=pt.length;F<Xt;F++){let dt=X(pt[F],he[F],nt);K(dt.x,dt.y,-be),Se===0&&vt.push(dt)}Se===0&&j.push(vt)}}Ye=Ms.triangulateShape(ie,j)}let Q=Ye.length,de=p+y;for(let ie=0;ie<W;ie++){let j=d?X(R[ie],Te[ie],de):R[ie];w?(_.copy(A.normals[0]).multiplyScalar(j.x),T.copy(A.binormals[0]).multiplyScalar(j.y),v.copy(E[0]).add(_).add(T),K(v.x,v.y,v.z)):K(j.x,j.y,0)}for(let ie=1;ie<=h;ie++)for(let j=0;j<W;j++){let re=d?X(R[j],Te[j],de):R[j];w?(_.copy(A.normals[ie]).multiplyScalar(re.x),T.copy(A.binormals[ie]).multiplyScalar(re.y),v.copy(E[ie]).add(_).add(T),K(v.x,v.y,v.z)):K(re.x,re.y,u/h*ie)}for(let ie=x-1;ie>=0;ie--){let j=ie/x,re=f*Math.cos(j*Math.PI/2),Se=p*Math.sin(j*Math.PI/2)+y;for(let be=0,nt=k.length;be<nt;be++){let He=X(k[be],G[be],Se);K(He.x,He.y,u+re)}for(let be=0,nt=D.length;be<nt;be++){let He=D[be];he=Z[be];for(let ut=0,pt=He.length;ut<pt;ut++){let vt=X(He[ut],he[ut],Se);w?K(vt.x,vt.y+E[h-1].y,E[h-1].x+re):K(vt.x,vt.y,u+re)}}}Ce(),Be();function Ce(){let ie=s.length/3;if(d){let j=0,re=W*j;for(let Se=0;Se<Q;Se++){let be=Ye[Se];qe(be[2]+re,be[1]+re,be[0]+re)}j=h+x*2,re=W*j;for(let Se=0;Se<Q;Se++){let be=Ye[Se];qe(be[0]+re,be[1]+re,be[2]+re)}}else{for(let j=0;j<Q;j++){let re=Ye[j];qe(re[2],re[1],re[0])}for(let j=0;j<Q;j++){let re=Ye[j];qe(re[0]+W*h,re[1]+W*h,re[2]+W*h)}}n.addGroup(ie,s.length/3-ie,0)}function Be(){let ie=s.length/3,j=0;$(k,j),j+=k.length;for(let re=0,Se=D.length;re<Se;re++){let be=D[re];$(be,j),j+=be.length}n.addGroup(ie,s.length/3-ie,1)}function $(ie,j){let re=ie.length;for(;--re>=0;){let Se=re,be=re-1;be<0&&(be=ie.length-1);for(let nt=0,He=h+x*2;nt<He;nt++){let ut=W*nt,pt=W*(nt+1),vt=j+Se+ut,F=j+be+ut,Xt=j+be+pt,dt=j+Se+pt;Pe(vt,F,Xt,dt)}}}function K(ie,j,re){l.push(ie),l.push(j),l.push(re)}function qe(ie,j,re){We(ie),We(j),We(re);let Se=s.length/3,be=b.generateTopUV(n,s,Se-3,Se-2,Se-1);tt(be[0]),tt(be[1]),tt(be[2])}function Pe(ie,j,re,Se){We(ie),We(j),We(Se),We(j),We(re),We(Se);let be=s.length/3,nt=b.generateSideWallUV(n,s,be-6,be-3,be-2,be-1);tt(nt[0]),tt(nt[1]),tt(nt[3]),tt(nt[1]),tt(nt[2]),tt(nt[3])}function We(ie){s.push(l[ie*3+0]),s.push(l[ie*3+1]),s.push(l[ie*3+2])}function tt(ie){r.push(ie.x),r.push(ie.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Hg(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];n.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Wh[s.type]().fromJSON(s)),new i(n,e.options)}},zg={generateTopUV:function(i,e,t,n,s){let r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[s*3],h=e[s*3+1];return[new me(r,a),new me(o,l),new me(c,h)]},generateSideWallUV:function(i,e,t,n,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],u=e[n*3+2],d=e[s*3],f=e[s*3+1],p=e[s*3+2],y=e[r*3],x=e[r*3+1],g=e[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new me(a,1-l),new me(c,1-u),new me(d,1-p),new me(y,1-g)]:[new me(o,1-l),new me(h,1-u),new me(f,1-p),new me(x,1-g)]}};function Hg(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var ni=class i extends Ft{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=e/o,d=t/l,f=[],p=[],y=[],x=[];for(let g=0;g<h;g++){let b=g*d-a;for(let E=0;E<c;E++){let w=E*u-r;p.push(w,-b,0),y.push(0,0,1),x.push(E/o),x.push(1-g/l)}}for(let g=0;g<l;g++)for(let b=0;b<o;b++){let E=b+c*g,w=b+c*(g+1),A=b+1+c*(g+1),T=b+1+c*g;f.push(E,w,T),f.push(w,A,T)}this.setIndex(f),this.setAttribute("position",new Tt(p,3)),this.setAttribute("normal",new Tt(y,3)),this.setAttribute("uv",new Tt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var is=class i extends Ft{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new P,d=new P,f=[],p=[],y=[],x=[];for(let g=0;g<=n;g++){let b=[],E=g/n,w=a+E*o,A=e*Math.cos(w),T=Math.sqrt(e*e-A*A),_=0;g===0&&a===0?_=.5/t:g===n&&l===Math.PI&&(_=-.5/t);for(let v=0;v<=t;v++){let I=v/t,R=s+I*r;u.x=-T*Math.cos(R),u.y=A,u.z=T*Math.sin(R),p.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),x.push(I+_,1-E),b.push(c++)}h.push(b)}for(let g=0;g<n;g++)for(let b=0;b<t;b++){let E=h[g][b+1],w=h[g][b],A=h[g+1][b],T=h[g+1][b+1];(g!==0||a>0)&&f.push(E,w,T),(g!==n-1||l<Math.PI)&&f.push(w,A,T)}this.setIndex(f),this.setAttribute("position",new Tt(p,3)),this.setAttribute("normal",new Tt(y,3)),this.setAttribute("uv",new Tt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Ls=class i extends Ft{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],u=[],d=new P,f=new P,p=new P;for(let y=0;y<=n;y++){let x=a+y/n*o;for(let g=0;g<=s;g++){let b=g/s*r;f.x=(e+t*Math.cos(x))*Math.cos(b),f.y=(e+t*Math.cos(x))*Math.sin(b),f.z=t*Math.sin(x),c.push(f.x,f.y,f.z),d.x=e*Math.cos(b),d.y=e*Math.sin(b),p.subVectors(f,d).normalize(),h.push(p.x,p.y,p.z),u.push(g/s),u.push(y/n)}}for(let y=1;y<=n;y++)for(let x=1;x<=s;x++){let g=(s+1)*y+x-1,b=(s+1)*(y-1)+x-1,E=(s+1)*(y-1)+x,w=(s+1)*y+x;l.push(g,b,w),l.push(b,E,w)}this.setIndex(l),this.setAttribute("position",new Tt(c,3)),this.setAttribute("normal",new Tt(h,3)),this.setAttribute("uv",new Tt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function zs(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(ip(s))s.isRenderTargetTexture?(ke("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(ip(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function gn(i){let e={};for(let t=0;t<i.length;t++){let n=zs(i[t]);for(let s in n)e[s]=n[s]}return e}function ip(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Gg(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Cu(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ot.workingColorSpace}var Qa={clone:zs,merge:gn},Vg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Wg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Tn=class extends Rn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Vg,this.fragmentShader=Wg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=zs(e.uniforms),this.uniformsGroups=Gg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new ze().setHex(s.value);break;case"v2":this.uniforms[n].value=new me().fromArray(s.value);break;case"v3":this.uniforms[n].value=new P().fromArray(s.value);break;case"v4":this.uniforms[n].value=new gt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Qe().fromArray(s.value);break;case"m4":this.uniforms[n].value=new $e().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ml=class extends Tn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},fn=class extends Rn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ze(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=yc,this.normalScale=new me(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},En=class extends fn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new me(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new ze(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new ze(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new ze(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return rt(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Wn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Wn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Sl=class extends Rn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Fp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},wl=class extends Rn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function es(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function sa(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function qg(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function sp(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=i[o+l]}return s}function Xg(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}var mi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Tl=class extends mi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:zh,endingEnd:zh}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Hh:r=e,o=2*t-n;break;case Gh:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Hh:a=e,l=2*n-t;break;case Gh:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(s-t),y=p*p,x=y*p,g=-d*x+2*d*y-d*p,b=(1+d)*x+(-1.5-2*d)*y+(-.5+d)*p+1,E=(-1-f)*x+(1.5+f)*y+.5*p,w=f*x-f*y;for(let A=0;A!==o;++A)r[A]=g*a[h+A]+b*a[c+A]+E*a[l+A]+w*a[u+A];return r}},El=class extends mi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(s-t),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},Al=class extends mi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Rl=class extends mi{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-t)/(s-t),y=1-p;for(let x=0;x!==o;++x)r[x]=a[c+x]*y+a[l+x]*p;return r}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let y=a[c+p],x=a[l+p],g=f*d+p*2,b=u[g],E=u[g+1],w=e*d+p*2,A=h[w],T=h[w+1],_=Kg(n,t,b,A,s);r[p]=Qp(_,y,E,T,x)}return r}};function Qp(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Yg(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Kg(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=Qp(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let l=Yg(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var In=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=es(t,this.TimeBufferType),this.values=es(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:es(e.times,Array),values:es(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),sa(e.settings)&&(n.settings={inTangents:es(e.settings.inTangents,Array),outTangents:es(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Al(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new El(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Tl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Rl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Ss:t=this.InterpolantFactoryMethodDiscrete;break;case ws:t=this.InterpolantFactoryMethodLinear;break;case tl:t=this.InterpolantFactoryMethodSmooth;break;case kh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return ke("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ss;case this.InterpolantFactoryMethodLinear:return ws;case this.InterpolantFactoryMethodSmooth:return tl;case this.InterpolantFactoryMethodBezier:return kh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;sa(this.settings)&&(rp(this.settings.inTangents,e),rp(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;sa(this.settings)&&(ap(this.settings.inTangents,e),ap(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ke("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ke("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Ke("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){Ke("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&N0(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Ke("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===tl,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let p=0;p!==n;++p){let y=t[u+p];if(y!==t[d+p]||y!==t[f+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,sa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function rp(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function ap(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}In.prototype.ValueTypeName="";In.prototype.TimeBufferType=Float32Array;In.prototype.ValueBufferType=Float32Array;In.prototype.DefaultInterpolation=ws;var zi=class extends In{constructor(e,t,n){super(e,t,n)}};zi.prototype.ValueTypeName="bool";zi.prototype.ValueBufferType=Array;zi.prototype.DefaultInterpolation=Ss;zi.prototype.InterpolantFactoryMethodLinear=void 0;zi.prototype.InterpolantFactoryMethodSmooth=void 0;var La=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};La.prototype.ValueTypeName="color";var Hi=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};Hi.prototype.ValueTypeName="number";var Cl=class extends mi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)Mn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Gi=class extends In{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Cl(this.times,this.values,this.getValueSize(),e)}};Gi.prototype.ValueTypeName="quaternion";Gi.prototype.InterpolantFactoryMethodSmooth=void 0;var Vi=class extends In{constructor(e,t,n){super(e,t,n)}};Vi.prototype.ValueTypeName="string";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=Ss;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var ss=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};ss.prototype.ValueTypeName="vector";var Na=class{constructor(e="",t=-1,n=[],s=Up){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=si(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(Zg(n[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(In.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=qg(l);l=sp(l,1,h),c=sp(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Hi(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(r);if(h&&h.length>1){let u=h[1],d=s[u];d||(s[u]=d=[]),d.push(c)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function $g(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Hi;case"vector":case"vector2":case"vector3":case"vector4":return ss;case"color":return La;case"quaternion":return Gi;case"bool":case"boolean":return zi;case"string":return Vi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function Zg(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=$g(i.type);if(i.times===void 0){let n=[],s=[];Xg(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),sa(i.settings)&&(t.settings={inTangents:es(i.settings.inTangents,Float32Array),outTangents:es(i.settings.outTangents,Float32Array)}),t}var ui={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(op(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!op(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function op(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Il=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},em=new Il,gi=class{constructor(e){this.manager=e!==void 0?e:em,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};gi.DEFAULT_MATERIAL_NAME="__DEFAULT";var Di={},Kh=class extends Error{constructor(e,t){super(e),this.response=t}},Ir=class extends gi{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=ui.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Di[e]!==void 0){Di[e].push({onLoad:t,onProgress:n,onError:s});return}Di[e]=[],Di[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&ke("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Di[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,p=f!==0,y=0,x=new ReadableStream({start(g){b();function b(){u.read().then(({done:E,value:w})=>{if(E)g.close();else{y+=w.byteLength;let A=new ProgressEvent("progress",{lengthComputable:p,loaded:y,total:f});for(let T=0,_=h.length;T<_;T++){let v=h[T];v.onProgress&&v.onProgress(A)}g.enqueue(w),b()}},E=>{g.error(E)})}}});return new Response(x)}else throw new Kh(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{ui.add(`file:${e}`,c);let h=Di[e];delete Di[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=Di[e];if(h===void 0)throw this.manager.itemError(e),c;delete Di[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var cr=new WeakMap,Pl=class extends gi{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=ui.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let u=cr.get(a);u===void 0&&(u=[],cr.set(a,u)),u.push({onLoad:t,onError:s})}return a}let o=gr("img");function l(){h(),t&&t(this);let u=cr.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}cr.delete(this),r.manager.itemEnd(e)}function c(u){h(),s&&s(u),ui.remove(`image:${e}`);let d=cr.get(this)||[];for(let f=0;f<d.length;f++){let p=d[f];p.onError&&p.onError(u)}cr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),ui.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var Ns=class extends gi{constructor(e){super(e)}load(e,t,n,s){let r=new Jt,a=new Pl(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Ds=class extends Wt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ze(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Da=class extends Ds{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Wt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ze(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Fh=new $e,lp=new P,cp=new P,Pr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new me(512,512),this.mapType=Pn,this.map=null,this.mapPass=null,this.matrix=new $e,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ts,this._frameExtents=new me(1,1),this._viewportCount=1,this._viewports=[new gt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;lp.setFromMatrixPosition(e.matrixWorld),t.position.copy(lp),cp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(cp),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Fh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Fh,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===mr||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Fh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},jo=new P,Qo=new Mn,hi=new P,Ua=class extends Wt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new $e,this.projectionMatrix=new $e,this.projectionMatrixInverse=new $e,this.coordinateSystem=Vn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(jo,Qo,hi),hi.x===1&&hi.y===1&&hi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(jo,Qo,hi.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(jo,Qo,hi),hi.x===1&&hi.y===1&&hi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(jo,Qo,hi.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Qi=new P,hp=new me,up=new me,qt=class extends Ua{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ts*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ra*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ts*2*Math.atan(Math.tan(ra*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Qi.x,Qi.y).multiplyScalar(-e/Qi.z),Qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Qi.x,Qi.y).multiplyScalar(-e/Qi.z)}getViewSize(e,t){return this.getViewBounds(e,hp,up),t.subVectors(up,hp)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ra*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},$h=class extends Pr{constructor(){super(new qt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Ts*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Fa=class extends Ds{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Wt.DEFAULT_UP),this.updateMatrix(),this.target=new Wt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new $h}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Zh=class extends Pr{constructor(){super(new qt(90,1,.5,500)),this.isPointLightShadow=!0}},Oa=class extends Ds{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Zh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Us=class extends Ua{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Jh=class extends Pr{constructor(){super(new Us(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Fs=class extends Ds{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Wt.DEFAULT_UP),this.updateMatrix(),this.target=new Wt,this.shadow=new Jh}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Wi=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Oh=new WeakMap,Ba=class extends gi{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&ke("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&ke("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=ui.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{Oh.has(a)===!0?(s&&s(Oh.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return ui.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),Oh.set(l,c),ui.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});ui.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var hr=-90,ur=1,Lr=class extends Wt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new qt(hr,ur,e,t);s.layers=this.layers,this.add(s);let r=new qt(hr,ur,e,t);r.layers=this.layers,this.add(r);let a=new qt(hr,ur,e,t);a.layers=this.layers,this.add(a);let o=new qt(hr,ur,e,t);o.layers=this.layers,this.add(o);let l=new qt(hr,ur,e,t);l.layers=this.layers,this.add(l);let c=new qt(hr,ur,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Vn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===mr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let x=!1;e.isWebGLRenderer===!0?x=e.state.buffers.depth.getReversed():x=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=y,e.setRenderTarget(n,5,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Ll=class extends qt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Iu="\\[\\]\\.:\\/",Jg=new RegExp("["+Iu+"]","g"),Pu="[^"+Iu+"]",jg="[^"+Iu.replace("\\.","")+"]",Qg=/((?:WC+[\/:])*)/.source.replace("WC",Pu),ex=/(WCOD+)?/.source.replace("WCOD",jg),tx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Pu),nx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Pu),ix=new RegExp("^"+Qg+ex+tx+nx+"$"),sx=["material","materials","bones","map"],el=["__proto__","constructor","prototype"],jh=class{constructor(e,t,n){let s=n||Rt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Rt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Jg,"")}static parseTrackName(e){let t=ix.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);sx.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){ke("PropertyBinding: No target node found for track: "+this.path+".");return}if(el.includes(n)||el.includes(t.objectIndex)||el.includes(s)||el.includes(r)){Ke("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){Ke("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ke("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ke("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ke("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ke("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ke("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){Ke("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;Ke("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ke("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ke("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){Ke("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Rt.Composite=jh;Rt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Rt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Rt.prototype.GetterByBindingType=[Rt.prototype._getValue_direct,Rt.prototype._getValue_array,Rt.prototype._getValue_arrayElement,Rt.prototype._getValue_toArray];Rt.prototype.SetterByBindingTypeAndVersioning=[[Rt.prototype._setValue_direct,Rt.prototype._setValue_direct_setNeedsUpdate,Rt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_array,Rt.prototype._setValue_array_setNeedsUpdate,Rt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_arrayElement,Rt.prototype._setValue_arrayElement_setNeedsUpdate,Rt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_fromArray,Rt.prototype._setValue_fromArray_setNeedsUpdate,Rt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var KM=new Float32Array(1);var Ou=class Ou{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};Ou.prototype.isMatrix2=!0;var Qh=Ou;function Lu(i,e,t,n){let s=rx(n);switch(t){case xu:return i*e;case kl:return i*e/s.components*s.byteLength;case zl:return i*e/s.components*s.byteLength;case os:return i*e*2/s.components*s.byteLength;case Hl:return i*e*2/s.components*s.byteLength;case _u:return i*e*3/s.components*s.byteLength;case Xn:return i*e*4/s.components*s.byteLength;case Gl:return i*e*4/s.components*s.byteLength;case qa:case Xa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ya:case Ka:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Wl:case Xl:return Math.max(i,16)*Math.max(e,8)/4;case Vl:case ql:return Math.max(i,8)*Math.max(e,8)/2;case Yl:case Kl:case Zl:case Jl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case $l:case $a:case jl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ql:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ec:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case tc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case nc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case ic:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case sc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case rc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case ac:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case oc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case lc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case cc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case hc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case uc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case dc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case fc:case pc:case mc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case gc:case xc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Za:case _c:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function rx(i){switch(i){case Pn:case fu:return{byteLength:1,components:1};case Ur:case pu:case kn:return{byteLength:2,components:1};case Ol:case Bl:return{byteLength:2,components:4};case ii:case Fl:case mn:return{byteLength:4,components:1};case mu:case gu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?ke("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Mm(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function ox(i){let e=new WeakMap;function t(l,c){let h=l.array,u=l.usage,d=h.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,h,u),l.onUploadCallback();let p;if(h instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=i.HALF_FLOAT;else if(h instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=i.SHORT;else if(h instanceof Uint32Array)p=i.UNSIGNED_INT;else if(h instanceof Int32Array)p=i.INT;else if(h instanceof Int8Array)p=i.BYTE;else if(h instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){let u=c.array,d=c.updateRanges;if(i.bindBuffer(h,l),d.length===0)i.bufferSubData(h,0,u);else{d.sort(s);let f=0;for(let p=1;p<d.length;p++){let y=d[f],x=d[p];x.start<=y.start+y.count+1?y.count=Math.max(y.count,x.start+x.count-y.start):(++f,d[f]=x)}d.length=f+1;for(let p=0,y=d.length;p<y;p++){let x=d[p];i.bufferSubData(h,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(i.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=e.get(l);(!u||u.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var lx=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,cx=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,hx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ux=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,dx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,fx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,px=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,mx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,gx=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,xx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,_x=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,yx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,vx=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,bx=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Mx=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Sx=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,wx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Tx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ex=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ax=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Rx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Cx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Ix=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Px=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Lx=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Nx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Dx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ux=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Fx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ox="gl_FragColor = linearToOutputTexel( gl_FragColor );",Bx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,kx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,zx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Hx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Gx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Vx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Wx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,qx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Xx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Yx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Kx=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,$x=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Zx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Jx=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,jx=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Qx=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,e_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,t_=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,n_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,i_=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,s_=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,r_=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,a_=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,o_=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,l_=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,c_=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,h_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,u_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,d_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,f_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,p_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,m_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,g_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,x_=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,__=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,y_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,v_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,b_=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,M_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,S_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,w_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,T_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,E_=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,A_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,R_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,C_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,I_=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,P_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,L_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,N_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,D_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,U_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,F_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,O_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,B_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,k_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,z_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,H_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,G_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,V_=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,W_=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,q_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,X_=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Y_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,K_=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,$_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Z_=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,J_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,j_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Q_=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ey=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,ty=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ny=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,iy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,sy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ry=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,ay=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,oy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ly=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hy=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,uy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,dy=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fy=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,py=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,my=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,gy=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,xy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,_y=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yy=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,vy=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,by=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,My=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sy=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,wy=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ty=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Ey=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ay=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Ry=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Cy=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Iy=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Py=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Ly=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ny=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Dy=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Uy=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Fy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Oy=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,By=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ky=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,zy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,at={alphahash_fragment:lx,alphahash_pars_fragment:cx,alphamap_fragment:hx,alphamap_pars_fragment:ux,alphatest_fragment:dx,alphatest_pars_fragment:fx,aomap_fragment:px,aomap_pars_fragment:mx,batching_pars_vertex:gx,batching_vertex:xx,begin_vertex:_x,beginnormal_vertex:yx,bsdfs:vx,iridescence_fragment:bx,bumpmap_pars_fragment:Mx,clipping_planes_fragment:Sx,clipping_planes_pars_fragment:wx,clipping_planes_pars_vertex:Tx,clipping_planes_vertex:Ex,color_fragment:Ax,color_pars_fragment:Rx,color_pars_vertex:Cx,color_vertex:Ix,common:Px,defaultnormal_vertex:Lx,displacementmap_pars_vertex:Nx,displacementmap_vertex:Dx,emissivemap_fragment:Ux,emissivemap_pars_fragment:Fx,colorspace_fragment:Ox,colorspace_pars_fragment:Bx,envmap_fragment:kx,envmap_common_pars_fragment:zx,envmap_pars_fragment:Hx,envmap_pars_vertex:Gx,envmap_physical_pars_fragment:Qx,envmap_vertex:Vx,fog_vertex:Wx,fog_pars_vertex:qx,fog_fragment:Xx,fog_pars_fragment:Yx,gradientmap_pars_fragment:Kx,lightmap_pars_fragment:$x,lights_lambert_fragment:Zx,lights_lambert_pars_fragment:Jx,lights_pars_begin:jx,lights_toon_fragment:e_,lights_toon_pars_fragment:t_,lights_phong_fragment:n_,lights_phong_pars_fragment:i_,lights_physical_fragment:s_,lights_physical_pars_fragment:r_,lights_fragment_begin:a_,lights_fragment_maps:o_,lights_fragment_end:l_,lightprobes_pars_fragment:c_,logdepthbuf_fragment:h_,logdepthbuf_pars_fragment:u_,logdepthbuf_pars_vertex:d_,logdepthbuf_vertex:f_,map_fragment:p_,map_pars_fragment:m_,map_particle_fragment:g_,map_particle_pars_fragment:x_,metalnessmap_fragment:__,metalnessmap_pars_fragment:y_,morphinstance_vertex:v_,morphcolor_vertex:b_,morphnormal_vertex:M_,morphtarget_pars_vertex:S_,morphtarget_vertex:w_,normal_fragment_begin:T_,normal_fragment_maps:E_,normal_pars_fragment:A_,normal_pars_vertex:R_,normal_vertex:C_,normalmap_pars_fragment:I_,clearcoat_normal_fragment_begin:P_,clearcoat_normal_fragment_maps:L_,clearcoat_pars_fragment:N_,iridescence_pars_fragment:D_,opaque_fragment:U_,packing:F_,premultiplied_alpha_fragment:O_,project_vertex:B_,dithering_fragment:k_,dithering_pars_fragment:z_,roughnessmap_fragment:H_,roughnessmap_pars_fragment:G_,shadowmap_pars_fragment:V_,shadowmap_pars_vertex:W_,shadowmap_vertex:q_,shadowmask_pars_fragment:X_,skinbase_vertex:Y_,skinning_pars_vertex:K_,skinning_vertex:$_,skinnormal_vertex:Z_,specularmap_fragment:J_,specularmap_pars_fragment:j_,tonemapping_fragment:Q_,tonemapping_pars_fragment:ey,transmission_fragment:ty,transmission_pars_fragment:ny,uv_pars_fragment:iy,uv_pars_vertex:sy,uv_vertex:ry,worldpos_vertex:ay,background_vert:oy,background_frag:ly,backgroundCube_vert:cy,backgroundCube_frag:hy,cube_vert:uy,cube_frag:dy,depth_vert:fy,depth_frag:py,distance_vert:my,distance_frag:gy,equirect_vert:xy,equirect_frag:_y,linedashed_vert:yy,linedashed_frag:vy,meshbasic_vert:by,meshbasic_frag:My,meshlambert_vert:Sy,meshlambert_frag:wy,meshmatcap_vert:Ty,meshmatcap_frag:Ey,meshnormal_vert:Ay,meshnormal_frag:Ry,meshphong_vert:Cy,meshphong_frag:Iy,meshphysical_vert:Py,meshphysical_frag:Ly,meshtoon_vert:Ny,meshtoon_frag:Dy,points_vert:Uy,points_frag:Fy,shadow_vert:Oy,shadow_frag:By,sprite_vert:ky,sprite_frag:zy},no=class extends Sn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new ya(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Cn(5,5,5),r=new Tn({name:"CubemapFromEquirect",uniforms:zs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:rn,blending:Os});r.uniforms.tEquirect.value=t;let a=new lt(s,r),o=t.minFilter;return t.minFilter===_i&&(t.minFilter=Zt),new Lr(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},wc=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Lr(1,10,null),this._boxMesh=new lt(new Cn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===qi||e.mapping===as?(this._cubemapMaterial===null&&(this._cubemapMaterial=nm(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=tm(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=nm(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=tm(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Tc(i,e,t){return new no(i,{minFilter:_i,generateMipmaps:e,type:kn,colorSpace:bn,depthBuffer:t})}function Br(i,e,t){return new Tn({name:i,uniforms:e,vertexShader:at.cube_vert,fragmentShader:t,side:rn,blending:Os,depthTest:!1,depthWrite:!1})}function tm(i){return Br(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function nm(i){return Br(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Hy=256,im=256,Gy=512,zu=class{constructor(e){this._cubeMapGenerator=new wc(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(ja(6/r),16),Hy),o=Math.min(2*a,im),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Tc(a,!1,!1),n.texture.minFilter=Zt);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=Vy());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===qi||e.mapping===as?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(ja(s),im),Gy);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Tc(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function Vy(){return Br("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var we={common:{diffuse:{value:new ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Qe}},envmap:{envMap:{value:null},envMapRotation:{value:new Qe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Qe},normalScale:{value:new me(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ze(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0},uvTransform:{value:new Qe}},sprite:{diffuse:{value:new ze(16777215)},opacity:{value:1},center:{value:new me(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}}},bi={basic:{uniforms:gn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.fog]),vertexShader:at.meshbasic_vert,fragmentShader:at.meshbasic_frag},lambert:{uniforms:gn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new ze(0)},envMapIntensity:{value:1}}]),vertexShader:at.meshlambert_vert,fragmentShader:at.meshlambert_frag},phong:{uniforms:gn([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new ze(0)},specular:{value:new ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:at.meshphong_vert,fragmentShader:at.meshphong_frag},standard:{uniforms:gn([we.common,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.roughnessmap,we.metalnessmap,we.fog,we.lights,{emissive:{value:new ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag},toon:{uniforms:gn([we.common,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.gradientmap,we.fog,we.lights,{emissive:{value:new ze(0)}}]),vertexShader:at.meshtoon_vert,fragmentShader:at.meshtoon_frag},matcap:{uniforms:gn([we.common,we.bumpmap,we.normalmap,we.displacementmap,we.fog,{matcap:{value:null}}]),vertexShader:at.meshmatcap_vert,fragmentShader:at.meshmatcap_frag},points:{uniforms:gn([we.points,we.fog]),vertexShader:at.points_vert,fragmentShader:at.points_frag},dashed:{uniforms:gn([we.common,we.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:at.linedashed_vert,fragmentShader:at.linedashed_frag},depth:{uniforms:gn([we.common,we.displacementmap]),vertexShader:at.depth_vert,fragmentShader:at.depth_frag},normal:{uniforms:gn([we.common,we.bumpmap,we.normalmap,we.displacementmap,{opacity:{value:1}}]),vertexShader:at.meshnormal_vert,fragmentShader:at.meshnormal_frag},sprite:{uniforms:gn([we.sprite,we.fog]),vertexShader:at.sprite_vert,fragmentShader:at.sprite_frag},background:{uniforms:{uvTransform:{value:new Qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:at.background_vert,fragmentShader:at.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Qe}},vertexShader:at.backgroundCube_vert,fragmentShader:at.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:at.cube_vert,fragmentShader:at.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:at.equirect_vert,fragmentShader:at.equirect_frag},distance:{uniforms:gn([we.common,we.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:at.distance_vert,fragmentShader:at.distance_frag},shadow:{uniforms:gn([we.lights,we.fog,{color:{value:new ze(0)},opacity:{value:1}}]),vertexShader:at.shadow_vert,fragmentShader:at.shadow_frag}};bi.physical={uniforms:gn([bi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Qe},clearcoatNormalScale:{value:new me(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Qe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Qe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Qe},sheen:{value:0},sheenColor:{value:new ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Qe},transmissionSamplerSize:{value:new me},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Qe},attenuationDistance:{value:0},attenuationColor:{value:new ze(0)},specularColor:{value:new ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Qe},anisotropyVector:{value:new me},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Qe}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag};var Mc={r:0,b:0,g:0},Wy=new $e,Sm=new Qe;Sm.set(-1,0,0,0,1,0,0,0,1);function qy(i,e,t,n,s,r){let a=new ze(0),o=s===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,p=null;function y(A){let T=A.isScene===!0?A.background:null;if(T&&T.isTexture){let _=T.mapping;(_===qi||_===as||_===Ga||_===Va)&&A.backgroundBlurriness>0&&T.isPMREMTexture===!1?T=x(A):T=e.get(T)}return T}function x(A){let T=A.background,_=f.get(A);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},f.set(A,_));let v=A.backgroundBlurriness;if(_.texture!==T||_.version!==T.pmremVersion||_.blurriness!==v){let I=T.image;if(!(I&&(T.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;p===null&&(p=new zu(i)),_.renderTarget=p.fromTexture(T,v,_.renderTarget),_.texture!==T&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),T.addEventListener("dispose",_.onTextureDispose),_.texture=T),_.version=T.pmremVersion,_.blurriness=v}return _.renderTarget.texture}function g(A){let T=!1,_=y(A);_===null?E(a,o):_&&_.isColor&&(E(_,1),T=!0);let v=i.xr.getEnvironmentBlendMode();v==="additive"?t.buffers.color.setClear(0,0,0,1,r):v==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||T)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function b(A,T){let _=y(T);_&&_.isCubeTexture?(c===void 0&&(c=new lt(new Cn(1,1,1),new Tn({name:"BackgroundCubeMaterial",uniforms:zs(bi.backgroundCube.uniforms),vertexShader:bi.backgroundCube.vertexShader,fragmentShader:bi.backgroundCube.fragmentShader,side:rn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(v,I,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Wy.makeRotationFromEuler(T.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Sm),c.material.toneMapped=ot.getTransfer(_.colorSpace)!==St,(h!==_||u!==_.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,d=i.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new lt(new ni(2,2),new Tn({name:"BackgroundMaterial",uniforms:zs(bi.background.uniforms),vertexShader:bi.background.vertexShader,fragmentShader:bi.background.fragmentShader,side:qn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=ot.getTransfer(_.colorSpace)!==St,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,d=i.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function E(A,T){A.getRGB(Mc,Cu(i)),t.buffers.color.setClear(Mc.r,Mc.g,Mc.b,T,r)}function w(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(A,T=1){a.set(A),o=T,E(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,E(a,o)},render:g,addToRenderList:b,dispose:w}}function Xy(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(D,O,N,B,k){let X=!1,W=u(D,B,N,O);r!==W&&(r=W,c(r.object)),X=f(D,B,N,k),X&&p(D,B,N,k),k!==null&&e.update(k,i.ELEMENT_ARRAY_BUFFER),(X||a)&&(a=!1,w(D,O,N,B),k!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function l(){return i.createVertexArray()}function c(D){return i.bindVertexArray(D)}function h(D){return i.deleteVertexArray(D)}function u(D,O,N,B){let k=B.wireframe===!0,X=n[O.id];X===void 0&&(X={},n[O.id]=X);let W=D.isInstancedMesh===!0?D.id:0,J=X[W];J===void 0&&(J={},X[W]=J);let G=J[N.id];G===void 0&&(G={},J[N.id]=G);let Z=G[k];return Z===void 0&&(Z=d(l()),G[k]=Z),Z}function d(D){let O=[],N=[],B=[];for(let k=0;k<t;k++)O[k]=0,N[k]=0,B[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:N,attributeDivisors:B,object:D,attributes:{},index:null}}function f(D,O,N,B){let k=r.attributes,X=O.attributes,W=0,J=N.getAttributes();for(let G in J)if(J[G].location>=0){let he=k[G],Te=X[G];if(Te===void 0&&(G==="instanceMatrix"&&D.instanceMatrix&&(Te=D.instanceMatrix),G==="instanceColor"&&D.instanceColor&&(Te=D.instanceColor)),he===void 0||he.attribute!==Te||Te&&he.data!==Te.data)return!0;W++}return r.attributesNum!==W||r.index!==B}function p(D,O,N,B){let k={},X=O.attributes,W=0,J=N.getAttributes();for(let G in J)if(J[G].location>=0){let he=X[G];he===void 0&&(G==="instanceMatrix"&&D.instanceMatrix&&(he=D.instanceMatrix),G==="instanceColor"&&D.instanceColor&&(he=D.instanceColor));let Te={};Te.attribute=he,he&&he.data&&(Te.data=he.data),k[G]=Te,W++}r.attributes=k,r.attributesNum=W,r.index=B}function y(){let D=r.newAttributes;for(let O=0,N=D.length;O<N;O++)D[O]=0}function x(D){g(D,0)}function g(D,O){let N=r.newAttributes,B=r.enabledAttributes,k=r.attributeDivisors;N[D]=1,B[D]===0&&(i.enableVertexAttribArray(D),B[D]=1),k[D]!==O&&(i.vertexAttribDivisor(D,O),k[D]=O)}function b(){let D=r.newAttributes,O=r.enabledAttributes;for(let N=0,B=O.length;N<B;N++)O[N]!==D[N]&&(i.disableVertexAttribArray(N),O[N]=0)}function E(D,O,N,B,k,X,W){W===!0?i.vertexAttribIPointer(D,O,N,k,X):i.vertexAttribPointer(D,O,N,B,k,X)}function w(D,O,N,B){y();let k=B.attributes,X=N.getAttributes(),W=O.defaultAttributeValues;for(let J in X){let G=X[J];if(G.location>=0){let Z=k[J];if(Z===void 0&&(J==="instanceMatrix"&&D.instanceMatrix&&(Z=D.instanceMatrix),J==="instanceColor"&&D.instanceColor&&(Z=D.instanceColor)),Z!==void 0){let he=Z.normalized,Te=Z.itemSize,Ye=e.get(Z);if(Ye===void 0)continue;let Q=Ye.buffer,de=Ye.type,Ce=Ye.bytesPerElement,Be=de===i.INT||de===i.UNSIGNED_INT||Z.gpuType===Fl;if(Z.isInterleavedBufferAttribute){let $=Z.data,K=$.isInterleavedBuffer===!0?$.stride:$.itemSize,qe=Z.offset;if($.isInstancedInterleavedBuffer||$.isInstancedBufferAttribute){for(let Pe=0;Pe<G.locationSize;Pe++)g(G.location+Pe,$.meshPerAttribute);D.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let Pe=0;Pe<G.locationSize;Pe++)x(G.location+Pe);i.bindBuffer(i.ARRAY_BUFFER,Q);for(let Pe=0;Pe<G.locationSize;Pe++)E(G.location+Pe,Te/G.locationSize,de,he,K*Ce,(qe+Te/G.locationSize*Pe)*Ce,Be)}else{if(Z.isInstancedBufferAttribute){for(let $=0;$<G.locationSize;$++)g(G.location+$,Z.meshPerAttribute);D.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let $=0;$<G.locationSize;$++)x(G.location+$);i.bindBuffer(i.ARRAY_BUFFER,Q);for(let $=0;$<G.locationSize;$++)E(G.location+$,Te/G.locationSize,de,he,Te*Ce,Te/G.locationSize*$*Ce,Be)}}else if(W!==void 0){let he=W[J];if(he!==void 0)switch(he.length){case 2:i.vertexAttrib2fv(G.location,he);break;case 3:i.vertexAttrib3fv(G.location,he);break;case 4:i.vertexAttrib4fv(G.location,he);break;default:i.vertexAttrib1fv(G.location,he)}}}}b()}function A(){I();for(let D in n){let O=n[D];for(let N in O){let B=O[N];for(let k in B){let X=B[k];for(let W in X)h(X[W].object),delete X[W];delete B[k]}}delete n[D]}}function T(D){if(n[D.id]===void 0)return;let O=n[D.id];for(let N in O){let B=O[N];for(let k in B){let X=B[k];for(let W in X)h(X[W].object),delete X[W];delete B[k]}}delete n[D.id]}function _(D){for(let O in n){let N=n[O];for(let B in N){let k=N[B];if(k[D.id]===void 0)continue;let X=k[D.id];for(let W in X)h(X[W].object),delete X[W];delete k[D.id]}}}function v(D){for(let O in n){let N=n[O],B=D.isInstancedMesh===!0?D.id:0,k=N[B];if(k!==void 0){for(let X in k){let W=k[X];for(let J in W)h(W[J].object),delete W[J];delete k[X]}delete N[B],Object.keys(N).length===0&&delete n[O]}}}function I(){R(),a=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:R,dispose:A,releaseStatesOfGeometry:T,releaseStatesOfObject:v,releaseStatesOfProgram:_,initAttributes:y,enableAttribute:x,disableUnusedAttributes:b}}function Yy(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Ky(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==Xn&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let v=_===kn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==Pn&&_!==mn&&!v&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(ke("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&ke("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&ke("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),x=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),E=i.getParameter(i.MAX_VARYING_VECTORS),w=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=i.getParameter(i.MAX_SAMPLES),T=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:y,maxCubemapSize:x,maxAttributes:g,maxVertexUniforms:b,maxVaryings:E,maxFragmentUniforms:w,maxSamples:A,samples:T}}function $y(i){let e=this,t=null,n=0,s=!1,r=!1,a=new On,o=new Qe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let p=u.clippingPlanes,y=u.clipIntersection,x=u.clipShadows,g=i.get(u);if(!s||p===null||p.length===0||r&&!x)r?h(null):c();else{let b=r?0:n,E=b*4,w=g.clippingState||null;l.value=w,w=h(p,d,E,f);for(let A=0;A!==E;++A)w[A]=t[A];g.clippingState=w,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,p){let y=u!==null?u.length:0,x=null;if(y!==0){if(x=l.value,p!==!0||x===null){let g=f+y*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(x===null||x.length<g)&&(x=new Float32Array(g));for(let E=0,w=f;E!==y;++E,w+=4)a.copy(u[E]).applyMatrix4(b,o),a.normal.toArray(x,w),x[w+3]=a.constant}l.value=x,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,x}}var sm=256,Zy=3,Jy=20,wm=256,Tm=16,jy=3,Qy=new P,ev=new ze,Ec=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new wc(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=Qy}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,y=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(e.background=l.getClearColor(ev));let x=new Lr(n,s,h);return x.position.copy(o),x.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,e.background=y,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(sm,ja(e))}_fromTexture(e,t){e.mapping===qi||e.mapping===as?this._setSize(e.image.length===0?sm:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Tc(e,!1,!1),n=Math.log2(e)-Zy;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Tc(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=tv(),this._integrationMaterial=nv());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Tm);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-jy)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(wm*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=iv());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}};function tv(){return Br("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${wm}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function nv(){return Br("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Tm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function iv(){return Br("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Jy}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function sv(i){let e=new WeakMap,t=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Ga||f===Va)if(e.has(d)){let p=e.get(d).texture;return o(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let y=new no(p.height);return y.fromEquirectangularTexture(i,d),e.set(d,y),d.addEventListener("dispose",c),o(y.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===Ga||f===Va,y=f===qi||f===as;if(p||y){let x=t.get(d),g=x!==void 0?x.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new Ec(i)),x=p?n.fromEquirectangular(d,x):n.fromCubemap(d,x),x.texture.pmremVersion=d.pmremVersion,t.set(d,x),x.texture;if(x!==void 0)return x.texture;{let b=d.image;return p&&b&&b.height>0||y&&b&&l(b)?(n===null&&(n=new Ec(i)),x=p?n.fromEquirectangular(d):n.fromCubemap(d),x.texture.pmremVersion=d.pmremVersion,t.set(d,x),d.addEventListener("dispose",h),x.texture):null}}}return d}function o(d,f){return f===Ga?d.mapping=qi:f===Va&&(d.mapping=as),d}function l(d){let f=0,p=6;for(let y=0;y<p;y++)d[y]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function rv(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Wn("WebGLRenderer: "+n+" extension not supported."),s}}}function av(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let x in p.attributes)e.remove(p.attributes[x]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let y=r.get(p);y&&(e.remove(y),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,y){return s[y.id]!==void 0||(y.addEventListener("dispose",o),s[y.id]=new WeakRef(y),a.register(y,y.id,y),t.memory.geometries++),y}function h(p){let y=p.attributes;for(let x in y)e.update(y[x],i.ARRAY_BUFFER)}function u(p){let y=p.index,x=p.attributes.position,g=0;if(x===void 0)return;let b=y!==null?y.count:x.count-1,E=x.count>=65535?br:vr,w=new E(Math.ceil(b/3)*6,1),A=w.array;if(y!==null){let _=y.array;g=y.version;for(let v=0,I=0;v<b;v+=3){let R=_[v+0],D=_[v+1],O=_[v+2];A[I++]=R,A[I++]=D,A[I++]=D,A[I++]=O,A[I++]=O,A[I++]=R}}else{g=x.version;for(let _=0,v=0;_<b;_+=3){let I=_+0,R=_+1,D=_+2;A[v++]=I,A[v++]=R,A[v++]=R,A[v++]=D,A[v++]=D,A[v++]=I}}w.version=g;let T=r.get(p);T&&e.remove(T),r.set(p,w)}function d(p){let y=r.get(p);if(y){let x=p.index;x!==null&&y.version<x.version&&u(p)}else u(p);return r.get(p)}function f(){for(let p in s){let y=s[p].deref();y!==void 0&&l(y)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function ov(i,e,t){let n;function s(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){i.drawElements(n,d,r,u*a),t.update(d,n,1)}function c(u,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,u*a,f),t.update(d,n,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let y=0;for(let x=0;x<f;x++)y+=d[x];t.update(y,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function lv(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Ke("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function cv(i,e,t){let n=new WeakMap,s=new gt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let I=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",I)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,x=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],E=0;f===!0&&(E=1),p===!0&&(E=2),y===!0&&(E=3);let w=o.attributes.position.count*E,A=1;w>e.maxTextureSize&&(A=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let T=new Float32Array(w*A*4*u),_=new ua(T,w,A,u);_.type=mn,_.needsUpdate=!0;let v=E*4;for(let R=0;R<u;R++){let D=x[R],O=g[R],N=b[R],B=w*A*4*R;for(let k=0;k<D.count;k++){let X=k*v;f===!0&&(s.fromBufferAttribute(D,k),T[B+X+0]=s.x,T[B+X+1]=s.y,T[B+X+2]=s.z,T[B+X+3]=0),p===!0&&(s.fromBufferAttribute(O,k),T[B+X+4]=s.x,T[B+X+5]=s.y,T[B+X+6]=s.z,T[B+X+7]=0),y===!0&&(s.fromBufferAttribute(N,k),T[B+X+8]=s.x,T[B+X+9]=s.y,T[B+X+10]=s.z,T[B+X+11]=N.itemSize===4?s.w:1)}}d={count:u,texture:_,size:new me(w,A)},n.set(o,d),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function hv(i,e,t,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var uv={[au]:"LINEAR_TONE_MAPPING",[ou]:"REINHARD_TONE_MAPPING",[lu]:"CINEON_TONE_MAPPING",[cu]:"ACES_FILMIC_TONE_MAPPING",[uu]:"AGX_TONE_MAPPING",[Ha]:"NEUTRAL_TONE_MAPPING",[hu]:"CUSTOM_TONE_MAPPING"};function dv(i,e,t,n,s,r){let a=new Sn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Ft;h.setAttribute("position",new Tt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Tt([0,2,0,0,2,0],2));let u=new Ml({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new lt(h,u),f=new Us(-1,1,1,-1,0,1),p=null,y=null,x=!1,g,b=null,E=[],w=!1,A=performance.now();this.setSize=function(T,_){a.setSize(T,_),o!==null&&o.setSize(T,_),l!==null&&l.setSize(T,_);for(let v=0;v<E.length;v++){let I=E[v];I.setSize&&I.setSize(T,_)}},this.setEffects=function(T){E=T,w=E.length>0&&E[0].isRenderPass===!0;let _=a.width,v=a.height;E.length>0&&o===null&&(o=new Sn(_,v,{type:kn,depthBuffer:!1,stencilBuffer:!1}),l=new Sn(_,v,{type:kn,depthBuffer:!1,stencilBuffer:!1}));let I=s===!0&&E.some(R=>R.needsDepthTexture===!0);I!==(a.depthTexture!==null)&&(I===!0&&c===null&&(c=new ki(_,v),r===!0&&(c.format=yi,c.type=ks)),a.dispose(),a.depthTexture=I?c:null,a.resolveDepthBuffer=I,a.storeMultisampledDepthBuffer=I);for(let R=0;R<E.length;R++){let D=E[R];D.setSize&&D.setSize(_,v),I&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(c)}},this.begin=function(T,_){if(x||T.toneMapping===xi&&E.length===0)return!1;if(b=_,_!==null){let v=_.width,I=_.height;(a.width!==v||a.height!==I)&&this.setSize(v,I)}return w===!1&&T.setRenderTarget(a),g=T.toneMapping,T.toneMapping=xi,!0},this.hasRenderPass=function(){return w},this.end=function(T){T.toneMapping=g,x=!0;let _=performance.now(),v=(_-A)/1e3;A=_;let I=a,R=o;for(let D=0;D<E.length;D++){let O=E[D];O.enabled!==!1&&(O.render(T,R,I,v),O.needsSwap!==!1&&(I=R,R=R===o?l:o))}if(p!==T.outputColorSpace||y!==T.toneMapping){p=T.outputColorSpace,y=T.toneMapping,u.defines={},ot.getTransfer(p)===St&&(u.defines.SRGB_TRANSFER="");let D=uv[y];D&&(u.defines[D]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=I.texture,T.setRenderTarget(b),T.render(d,f),b=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Em=new Jt,Am=new ki(1,1),Rm=new va(1),Cm=new ua,Im=new dl,Pm=new ya,rm=[],am=[],om=new Float32Array(16),lm=new Float32Array(9),cm=new Float32Array(4);function kr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=rm[s];if(r===void 0&&(r=new Float32Array(s),rm[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function jt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Qt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Rc(i,e){let t=am[e];t===void 0&&(t=new Int32Array(e),am[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function fv(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function pv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(jt(t,e))return;i.uniform2fv(this.addr,e),Qt(t,e)}}function mv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(jt(t,e))return;i.uniform3fv(this.addr,e),Qt(t,e)}}function gv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(jt(t,e))return;i.uniform4fv(this.addr,e),Qt(t,e)}}function xv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(jt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Qt(t,e)}else{if(jt(t,n))return;cm.set(n),i.uniformMatrix2fv(this.addr,!1,cm),Qt(t,n)}}function _v(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(jt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Qt(t,e)}else{if(jt(t,n))return;lm.set(n),i.uniformMatrix3fv(this.addr,!1,lm),Qt(t,n)}}function yv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(jt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Qt(t,e)}else{if(jt(t,n))return;om.set(n),i.uniformMatrix4fv(this.addr,!1,om),Qt(t,n)}}function vv(i,e){let t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function bv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(jt(t,e))return;i.uniform2iv(this.addr,e),Qt(t,e)}}function Mv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(jt(t,e))return;i.uniform3iv(this.addr,e),Qt(t,e)}}function Sv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(jt(t,e))return;i.uniform4iv(this.addr,e),Qt(t,e)}}function wv(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Tv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(jt(t,e))return;i.uniform2uiv(this.addr,e),Qt(t,e)}}function Ev(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(jt(t,e))return;i.uniform3uiv(this.addr,e),Qt(t,e)}}function Av(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(jt(t,e))return;i.uniform4uiv(this.addr,e),Qt(t,e)}}function Cc(i){return i.version===0&&(i.compareFunction=Mu,i.needsUpdate=!0),i}function Rv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Cc(Am):r=Em,t.setTexture2D(e||r,s)}function Cv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Im,s)}function Iv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Cc(Rm):r=Pm,t.setTextureCube(e||r,s)}function Pv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Cm,s)}function Lv(i){switch(i){case 5126:return fv;case 35664:return pv;case 35665:return mv;case 35666:return gv;case 35674:return xv;case 35675:return _v;case 35676:return yv;case 5124:case 35670:return vv;case 35667:case 35671:return bv;case 35668:case 35672:return Mv;case 35669:case 35673:return Sv;case 5125:return wv;case 36294:return Tv;case 36295:return Ev;case 36296:return Av;case 35678:case 36198:case 36298:case 36306:case 35682:return Rv;case 35679:case 36299:case 36307:return Cv;case 35680:case 36300:case 36308:case 36293:return Iv;case 36289:case 36303:case 36311:case 36292:return Pv}}function Nv(i,e){i.uniform1fv(this.addr,e)}function Dv(i,e){let t=kr(e,this.size,2);i.uniform2fv(this.addr,t)}function Uv(i,e){let t=kr(e,this.size,3);i.uniform3fv(this.addr,t)}function Fv(i,e){let t=kr(e,this.size,4);i.uniform4fv(this.addr,t)}function Ov(i,e){let t=kr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Bv(i,e){let t=kr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function kv(i,e){let t=kr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function zv(i,e){i.uniform1iv(this.addr,e)}function Hv(i,e){i.uniform2iv(this.addr,e)}function Gv(i,e){i.uniform3iv(this.addr,e)}function Vv(i,e){i.uniform4iv(this.addr,e)}function Wv(i,e){i.uniform1uiv(this.addr,e)}function qv(i,e){i.uniform2uiv(this.addr,e)}function Xv(i,e){i.uniform3uiv(this.addr,e)}function Yv(i,e){i.uniform4uiv(this.addr,e)}function Kv(i,e,t){let n=this.cache,s=e.length,r=Rc(t,s);jt(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Cc(Am):a=Em;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function $v(i,e,t){let n=this.cache,s=e.length,r=Rc(t,s);jt(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Im,r[a])}function Zv(i,e,t){let n=this.cache,s=e.length,r=Rc(t,s);jt(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Cc(Rm):a=Pm;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function Jv(i,e,t){let n=this.cache,s=e.length,r=Rc(t,s);jt(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Cm,r[a])}function jv(i){switch(i){case 5126:return Nv;case 35664:return Dv;case 35665:return Uv;case 35666:return Fv;case 35674:return Ov;case 35675:return Bv;case 35676:return kv;case 5124:case 35670:return zv;case 35667:case 35671:return Hv;case 35668:case 35672:return Gv;case 35669:case 35673:return Vv;case 5125:return Wv;case 36294:return qv;case 36295:return Xv;case 36296:return Yv;case 35678:case 36198:case 36298:case 36306:case 35682:return Kv;case 35679:case 36299:case 36307:return $v;case 35680:case 36300:case 36308:case 36293:return Zv;case 36289:case 36303:case 36311:case 36292:return Jv}}var Hu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Lv(t.type)}},Gu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=jv(t.type)}},Vu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Bu=/(\w+)(\])?(\[|\.)?/g;function hm(i,e){i.seq.push(e),i.map[e.id]=e}function Qv(i,e,t){let n=i.name,s=n.length;for(Bu.lastIndex=0;;){let r=Bu.exec(n),a=Bu.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){hm(t,c===void 0?new Hu(o,i,e):new Gu(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new Vu(o),hm(t,u)),t=u}}}var Or=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);Qv(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function um(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var eb=37297,tb=0;function nb(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var dm=new Qe;function ib(i){ot._getMatrix(dm,ot.workingColorSpace,i);let e=`mat3( ${dm.elements.map(t=>t.toFixed(4))} )`;switch(ot.getTransfer(i)){case ca:return[e,"LinearTransferOETF"];case St:return[e,"sRGBTransferOETF"];default:return ke("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function fm(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+nb(i.getShaderSource(e),o)}else return r}function sb(i,e){let t=ib(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var rb={[au]:"Linear",[ou]:"Reinhard",[lu]:"Cineon",[cu]:"ACESFilmic",[uu]:"AgX",[Ha]:"Neutral",[hu]:"Custom"};function ab(i,e){let t=rb[e];return t===void 0?(ke("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Sc=new P;function ob(){ot.getLuminanceCoefficients(Sc);let i=Sc.x.toFixed(4),e=Sc.y.toFixed(4),t=Sc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function lb(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(to).join(`
`)}function cb(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function hb(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function to(i){return i!==""}function pm(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function mm(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var ub=/^[ \t]*#include +<([\w\d./]+)>/gm;function Wu(i){return i.replace(ub,db)}function db(i,e){let t=at[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Wu(t)}var fb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function gm(i){return i.replace(fb,pb)}function pb(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function xm(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var mb={[ka]:"SHADOWMAP_TYPE_PCF",[Nr]:"SHADOWMAP_TYPE_VSM"};function gb(i){return mb[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var xb={[as]:"ENVMAP_MODE_REFRACTION"};function _b(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":xb[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var yb={[ru]:"ENVMAP_BLENDING_MULTIPLY",[Lp]:"ENVMAP_BLENDING_MIX",[Np]:"ENVMAP_BLENDING_ADD"};function vb(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":yb[i.combine]||"ENVMAP_BLENDING_NONE"}function bb(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=gb(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=_b(t),u=vb(t),d=lb(t),f=cb(r),p=s.createProgram(),y,x,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(to).join(`
`),y.length>0&&(y+=`
`),x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(to).join(`
`),x.length>0&&(x+=`
`)):(y=[xm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(to).join(`
`),x=[xm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==xi?"#define TONE_MAPPING":"",t.toneMapping!==xi?at.tonemapping_pars_fragment:"",t.toneMapping!==xi?ab("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",at.colorspace_pars_fragment,sb("linearToOutputTexel",t.outputColorSpace),ob(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(to).join(`
`)),a=Wu(a),a=pm(a,t),a=mm(a,t),o=Wu(o),o=pm(o,t),o=mm(o,t),a=gm(a),o=gm(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,y=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,x=["#define varying in",t.glslVersion===wu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===wu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);let b=g+y+a,E=g+x+o,w=um(s,s.VERTEX_SHADER,b),A=um(s,s.FRAGMENT_SHADER,E);s.attachShader(p,w),s.attachShader(p,A),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function T(R){if(i.debug.checkShaderErrors){let D=s.getProgramInfoLog(p)||"",O=s.getShaderInfoLog(w)||"",N=s.getShaderInfoLog(A)||"",B=D.trim(),k=O.trim(),X=N.trim(),W=!0,J=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(W=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,w,A);else{let G=fm(s,w,"vertex"),Z=fm(s,A,"fragment");Ke("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+B+`
`+G+`
`+Z)}else B!==""?ke("WebGLProgram: Program Info Log:",B):(k===""||X==="")&&(J=!1);J&&(R.diagnostics={runnable:W,programLog:B,vertexShader:{log:k,prefix:y},fragmentShader:{log:X,prefix:x}})}s.deleteShader(w),s.deleteShader(A),_=new Or(s,p),v=hb(s,p)}let _;this.getUniforms=function(){return _===void 0&&T(this),_};let v;this.getAttributes=function(){return v===void 0&&T(this),v};let I=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(p,eb)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=tb++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=w,this.fragmentShader=A,this}var Mb=0,qu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Xu(e),t.set(e,n)),n}},Xu=class{constructor(e){this.id=Mb++,this.code=e,this.usedTimes=0}};function Sb(i){return i===os||i===$a||i===Za}function wb(i,e,t,n,s,r){let a=new da,o=new qu,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,v,I,R,D,O){let N=R.fog,B=D.geometry,k=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?R.environment:null,X=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,W=e.get(_.envMap||k,X),J=d[_.type],G=n.precision;_.precision!==null&&(G=n.getMaxPrecision(_.precision),G!==_.precision&&ke("WebGLProgram.getParameters:",_.precision,"not supported, using",G,"instead."));let Z=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,he=Z!==void 0?Z.length:0,Te=0;B.morphAttributes.position!==void 0&&(Te=1),B.morphAttributes.normal!==void 0&&(Te=2),B.morphAttributes.color!==void 0&&(Te=3);let Ye,Q,de,Ce;if(J){let Ae=bi[J];Ye=Ae.vertexShader,Q=Ae.fragmentShader}else{Ye=_.vertexShader,Q=_.fragmentShader;let Ae=o.getVertexShaderStage(_),st=o.getFragmentShaderStage(_);o.update(_,Ae,st),de=Ae.id,Ce=st.id}let Be=i.getRenderTarget(),$=i.state.buffers.depth.getReversed(),K=D.isInstancedMesh===!0,qe=D.isBatchedMesh===!0,Pe=!!_.map,We=!!_.matcap,tt=!!W,ie=tt&&W.isPMREMTexture===!0,j=!!_.aoMap,re=!!_.lightMap,Se=!!_.bumpMap&&_.wireframe===!1,be=!!_.normalMap,nt=!!_.displacementMap,He=!!_.emissiveMap,ut=!!_.metalnessMap,pt=!!_.roughnessMap,vt=_.anisotropy>0,F=_.clearcoat>0,Xt=_.diffuseRoughness>0,dt=_.dispersion>0,Et=_.retroreflectivity>0,fe=_.iridescence>0,Gt=_.sheen>0,Xe=_.transmission>0,je=vt&&!!_.anisotropyMap,C=F&&!!_.clearcoatMap,M=F&&!!_.clearcoatNormalMap,z=F&&!!_.clearcoatRoughnessMap,oe=Xt&&!!_.diffuseRoughnessMap,se=fe&&!!_.iridescenceMap,pe=fe&&!!_.iridescenceThicknessMap,_e=Gt&&!!_.sheenColorMap,te=Gt&&!!_.sheenRoughnessMap,ne=!!_.specularMap,ge=!!_.specularColorMap,Le=!!_.specularIntensityMap,L=Xe&&!!_.transmissionMap,ee=Xe&&!!_.thicknessMap,le=!!_.gradientMap,ue=!!_.alphaMap,Me=_.alphaTest>0,Ee=!!_.alphaHash,Ze=!!_.extensions,ce=xi;_.toneMapped&&(Be===null||Be.isXRRenderTarget===!0)&&(ce=i.toneMapping);let it=ie?W.isCompressedCubeTexture?W.image[0].mipmaps:W.mipmaps:null,Oe={shaderID:J,shaderType:_.type,shaderName:_.name,vertexShader:Ye,fragmentShader:Q,defines:_.defines,customVertexShaderID:de,customFragmentShaderID:Ce,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:G,batching:qe,batchingColor:qe&&D._colorsTexture!==null,instancing:K,instancingColor:K&&D.instanceColor!==null,instancingMorph:K&&D.morphTexture!==null,outputColorSpace:Be===null?i.outputColorSpace:Be.isXRRenderTarget===!0?Be.texture.colorSpace:ot.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Pe,matcap:We,envMap:tt,envMapMode:tt&&W.mapping,envMapPMREM:ie,envMapMaxLod:ie?it.length-1:null,envMapSize:ie?it[0].width:null,aoMap:j,lightMap:re,bumpMap:Se,normalMap:be,displacementMap:nt,emissiveMap:He,normalMapObjectSpace:be&&_.normalMapType===Op,normalMapTangentSpace:be&&_.normalMapType===yc,packedNormalMap:be&&_.normalMapType===yc&&Sb(_.normalMap.format),metalnessMap:ut,roughnessMap:pt,anisotropy:vt,anisotropyMap:je,clearcoat:F,clearcoatMap:C,clearcoatNormalMap:M,clearcoatRoughnessMap:z,diffuseRoughness:Xt,diffuseRoughnessMap:oe,dispersion:dt,retroreflection:Et,iridescence:fe,iridescenceMap:se,iridescenceThicknessMap:pe,sheen:Gt,sheenColorMap:_e,sheenRoughnessMap:te,specularMap:ne,specularColorMap:ge,specularIntensityMap:Le,transmission:Xe,transmissionMap:L,thicknessMap:ee,gradientMap:le,opaque:_.transparent===!1&&_.blending===rs&&_.alphaToCoverage===!1,alphaMap:ue,alphaTest:Me,alphaHash:Ee,combine:_.combine,mapUv:Pe&&f(_.map.channel),aoMapUv:j&&f(_.aoMap.channel),lightMapUv:re&&f(_.lightMap.channel),bumpMapUv:Se&&f(_.bumpMap.channel),normalMapUv:be&&f(_.normalMap.channel),displacementMapUv:nt&&f(_.displacementMap.channel),emissiveMapUv:He&&f(_.emissiveMap.channel),metalnessMapUv:ut&&f(_.metalnessMap.channel),roughnessMapUv:pt&&f(_.roughnessMap.channel),anisotropyMapUv:je&&f(_.anisotropyMap.channel),clearcoatMapUv:C&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:M&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:oe&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:se&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:pe&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:_e&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:te&&f(_.sheenRoughnessMap.channel),specularMapUv:ne&&f(_.specularMap.channel),specularColorMapUv:ge&&f(_.specularColorMap.channel),specularIntensityMapUv:Le&&f(_.specularIntensityMap.channel),transmissionMapUv:L&&f(_.transmissionMap.channel),thicknessMapUv:ee&&f(_.thicknessMap.channel),alphaMapUv:ue&&f(_.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(be||vt),vertexNormals:!!B.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!B.attributes.uv&&(Pe||ue),fog:!!N,useFog:_.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||B.attributes.normal===void 0&&be===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:$,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:B.attributes.position!==void 0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:he,morphTextureStride:Te,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbeGrids:O.filter(Ae=>Ae.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:ce,decodeVideoTexture:Pe&&_.map.isVideoTexture===!0&&ot.getTransfer(_.map.colorSpace)===St,decodeVideoTextureEmissive:He&&_.emissiveMap.isVideoTexture===!0&&ot.getTransfer(_.emissiveMap.colorSpace)===St,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===pn,flipSided:_.side===rn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Ze&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ze&&_.extensions.multiDraw===!0||qe)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Oe.vertexUv1s=l.has(1),Oe.vertexUv2s=l.has(2),Oe.vertexUv3s=l.has(3),l.clear(),Oe}function y(_){let v=[];if(_.shaderID?v.push(_.shaderID):(v.push(_.customVertexShaderID),v.push(_.customFragmentShaderID)),_.defines!==void 0)for(let I in _.defines)v.push(I),v.push(_.defines[I]);return _.isRawShaderMaterial===!1&&(x(v,_),g(v,_)),v.push(_.customProgramCacheKey),v.join()}function x(_,v){_.push(v.precision),_.push(v.outputColorSpace),_.push(v.envMapMode),_.push(v.envMapPMREM),_.push(v.envMapMaxLod),_.push(v.envMapSize),_.push(v.mapUv),_.push(v.alphaMapUv),_.push(v.lightMapUv),_.push(v.aoMapUv),_.push(v.bumpMapUv),_.push(v.normalMapUv),_.push(v.displacementMapUv),_.push(v.emissiveMapUv),_.push(v.metalnessMapUv),_.push(v.roughnessMapUv),_.push(v.anisotropyMapUv),_.push(v.clearcoatMapUv),_.push(v.clearcoatNormalMapUv),_.push(v.clearcoatRoughnessMapUv),_.push(v.diffuseRoughnessMapUv),_.push(v.iridescenceMapUv),_.push(v.iridescenceThicknessMapUv),_.push(v.sheenColorMapUv),_.push(v.sheenRoughnessMapUv),_.push(v.specularMapUv),_.push(v.specularColorMapUv),_.push(v.specularIntensityMapUv),_.push(v.transmissionMapUv),_.push(v.thicknessMapUv),_.push(v.combine),_.push(v.fogExp2),_.push(v.sizeAttenuation),_.push(v.morphTargetsCount),_.push(v.numSunLights),_.push(v.numDirLights),_.push(v.numPointLights),_.push(v.numSpotLights),_.push(v.numSpotLightMaps),_.push(v.numHemiLights),_.push(v.numRectAreaLights),_.push(v.numSunLightShadows),_.push(v.numDirLightShadows),_.push(v.numPointLightShadows),_.push(v.numSpotLightShadows),_.push(v.numSpotLightShadowsWithMaps),_.push(v.numLightProbeGrids),_.push(v.shadowMapType),_.push(v.toneMapping),_.push(v.numClippingPlanes),_.push(v.numClipIntersection),_.push(v.depthPacking)}function g(_,v){a.disableAll(),v.instancing&&a.enable(0),v.instancingColor&&a.enable(1),v.instancingMorph&&a.enable(2),v.matcap&&a.enable(3),v.envMap&&a.enable(4),v.normalMapObjectSpace&&a.enable(5),v.normalMapTangentSpace&&a.enable(6),v.clearcoat&&a.enable(7),v.iridescence&&a.enable(8),v.alphaTest&&a.enable(9),v.vertexColors&&a.enable(10),v.vertexAlphas&&a.enable(11),v.vertexUv1s&&a.enable(12),v.vertexUv2s&&a.enable(13),v.vertexUv3s&&a.enable(14),v.vertexTangents&&a.enable(15),v.anisotropy&&a.enable(16),v.alphaHash&&a.enable(17),v.batching&&a.enable(18),v.dispersion&&a.enable(19),v.retroreflection&&a.enable(24),v.diffuseRoughness&&a.enable(25),v.batchingColor&&a.enable(20),v.gradientMap&&a.enable(21),v.packedNormalMap&&a.enable(22),v.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reversedDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),v.numLightProbeGrids>0&&a.enable(22),v.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function b(_){let v=d[_.type],I;if(v){let R=bi[v];I=Qa.clone(R.uniforms)}else I=_.uniforms;return I}function E(_,v){let I=h.get(v);return I!==void 0?++I.usedTimes:(I=new bb(i,v,_,s),c.push(I),h.set(v,I)),I}function w(_){if(--_.usedTimes===0){let v=c.indexOf(_);c[v]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function A(_){o.remove(_)}function T(){o.dispose()}return{getParameters:p,getProgramCacheKey:y,getUniforms:b,acquireProgram:E,releaseProgram:w,releaseShaderCache:A,programs:c,dispose:T}}function Tb(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Eb(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function _m(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function ym(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,y,x,g){let b=i[e];return b===void 0?(b={id:d.id,object:d,geometry:f,material:p,materialVariant:a(d),groupOrder:y,renderOrder:d.renderOrder,z:x,group:g},i[e]=b):(b.id=d.id,b.object=d,b.geometry=f,b.material=p,b.materialVariant=a(d),b.groupOrder=y,b.renderOrder=d.renderOrder,b.z=x,b.group=g),e++,b}function l(d,f,p,y,x,g,b){b.reversedDepth===!0&&(x=-x);let E=o(d,f,p,y,x,g);p.transmission>0?n.push(E):p.transparent===!0?s.push(E):t.push(E)}function c(d,f,p,y,x,g){let b=o(d,f,p,y,x,g);p.transmission>0?n.unshift(b):p.transparent===!0?s.unshift(b):t.unshift(b)}function h(d,f){t.length>1&&t.sort(d||Eb),n.length>1&&n.sort(f||_m),s.length>1&&s.sort(f||_m)}function u(){for(let d=e,f=i.length;d<f;d++){let p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function Ab(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new ym,i.set(n,[a])):s>=r.length?(a=new ym,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Rb(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new P,color:new ze};break;case"SpotLight":t={position:new P,direction:new P,color:new ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new P,color:new ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new P,skyColor:new ze,groundColor:new ze};break;case"RectAreaLight":t={color:new ze,position:new P,halfWidth:new P,halfHeight:new P};break}return i[e.id]=t,t}}}function Cb(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new me};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new me};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new me,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Ib=0;function Pb(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Lb(i){let e=new Rb,t=Cb(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new P,r=new $e,a=new $e;function o(c){let h=0,u=0,d=0,f=0,p=0,y=0,x=0,g=0,b=0,E=0,w=0,A=0,T=0,_=0,v=0,I=0;c.sort(Pb);for(let D=0,O=c.length;D<O;D++){let N=c[D],B=N.color,k=N.intensity,X=N.distance,W=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===os?W=N.shadow.map.texture:W=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)h+=B.r*k,u+=B.g*k,d+=B.b*k;else if(N.isSunLight){let J=e.get(N);if(J.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let G=N.shadow,Z=t.get(N);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize.copy(G.mapSize).multiply(G.getFrameExtents()),n.sunShadow[p]=Z,n.sunShadowMap[p]=W;let he=G.getViewportCount();for(let Te=0;Te<he;Te++)n.sunShadowMatrix[y+Te]=G.getMatrix(Te),n.sunShadowCascade[y+Te]=G._cascadeData[Te];y+=he,p++}n.sun[f]=J,f++}else if(N.isDirectionalLight){let J=e.get(N);if(J.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let G=N.shadow,Z=t.get(N);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize=G.mapSize,n.directionalShadow[x]=Z,n.directionalShadowMap[x]=W,n.directionalShadowMatrix[x]=N.shadow.matrix,A++}n.directional[x]=J,x++}else if(N.isSpotLight){let J=e.get(N);J.position.setFromMatrixPosition(N.matrixWorld),J.color.copy(B).multiplyScalar(k),J.distance=X,J.coneCos=Math.cos(N.angle),J.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),J.decay=N.decay,n.spot[b]=J;let G=N.shadow;if(N.map&&(n.spotLightMap[v]=N.map,v++,G.updateMatrices(N),N.castShadow&&I++),n.spotLightMatrix[b]=G.matrix,N.castShadow){let Z=t.get(N);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize=G.mapSize,n.spotShadow[b]=Z,n.spotShadowMap[b]=W,_++}b++}else if(N.isRectAreaLight){let J=e.get(N);J.color.copy(B).multiplyScalar(k),J.halfWidth.set(N.width*.5,0,0),J.halfHeight.set(0,N.height*.5,0),n.rectArea[E]=J,E++}else if(N.isPointLight){let J=e.get(N);if(J.color.copy(N.color).multiplyScalar(N.intensity),J.distance=N.distance,J.decay=N.decay,N.castShadow){let G=N.shadow,Z=t.get(N);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize=G.mapSize,Z.shadowCameraNear=G.camera.near,Z.shadowCameraFar=G.camera.far,n.pointShadow[g]=Z,n.pointShadowMap[g]=W,n.pointShadowMatrix[g]=N.shadow.matrix,T++}n.point[g]=J,g++}else if(N.isHemisphereLight){let J=e.get(N);J.skyColor.copy(N.color).multiplyScalar(k),J.groundColor.copy(N.groundColor).multiplyScalar(k),n.hemi[w]=J,w++}}E>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=we.LTC_FLOAT_1,n.rectAreaLTC2=we.LTC_FLOAT_2):(n.rectAreaLTC1=we.LTC_HALF_1,n.rectAreaLTC2=we.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let R=n.hash;(R.sunLength!==f||R.directionalLength!==x||R.pointLength!==g||R.spotLength!==b||R.rectAreaLength!==E||R.hemiLength!==w||R.numSunShadows!==p||R.numDirectionalShadows!==A||R.numPointShadows!==T||R.numSpotShadows!==_||R.numSpotMaps!==v)&&(n.sun.length=f,n.directional.length=x,n.spot.length=b,n.rectArea.length=E,n.point.length=g,n.hemi.length=w,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.directionalShadowMatrix.length=A,n.pointShadow.length=T,n.pointShadowMap.length=T,n.pointShadowMatrix.length=T,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+v-I,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=I,R.sunLength=f,R.directionalLength=x,R.pointLength=g,R.spotLength=b,R.rectAreaLength=E,R.hemiLength=w,R.numSunShadows=p,R.numDirectionalShadows=A,R.numPointShadows=T,R.numSpotShadows=_,R.numSpotMaps=v,n.version=Ib++)}function l(c,h){let u=0,d=0,f=0,p=0,y=0,x=0,g=h.matrixWorldInverse;for(let b=0,E=c.length;b<E;b++){let w=c[b];if(w.isSunLight){let A=n.sun[u];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(g),u++}else if(w.isDirectionalLight){let A=n.directional[d];A.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(g),d++}else if(w.isSpotLight){let A=n.spot[p];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(g),A.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(g),p++}else if(w.isRectAreaLight){let A=n.rectArea[y];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(g),a.identity(),r.copy(w.matrixWorld),r.premultiply(g),a.extractRotation(r),A.halfWidth.set(w.width*.5,0,0),A.halfHeight.set(0,w.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),y++}else if(w.isPointLight){let A=n.point[f];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(g),f++}else if(w.isHemisphereLight){let A=n.hemi[x];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(g),x++}}}return{setup:o,setupView:l,state:n}}function vm(i){let e=new Lb(i),t=[],n=[],s=[];function r(u){h.camera=u,t.length=0,n.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):t.push(u)}function o(u){n.push(u)}function l(){e.setup(t),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Nb(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new vm(i),e.set(s,[o])):r>=a.length?(o=new vm(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var Db=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ub=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Fb=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],Ob=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],bm=new $e,eo=new P,ku=new P;function Bb(i,e,t){let n=new ts,s=new me,r=new me,a=new gt,o=new Sl,l=new wl,c={},h=t.maxTextureSize,u={[qn]:rn,[rn]:qn,[pn]:pn},d=new Tn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new me},radius:{value:4}},vertexShader:Db,fragmentShader:Ub}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new Ft;p.setAttribute("position",new Ut(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new lt(p,d),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ka;let g=this.type;this.render=function(T,_,v){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||T.length===0)return;this.type===Dl&&(ke("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ka);let I=i.getRenderTarget(),R=i.getActiveCubeFace(),D=i.getActiveMipmapLevel(),O=i.state;O.setBlending(Os),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let N=g!==this.type;N&&_.traverse(function(B){B.material&&(Array.isArray(B.material)?B.material.forEach(k=>k.needsUpdate=!0):B.material.needsUpdate=!0)});for(let B=0,k=T.length;B<k;B++){let X=T[B],W=X.shadow;if(W===void 0){ke("WebGLShadowMap:",X,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;s.copy(W.mapSize);let J=W.getFrameExtents();s.multiply(J),r.copy(W.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/J.x),s.x=r.x*J.x,W.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/J.y),s.y=r.y*J.y,W.mapSize.y=r.y));let G=i.state.buffers.depth.getReversed();if(W.camera._reversedDepth=G,W.map===null||N===!0){if(W.map!==null&&(W.map.depthTexture!==null&&(W.map.depthTexture.dispose(),W.map.depthTexture=null),W.map.dispose()),this.type===Nr){if(X.isPointLight){ke("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}W.map=new Sn(s.x,s.y,{format:os,type:kn,minFilter:Zt,magFilter:Zt,generateMipmaps:!1}),W.map.texture.name=X.name+".shadowMap",W.map.depthTexture=new ki(s.x,s.y,mn),W.map.depthTexture.name=X.name+".shadowMapDepth",W.map.depthTexture.format=fi,W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=It,W.map.depthTexture.magFilter=It}else X.isPointLight?(W.map=new no(s.x),W.map.depthTexture=new va(s.x,ii)):(W.map=new Sn(s.x,s.y),W.map.depthTexture=new ki(s.x,s.y,ii)),W.map.depthTexture.name=X.name+".shadowMap",W.map.depthTexture.format=fi,this.type===ka?(W.map.depthTexture.compareFunction=G?bu:vu,W.map.depthTexture.minFilter=Zt,W.map.depthTexture.magFilter=Zt):(W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=It,W.map.depthTexture.magFilter=It);W.camera.updateProjectionMatrix()}W.map.isWebGLCubeRenderTarget!==!0&&(W.map.width!==s.x||W.map.height!==s.y)&&W.map.setSize(s.x,s.y);let Z=W.map.isWebGLCubeRenderTarget?6:W.getViewportCount();X.isPointLight!==!0&&W.updateMatrices(X,v);let he=(W.camera.layers.mask&4294967294)!==0?W.camera.layers:v.layers;for(let Te=0;Te<Z;Te++){let Ye=W.getCamera(Te);if(X.isPointLight){let Q=W.camera,de=W.matrix,Ce=X.distance||Q.far;Ce!==Q.far&&(Q.far=Ce,Q.updateProjectionMatrix()),eo.setFromMatrixPosition(X.matrixWorld),Q.position.copy(eo),ku.copy(Q.position),ku.add(Fb[Te]),Q.up.copy(Ob[Te]),Q.lookAt(ku),Q.updateMatrixWorld(),de.makeTranslation(-eo.x,-eo.y,-eo.z),bm.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),W._frustum.setFromProjectionMatrix(bm,Q.coordinateSystem,Q.reversedDepth)}if(W.map.isWebGLCubeRenderTarget)i.setRenderTarget(W.map,Te),i.clear();else{Te===0&&(i.setRenderTarget(W.map),i.clear());let Q=W.getViewport(Te);a.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),O.viewport(a)}n=W.getFrustum(Te),w(_,v,Ye,X,he,this.type)}W.isPointLightShadow!==!0&&this.type===Nr&&b(W,v),W.needsUpdate=!1}g=this.type,x.needsUpdate=!1,i.setRenderTarget(I,R,D)};function b(T,_){let v=e.update(y);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null?T.mapPass=new Sn(s.x,s.y,{format:os,type:kn}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(_,null,v,d,y,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(_,null,v,f,y,null)}function E(T,_,v,I){let R=null,D=v.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(D!==void 0)R=D;else if(R=v.isPointLight===!0?l:o,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let O=R.uuid,N=_.uuid,B=c[O];B===void 0&&(B={},c[O]=B);let k=B[N];k===void 0&&(k=R.clone(),B[N]=k,_.addEventListener("dispose",A)),R=k}if(R.visible=_.visible,R.wireframe=_.wireframe,I===Nr?R.side=_.shadowSide!==null?_.shadowSide:_.side:R.side=_.shadowSide!==null?_.shadowSide:u[_.side],R.alphaMap=_.alphaMap,R.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,R.map=_.map,R.clipShadows=_.clipShadows,R.clippingPlanes=_.clippingPlanes,R.clipIntersection=_.clipIntersection,R.displacementMap=_.displacementMap,R.displacementScale=_.displacementScale,R.displacementBias=_.displacementBias,R.wireframeLinewidth=_.wireframeLinewidth,R.linewidth=_.linewidth,v.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let O=i.properties.get(R);O.light=v}return R}function w(T,_,v,I,R,D){if(T.visible===!1)return;if(T.layers.test(R)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&D===Nr)&&(!T.frustumCulled||T.intersectsFrustum(n))){T.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,T.matrixWorld);let B=e.update(T),k=T.material;if(Array.isArray(k)){let X=B.groups;for(let W=0,J=X.length;W<J;W++){let G=X[W],Z=k[G.materialIndex];if(Z&&Z.visible){let he=E(T,Z,I,D);T.onBeforeShadow(i,T,_,v,B,he,G),i.renderBufferDirect(v,null,B,he,T,G),T.onAfterShadow(i,T,_,v,B,he,G)}}}else if(k.visible){let X=E(T,k,I,D);T.onBeforeShadow(i,T,_,v,B,X,null),i.renderBufferDirect(v,null,B,X,T,null),T.onAfterShadow(i,T,_,v,B,X,null)}}let N=T.children;for(let B=0,k=N.length;B<k;B++)w(N[B],_,v,I,R,D)}function A(T){T.target.removeEventListener("dispose",A);for(let v in c){let I=c[v],R=T.target.uuid;R in I&&(I[R].dispose(),delete I[R])}}}function kb(i,e){function t(){let L=!1,ee=new gt,le=null,ue=new gt(0,0,0,0);return{setMask:function(Me){le!==Me&&!L&&(i.colorMask(Me,Me,Me,Me),le=Me)},setLocked:function(Me){L=Me},setClear:function(Me,Ee,Ze,ce,it){it===!0&&(Me*=ce,Ee*=ce,Ze*=ce),ee.set(Me,Ee,Ze,ce),ue.equals(ee)===!1&&(i.clearColor(Me,Ee,Ze,ce),ue.copy(ee))},reset:function(){L=!1,le=null,ue.set(-1,0,0,0)}}}function n(){let L=!1,ee=!1,le=null,ue=null,Me=null;return{setReversed:function(Ee){if(ee!==Ee){let Ze=e.get("EXT_clip_control");Ee?Ze.clipControlEXT(Ze.LOWER_LEFT_EXT,Ze.ZERO_TO_ONE_EXT):Ze.clipControlEXT(Ze.LOWER_LEFT_EXT,Ze.NEGATIVE_ONE_TO_ONE_EXT),ee=Ee;let ce=Me;Me=null,this.setClear(ce)}},getReversed:function(){return ee},setTest:function(Ee){Ee?$(i.DEPTH_TEST):K(i.DEPTH_TEST)},setMask:function(Ee){le!==Ee&&!L&&(i.depthMask(Ee),le=Ee)},setFunc:function(Ee){if(ee&&(Ee=Yp[Ee]),ue!==Ee){switch(Ee){case il:i.depthFunc(i.NEVER);break;case sl:i.depthFunc(i.ALWAYS);break;case rl:i.depthFunc(i.LESS);break;case fr:i.depthFunc(i.LEQUAL);break;case al:i.depthFunc(i.EQUAL);break;case ol:i.depthFunc(i.GEQUAL);break;case ll:i.depthFunc(i.GREATER);break;case cl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ue=Ee}},setLocked:function(Ee){L=Ee},setClear:function(Ee){Me!==Ee&&(Me=Ee,ee&&(Ee=1-Ee),i.clearDepth(Ee))},reset:function(){L=!1,le=null,ue=null,Me=null,ee=!1}}}function s(){let L=!1,ee=null,le=null,ue=null,Me=null,Ee=null,Ze=null,ce=null,it=null;return{setTest:function(Oe){L||(Oe?$(i.STENCIL_TEST):K(i.STENCIL_TEST))},setMask:function(Oe){ee!==Oe&&!L&&(i.stencilMask(Oe),ee=Oe)},setFunc:function(Oe,Ae,st){(le!==Oe||ue!==Ae||Me!==st)&&(i.stencilFunc(Oe,Ae,st),le=Oe,ue=Ae,Me=st)},setOp:function(Oe,Ae,st){(Ee!==Oe||Ze!==Ae||ce!==st)&&(i.stencilOp(Oe,Ae,st),Ee=Oe,Ze=Ae,ce=st)},setLocked:function(Oe){L=Oe},setClear:function(Oe){it!==Oe&&(i.clearStencil(Oe),it=Oe)},reset:function(){L=!1,ee=null,le=null,ue=null,Me=null,Ee=null,Ze=null,ce=null,it=null}}}let r=new t,a=new n,o=new s,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,p=[],y=null,x=!1,g=null,b=null,E=null,w=null,A=null,T=null,_=null,v=new ze(0,0,0),I=0,R=!1,D=null,O=null,N=null,B=null,k=null,X=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),W=!1,J=0,G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(G)[1]),W=J>=1):G.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),W=J>=2);let Z=null,he={},Te=i.getParameter(i.SCISSOR_BOX),Ye=i.getParameter(i.VIEWPORT),Q=new gt().fromArray(Te),de=new gt().fromArray(Ye);function Ce(L,ee,le,ue){let Me=new Uint8Array(4),Ee=i.createTexture();i.bindTexture(L,Ee),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ze=0;Ze<le;Ze++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D(ee,0,i.RGBA,1,1,ue,0,i.RGBA,i.UNSIGNED_BYTE,Me):i.texImage2D(ee+Ze,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Me);return Ee}let Be={};Be[i.TEXTURE_2D]=Ce(i.TEXTURE_2D,i.TEXTURE_2D,1),Be[i.TEXTURE_CUBE_MAP]=Ce(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Be[i.TEXTURE_2D_ARRAY]=Ce(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Be[i.TEXTURE_3D]=Ce(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),$(i.DEPTH_TEST),a.setFunc(fr),be(!1),nt(eu),$(i.CULL_FACE),re(Os);function $(L){h[L]!==!0&&(i.enable(L),h[L]=!0)}function K(L){h[L]!==!1&&(i.disable(L),h[L]=!1)}function qe(L,ee){return L===i.FRAMEBUFFER?d[i.DRAW_FRAMEBUFFER]===ee&&d[i.READ_FRAMEBUFFER]===ee?!1:(i.bindFramebuffer(i.FRAMEBUFFER,ee),d[i.DRAW_FRAMEBUFFER]=ee,d[i.READ_FRAMEBUFFER]=ee,!0):d[L]===ee?!1:(i.bindFramebuffer(L,ee),d[L]=ee,!0)}function Pe(L){return L===i.FRAMEBUFFER&&(L=i.DRAW_FRAMEBUFFER),d[L]||null}function We(L,ee){let le=p,ue=!1;if(L){le=f.get(ee),le===void 0&&(le=[],f.set(ee,le));let Me=L.textures;if(le.length!==Me.length||le[0]!==i.COLOR_ATTACHMENT0){for(let Ee=0,Ze=Me.length;Ee<Ze;Ee++)le[Ee]=i.COLOR_ATTACHMENT0+Ee;le.length=Me.length,ue=!0}}else le[0]!==i.BACK&&(le[0]=i.BACK,ue=!0);ue&&i.drawBuffers(le)}function tt(L){return y!==L?(i.useProgram(L),y=L,!0):!1}let ie={[Bs]:i.FUNC_ADD,[mp]:i.FUNC_SUBTRACT,[gp]:i.FUNC_REVERSE_SUBTRACT};ie[xp]=i.MIN,ie[_p]=i.MAX;let j={[yp]:i.ZERO,[vp]:i.ONE,[bp]:i.SRC_COLOR,[iu]:i.SRC_ALPHA,[Ap]:i.SRC_ALPHA_SATURATE,[Tp]:i.DST_COLOR,[Sp]:i.DST_ALPHA,[Mp]:i.ONE_MINUS_SRC_COLOR,[su]:i.ONE_MINUS_SRC_ALPHA,[Ep]:i.ONE_MINUS_DST_COLOR,[wp]:i.ONE_MINUS_DST_ALPHA,[Rp]:i.CONSTANT_COLOR,[Cp]:i.ONE_MINUS_CONSTANT_COLOR,[Ip]:i.CONSTANT_ALPHA,[Pp]:i.ONE_MINUS_CONSTANT_ALPHA};function re(L,ee,le,ue,Me,Ee,Ze,ce,it,Oe){if(L===Os){x===!0&&(K(i.BLEND),x=!1);return}if(x===!1&&($(i.BLEND),x=!0),L!==pp){if(L!==g||Oe!==R){if((b!==Bs||A!==Bs)&&(i.blendEquation(i.FUNC_ADD),b=Bs,A=Bs),Oe)switch(L){case rs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case za:i.blendFunc(i.ONE,i.ONE);break;case tu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case nu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ke("WebGLState: Invalid blending: ",L);break}else switch(L){case rs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case za:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case tu:Ke("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case nu:Ke("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ke("WebGLState: Invalid blending: ",L);break}E=null,w=null,T=null,_=null,v.set(0,0,0),I=0,g=L,R=Oe}return}Me=Me||ee,Ee=Ee||le,Ze=Ze||ue,(ee!==b||Me!==A)&&(i.blendEquationSeparate(ie[ee],ie[Me]),b=ee,A=Me),(le!==E||ue!==w||Ee!==T||Ze!==_)&&(i.blendFuncSeparate(j[le],j[ue],j[Ee],j[Ze]),E=le,w=ue,T=Ee,_=Ze),(ce.equals(v)===!1||it!==I)&&(i.blendColor(ce.r,ce.g,ce.b,it),v.copy(ce),I=it),g=L,R=!1}function Se(L,ee){L.side===pn?K(i.CULL_FACE):$(i.CULL_FACE);let le=L.side===rn;ee&&(le=!le),be(le),L.blending===rs&&L.transparent===!1?re(Os):re(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);let ue=L.stencilWrite;o.setTest(ue),ue&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),ut(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?$(i.SAMPLE_ALPHA_TO_COVERAGE):K(i.SAMPLE_ALPHA_TO_COVERAGE)}function be(L){D!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),D=L)}function nt(L){L!==dp?($(i.CULL_FACE),L!==O&&(L===eu?i.cullFace(i.BACK):L===fp?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):K(i.CULL_FACE),O=L}function He(L){L!==N&&(W&&i.lineWidth(L),N=L)}function ut(L,ee,le){L?($(i.POLYGON_OFFSET_FILL),(B!==ee||k!==le)&&(B=ee,k=le,a.getReversed()&&(ee=-ee,le=-le),i.polygonOffset(ee,le))):K(i.POLYGON_OFFSET_FILL)}function pt(L){L?$(i.SCISSOR_TEST):K(i.SCISSOR_TEST)}function vt(L){L===void 0&&(L=i.TEXTURE0+X-1),Z!==L&&(i.activeTexture(L),Z=L)}function F(L,ee,le){le===void 0&&(Z===null?le=i.TEXTURE0+X-1:le=Z);let ue=he[le];ue===void 0&&(ue={type:void 0,texture:void 0},he[le]=ue),(ue.type!==L||ue.texture!==ee)&&(Z!==le&&(i.activeTexture(le),Z=le),i.bindTexture(L,ee||Be[L]),ue.type=L,ue.texture=ee)}function Xt(){let L=he[Z];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function dt(){try{i.compressedTexImage2D(...arguments)}catch(L){Ke("WebGLState:",L)}}function Et(){try{i.compressedTexImage3D(...arguments)}catch(L){Ke("WebGLState:",L)}}function fe(){try{i.texSubImage2D(...arguments)}catch(L){Ke("WebGLState:",L)}}function Gt(){try{i.texSubImage3D(...arguments)}catch(L){Ke("WebGLState:",L)}}function Xe(){try{i.compressedTexSubImage2D(...arguments)}catch(L){Ke("WebGLState:",L)}}function je(){try{i.compressedTexSubImage3D(...arguments)}catch(L){Ke("WebGLState:",L)}}function C(){try{i.texStorage2D(...arguments)}catch(L){Ke("WebGLState:",L)}}function M(){try{i.texStorage3D(...arguments)}catch(L){Ke("WebGLState:",L)}}function z(){try{i.texImage2D(...arguments)}catch(L){Ke("WebGLState:",L)}}function oe(){try{i.texImage3D(...arguments)}catch(L){Ke("WebGLState:",L)}}function se(L){return u[L]!==void 0?u[L]:i.getParameter(L)}function pe(L,ee){u[L]!==ee&&(i.pixelStorei(L,ee),u[L]=ee)}function _e(L){Q.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),Q.copy(L))}function te(L){de.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),de.copy(L))}function ne(L,ee){let le=c.get(ee);le===void 0&&(le=new WeakMap,c.set(ee,le));let ue=le.get(L);ue===void 0&&(ue=i.getUniformBlockIndex(ee,L.name),i.uniformBlockBinding(ee,ue,ue),le.set(L,ue))}function ge(L,ee,le){let Me=c.get(ee).get(L);l[Me]!==le&&(i.bindBufferBase(i.UNIFORM_BUFFER,Me,le),l[Me]=le)}function Le(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},Z=null,he={},d={},l={},f=new WeakMap,p=[],y=null,x=!1,g=null,b=null,E=null,w=null,A=null,T=null,_=null,v=new ze(0,0,0),I=0,R=!1,D=null,O=null,N=null,B=null,k=null,Q.set(0,0,i.canvas.width,i.canvas.height),de.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:$,disable:K,bindFramebuffer:qe,getBoundFramebuffer:Pe,drawBuffers:We,useProgram:tt,setBlending:re,setMaterial:Se,setFlipSided:be,setCullFace:nt,setLineWidth:He,setPolygonOffset:ut,setScissorTest:pt,activeTexture:vt,bindTexture:F,unbindTexture:Xt,compressedTexImage2D:dt,compressedTexImage3D:Et,texImage2D:z,texImage3D:oe,pixelStorei:pe,getParameter:se,updateUBOMapping:ne,uniformBlockBinding:ge,texStorage2D:C,texStorage3D:M,texSubImage2D:fe,texSubImage3D:Gt,compressedTexSubImage2D:Xe,compressedTexSubImage3D:je,scissor:_e,viewport:te,reset:Le}}function zb(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new me,h=new WeakMap,u=new Set,d,f=new WeakMap,p=new Set,y=new FinalizationRegistry(C=>p.delete(C)),x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,M){return x?new OffscreenCanvas(C,M):gr("canvas")}function b(C,M,z){let oe=1,se=je(C);if((se.width>z||se.height>z)&&(oe=z/Math.max(se.width,se.height)),oe<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let pe=Math.floor(oe*se.width),_e=Math.floor(oe*se.height);d===void 0&&(d=g(pe,_e));let te=M?g(pe,_e):d;return te.width=pe,te.height=_e,te.getContext("2d").drawImage(C,0,0,pe,_e),ke("WebGLRenderer: Texture has been resized from ("+se.width+"x"+se.height+") to ("+pe+"x"+_e+")."),te}else return"data"in C&&ke("WebGLRenderer: Image in DataTexture is too big ("+se.width+"x"+se.height+")."),C;return C}function E(C){return C.type===mn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function w(C){i.generateMipmap(C)}function A(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function T(C,M,z,oe,se,pe=!1){if(C!==null){if(i[C]!==void 0)return i[C];ke("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let _e;oe&&(_e=e.get("EXT_texture_norm16"),_e||ke("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let te=M;if(M===i.RED&&(z===i.FLOAT&&(te=i.R32F),z===i.HALF_FLOAT&&(te=i.R16F),z===i.UNSIGNED_BYTE&&(te=i.R8),z===i.UNSIGNED_SHORT&&_e&&(te=_e.R16_EXT),z===i.SHORT&&_e&&(te=_e.R16_SNORM_EXT)),M===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(te=i.R8UI),z===i.UNSIGNED_SHORT&&(te=i.R16UI),z===i.UNSIGNED_INT&&(te=i.R32UI),z===i.BYTE&&(te=i.R8I),z===i.SHORT&&(te=i.R16I),z===i.INT&&(te=i.R32I)),M===i.RG&&(z===i.FLOAT&&(te=i.RG32F),z===i.HALF_FLOAT&&(te=i.RG16F),z===i.UNSIGNED_BYTE&&(te=i.RG8),z===i.UNSIGNED_SHORT&&_e&&(te=_e.RG16_EXT),z===i.SHORT&&_e&&(te=_e.RG16_SNORM_EXT)),M===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&(te=i.RG8UI),z===i.UNSIGNED_SHORT&&(te=i.RG16UI),z===i.UNSIGNED_INT&&(te=i.RG32UI),z===i.BYTE&&(te=i.RG8I),z===i.SHORT&&(te=i.RG16I),z===i.INT&&(te=i.RG32I)),M===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&(te=i.RGB8UI),z===i.UNSIGNED_SHORT&&(te=i.RGB16UI),z===i.UNSIGNED_INT&&(te=i.RGB32UI),z===i.BYTE&&(te=i.RGB8I),z===i.SHORT&&(te=i.RGB16I),z===i.INT&&(te=i.RGB32I)),M===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&(te=i.RGBA8UI),z===i.UNSIGNED_SHORT&&(te=i.RGBA16UI),z===i.UNSIGNED_INT&&(te=i.RGBA32UI),z===i.BYTE&&(te=i.RGBA8I),z===i.SHORT&&(te=i.RGBA16I),z===i.INT&&(te=i.RGBA32I)),M===i.RGB&&(z===i.UNSIGNED_SHORT&&_e&&(te=_e.RGB16_EXT),z===i.SHORT&&_e&&(te=_e.RGB16_SNORM_EXT),z===i.UNSIGNED_INT_5_9_9_9_REV&&(te=i.RGB9_E5),z===i.UNSIGNED_INT_10F_11F_11F_REV&&(te=i.R11F_G11F_B10F)),M===i.RGBA){let ne=pe?ca:ot.getTransfer(se);z===i.FLOAT&&(te=i.RGBA32F),z===i.HALF_FLOAT&&(te=i.RGBA16F),z===i.UNSIGNED_BYTE&&(te=ne===St?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT&&_e&&(te=_e.RGBA16_EXT),z===i.SHORT&&_e&&(te=_e.RGBA16_SNORM_EXT),z===i.UNSIGNED_SHORT_4_4_4_4&&(te=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(te=i.RGB5_A1)}return(te===i.R16F||te===i.R32F||te===i.RG16F||te===i.RG32F||te===i.RGBA16F||te===i.RGBA32F)&&e.get("EXT_color_buffer_float"),te}function _(C,M){let z;return C?M===null||M===ii||M===ks?z=i.DEPTH24_STENCIL8:M===mn?z=i.DEPTH32F_STENCIL8:M===Ur&&(z=i.DEPTH24_STENCIL8,ke("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===ii||M===ks?z=i.DEPTH_COMPONENT24:M===mn?z=i.DEPTH_COMPONENT32F:M===Ur&&(z=i.DEPTH_COMPONENT16),z}function v(C,M){return E(C)===!0||C.isFramebufferTexture&&C.minFilter!==It&&C.minFilter!==Zt?Math.log2(Math.max(M.width,M.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?M.mipmaps.length:1}function I(C){let M=new WeakRef(C);n.get(C).__ref=M,p.add(M),y.register(C,M,M)}function R(C){let M=n.get(C).__ref;M!==void 0&&(p.delete(M),y.unregister(M))}function D(C){N(C.target)}function O(C){B(C.target)}function N(C){C.removeEventListener("dispose",D),R(C),X(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&u.delete(C)}function B(C){C.removeEventListener("dispose",O),R(C),J(C)}function k(){for(let C of p){let M=C.deref();M!==void 0&&(M.isRenderTarget===!0?B(M):N(M))}p.clear(),u.clear()}function X(C){let M=n.get(C);if(M.__webglInit===void 0)return;let z=C.source,oe=f.get(z);if(oe){let se=oe[M.__cacheKey];se.usedTimes--,se.usedTimes===0&&W(C),Object.keys(oe).length===0&&f.delete(z)}n.remove(C)}function W(C){let M=n.get(C);i.deleteTexture(M.__webglTexture);let z=C.source,oe=f.get(z);delete oe[M.__cacheKey],a.memory.textures--}function J(C){let M=n.get(C);M.__depthDisposeCallback&&M.__depthDisposeCallback();let z=C.depthTexture;if(z&&z.renderTarget===C&&N(z),C.isWebGLCubeRenderTarget)for(let se=0;se<6;se++){if(Array.isArray(M.__webglFramebuffer[se]))for(let pe=0;pe<M.__webglFramebuffer[se].length;pe++)i.deleteFramebuffer(M.__webglFramebuffer[se][pe]);else i.deleteFramebuffer(M.__webglFramebuffer[se]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[se])}else{if(Array.isArray(M.__webglFramebuffer))for(let se=0;se<M.__webglFramebuffer.length;se++)i.deleteFramebuffer(M.__webglFramebuffer[se]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let se=0;se<M.__webglColorRenderbuffer.length;se++)M.__webglColorRenderbuffer[se]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[se]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let oe=C.textures;for(let se=0,pe=oe.length;se<pe;se++){let _e=n.get(oe[se]);_e.__webglTexture&&(i.deleteTexture(_e.__webglTexture),a.memory.textures--),n.remove(oe[se])}n.remove(C)}let G=0;function Z(){G=0}function he(){return G}function Te(C){G=C}function Ye(){let C=G;return C>=s.maxTextures&&ke("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),G+=1,C}function Q(C){let M=[];return M.push(C.wrapS),M.push(C.wrapT),M.push(C.wrapR||0),M.push(C.magFilter),M.push(C.minFilter),M.push(C.anisotropy),M.push(C.internalFormat),M.push(C.format),M.push(C.type),M.push(C.generateMipmaps),M.push(C.mipmapsAutoUpdate),M.push(C.premultiplyAlpha),M.push(C.flipY),M.push(C.unpackAlignment),M.push(C.colorSpace),M.join()}function de(C,M){let z=n.get(C);if(C.isVideoTexture&&Gt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&z.__version!==C.version){let oe=C.image;if(oe===null)ke("WebGLRenderer: Texture marked for update but no image data found.");else if(oe.complete===!1)ke("WebGLRenderer: Texture marked for update but image is incomplete");else{re(z,C,M);return}}else C.isExternalTexture&&(z.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+M)}function Ce(C,M){let z=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&z.__version!==C.version){re(z,C,M);return}else C.isExternalTexture&&(z.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+M)}function Be(C,M){let z=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&z.__version!==C.version){re(z,C,M);return}t.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+M)}function $(C,M){let z=n.get(C);if(C.version>0&&z.__version!==C.version){Se(z,C,M);return}t.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+M)}let K={[di]:i.REPEAT,[Gn]:i.CLAMP_TO_EDGE,[pr]:i.MIRRORED_REPEAT},qe={[It]:i.NEAREST,[Dr]:i.NEAREST_MIPMAP_NEAREST,[Wa]:i.NEAREST_MIPMAP_LINEAR,[Zt]:i.LINEAR,[Ul]:i.LINEAR_MIPMAP_NEAREST,[_i]:i.LINEAR_MIPMAP_LINEAR},Pe={[kp]:i.NEVER,[Mu]:i.ALWAYS,[zp]:i.LESS,[vu]:i.LEQUAL,[Hp]:i.EQUAL,[bu]:i.GEQUAL,[Gp]:i.GREATER,[Vp]:i.NOTEQUAL};function We(C,M){let z=M.magFilter,oe=M.minFilter;if(M.type===mn&&M.format!==fi&&M.format!==yi&&e.has("OES_texture_float_linear")===!1&&((z!==It||oe!==It&&oe!==Dr)&&Wn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),z=It,oe=oe!==It&&oe!==Zt&&M.mipmaps.length>0?Dr:It),i.texParameteri(C,i.TEXTURE_WRAP_S,K[M.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,K[M.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,K[M.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,qe[z]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,qe[oe]),M.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,Pe[M.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===It||M.minFilter!==Wa&&M.minFilter!==_i||M.type===mn&&e.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let se=e.get("EXT_texture_filter_anisotropic");i.texParameterf(C,se.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function tt(C,M){let z=!1;C.__webglInit===void 0&&(C.__webglInit=!0,M.addEventListener("dispose",D),I(M));let oe=M.source,se=f.get(oe);se===void 0&&(se={},f.set(oe,se));let pe=Q(M);if(pe!==C.__cacheKey){se[pe]===void 0&&(se[pe]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,z=!0),se[pe].usedTimes++;let _e=se[C.__cacheKey];_e!==void 0&&(se[C.__cacheKey].usedTimes--,_e.usedTimes===0&&W(M)),C.__cacheKey=pe,C.__webglTexture=se[pe].texture}return z}function ie(C,M,z){return Math.floor(Math.floor(C/z)/M)}function j(C,M,z,oe){let pe=C.updateRanges;if(pe.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,M.width,M.height,z,oe,M.data);else{pe.sort((Le,L)=>Le.start-L.start);let _e=0;for(let Le=1;Le<pe.length;Le++){let L=pe[_e],ee=pe[Le],le=L.start+L.count,ue=ie(ee.start,M.width,4),Me=ie(L.start,M.width,4);ee.start<=le+1&&ue===Me&&ie(ee.start+ee.count-1,M.width,4)===ue?L.count=Math.max(L.count,ee.start+ee.count-L.start):(++_e,pe[_e]=ee)}pe.length=_e+1;let te=t.getParameter(i.UNPACK_ROW_LENGTH),ne=t.getParameter(i.UNPACK_SKIP_PIXELS),ge=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,M.width);for(let Le=0,L=pe.length;Le<L;Le++){let ee=pe[Le],le=Math.floor(ee.start/4),ue=Math.ceil(ee.count/4),Me=le%M.width,Ee=Math.floor(le/M.width),Ze=ue,ce=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,Me),t.pixelStorei(i.UNPACK_SKIP_ROWS,Ee),t.texSubImage2D(i.TEXTURE_2D,0,Me,Ee,Ze,ce,z,oe,M.data)}C.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,te),t.pixelStorei(i.UNPACK_SKIP_PIXELS,ne),t.pixelStorei(i.UNPACK_SKIP_ROWS,ge)}}function re(C,M,z){let oe=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(oe=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(oe=i.TEXTURE_3D);let se=tt(C,M),pe=M.source;t.bindTexture(oe,C.__webglTexture,i.TEXTURE0+z);let _e=n.get(pe);if(pe.version!==_e.__version||se===!0){if(t.activeTexture(i.TEXTURE0+z),(typeof ImageBitmap<"u"&&M.image instanceof ImageBitmap)===!1){let ce=ot.getPrimaries(ot.workingColorSpace),it=M.colorSpace===Xi?null:ot.getPrimaries(M.colorSpace),Oe=M.colorSpace===Xi||ce===it?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Oe)}t.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment);let ne=b(M.image,!1,s.maxTextureSize);ne=Xe(M,ne);let ge=r.convert(M.format,M.colorSpace),Le=r.convert(M.type),L=T(M.internalFormat,ge,Le,M.normalized,M.colorSpace,M.isVideoTexture);We(oe,M);let ee,le=M.mipmaps,ue=M.isVideoTexture!==!0,Me=_e.__version===void 0||se===!0,Ee=pe.dataReady,Ze=v(M,ne);if(M.isDepthTexture)L=_(M.format===yi,M.type),Me&&(ue?t.texStorage2D(i.TEXTURE_2D,1,L,ne.width,ne.height):t.texImage2D(i.TEXTURE_2D,0,L,ne.width,ne.height,0,ge,Le,null));else if(M.isDataTexture)if(le.length>0){ue&&Me&&t.texStorage2D(i.TEXTURE_2D,Ze,L,le[0].width,le[0].height);for(let ce=0,it=le.length;ce<it;ce++)ee=le[ce],ue?Ee&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,ee.width,ee.height,ge,Le,ee.data):t.texImage2D(i.TEXTURE_2D,ce,L,ee.width,ee.height,0,ge,Le,ee.data);M.generateMipmaps=!1}else ue?(Me&&t.texStorage2D(i.TEXTURE_2D,Ze,L,ne.width,ne.height),Ee&&j(M,ne,ge,Le)):t.texImage2D(i.TEXTURE_2D,0,L,ne.width,ne.height,0,ge,Le,ne.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){ue&&Me&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ze,L,le[0].width,le[0].height,ne.depth);for(let ce=0,it=le.length;ce<it;ce++)if(ee=le[ce],M.format!==Xn)if(ge!==null)if(ue){if(Ee)if(M.layerUpdates.size>0){let Oe=Lu(ee.width,ee.height,M.format,M.type);for(let Ae of M.layerUpdates){let st=ee.data.subarray(Ae*Oe/ee.data.BYTES_PER_ELEMENT,(Ae+1)*Oe/ee.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,Ae,ee.width,ee.height,1,ge,st)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,ee.width,ee.height,ne.depth,ge,ee.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ce,L,ee.width,ee.height,ne.depth,0,ee.data,0,0);else ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ue?Ee&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,ee.width,ee.height,ne.depth,ge,Le,ee.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ce,L,ee.width,ee.height,ne.depth,0,ge,Le,ee.data);M.layerUpdates.size>0&&M.clearLayerUpdates()}else{ue&&Me&&t.texStorage2D(i.TEXTURE_2D,Ze,L,le[0].width,le[0].height);for(let ce=0,it=le.length;ce<it;ce++)ee=le[ce],M.format!==Xn?ge!==null?ue?Ee&&t.compressedTexSubImage2D(i.TEXTURE_2D,ce,0,0,ee.width,ee.height,ge,ee.data):t.compressedTexImage2D(i.TEXTURE_2D,ce,L,ee.width,ee.height,0,ee.data):ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ue?Ee&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,ee.width,ee.height,ge,Le,ee.data):t.texImage2D(i.TEXTURE_2D,ce,L,ee.width,ee.height,0,ge,Le,ee.data)}else if(M.isDataArrayTexture)if(ue){if(Me&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ze,L,ne.width,ne.height,ne.depth),Ee)if(M.layerUpdates.size>0){let ce=Lu(ne.width,ne.height,M.format,M.type);for(let it of M.layerUpdates){let Oe=ne.data.subarray(it*ce/ne.data.BYTES_PER_ELEMENT,(it+1)*ce/ne.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,it,ne.width,ne.height,1,ge,Le,Oe)}M.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,ge,Le,ne.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,L,ne.width,ne.height,ne.depth,0,ge,Le,ne.data);else if(M.isData3DTexture)ue?(Me&&t.texStorage3D(i.TEXTURE_3D,Ze,L,ne.width,ne.height,ne.depth),Ee&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,ge,Le,ne.data)):t.texImage3D(i.TEXTURE_3D,0,L,ne.width,ne.height,ne.depth,0,ge,Le,ne.data);else if(M.isFramebufferTexture){if(Me)if(ue)t.texStorage2D(i.TEXTURE_2D,Ze,L,ne.width,ne.height);else{let ce=ne.width,it=ne.height;for(let Oe=0;Oe<Ze;Oe++)t.texImage2D(i.TEXTURE_2D,Oe,L,ce,it,0,ge,Le,null),ce>>=1,it>>=1}}else if(M.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let ce=i.canvas;if(ce.getAttribute("content")!=="drawable"&&ce.setAttribute("content","drawable"),ne.hasAttribute("drawable")||ne.setAttribute("drawable",""),ne.parentNode!==ce){ce.appendChild(ne),u.add(M),ce.onpaint=st=>{let Yt=st.changedElements;for(let $n of u)Yt.includes($n.image)&&($n.needsUpdate=!0)},ce.requestPaint();return}let it;try{it=ce.getElementImageDefaultSize(ne)}catch(st){if(st.name!=="InvalidStateError")throw st;ce.requestPaint();return}let Oe=Math.ceil(it.width),Ae=Math.ceil(it.height);if(Oe===0||Ae===0)return;(Me||C.__width!==Oe||C.__height!==Ae)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Oe,Ae,0,i.RGBA,i.UNSIGNED_BYTE,null),C.__width=Oe,C.__height=Ae),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,ne,{width:Oe,height:Ae}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(le.length>0){if(ue&&Me){let ce=je(le[0]);t.texStorage2D(i.TEXTURE_2D,Ze,L,ce.width,ce.height)}for(let ce=0,it=le.length;ce<it;ce++)ee=le[ce],ue?Ee&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,ge,Le,ee):t.texImage2D(i.TEXTURE_2D,ce,L,ge,Le,ee);M.generateMipmaps=!1}else if(ue){if(Me){let ce=je(ne);t.texStorage2D(i.TEXTURE_2D,Ze,L,ce.width,ce.height)}Ee&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ge,Le,ne)}else t.texImage2D(i.TEXTURE_2D,0,L,ge,Le,ne);E(M)&&M.mipmapsAutoUpdate===!0&&w(oe),_e.__version=pe.version,M.onUpdate&&M.onUpdate(M)}C.__version=M.version}function Se(C,M,z){if(M.image.length!==6)return;let oe=tt(C,M),se=M.source;t.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+z);let pe=n.get(se);if(se.version!==pe.__version||oe===!0){t.activeTexture(i.TEXTURE0+z);let _e=ot.getPrimaries(ot.workingColorSpace),te=M.colorSpace===Xi?null:ot.getPrimaries(M.colorSpace),ne=M.colorSpace===Xi||_e===te?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ne);let ge=M.isCompressedTexture||M.image[0].isCompressedTexture,Le=M.image[0]&&M.image[0].isDataTexture,L=[];for(let Ae=0;Ae<6;Ae++)!ge&&!Le?L[Ae]=b(M.image[Ae],!0,s.maxCubemapSize):L[Ae]=Le?M.image[Ae].image:M.image[Ae],L[Ae]=Xe(M,L[Ae]);let ee=L[0],le=r.convert(M.format,M.colorSpace),ue=r.convert(M.type),Me=T(M.internalFormat,le,ue,M.normalized,M.colorSpace),Ee=M.isVideoTexture!==!0,Ze=pe.__version===void 0||oe===!0,ce=se.dataReady,it=v(M,ee);We(i.TEXTURE_CUBE_MAP,M);let Oe;if(M.isDepthTexture){if(Me=_(M.format===yi,M.type),Ze)if(Ee)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,Me,ee.width,ee.height);else for(let Ae=0;Ae<6;Ae++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,Me,ee.width,ee.height,0,le,ue,null)}else if(ge){Ee&&Ze&&t.texStorage2D(i.TEXTURE_CUBE_MAP,it,Me,ee.width,ee.height);for(let Ae=0;Ae<6;Ae++){Oe=L[Ae].mipmaps;for(let st=0;st<Oe.length;st++){let Yt=Oe[st];M.format!==Xn?le!==null?Ee?ce&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,st,0,0,Yt.width,Yt.height,le,Yt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,st,Me,Yt.width,Yt.height,0,Yt.data):ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ee?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,st,0,0,Yt.width,Yt.height,le,ue,Yt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,st,Me,Yt.width,Yt.height,0,le,ue,Yt.data)}}}else{if(Oe=M.mipmaps,Ee&&Ze){Oe.length>0&&it++;let Ae=je(L[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,it,Me,Ae.width,Ae.height)}for(let Ae=0;Ae<6;Ae++)if(Le){Ee?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,L[Ae].width,L[Ae].height,le,ue,L[Ae].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,Me,L[Ae].width,L[Ae].height,0,le,ue,L[Ae].data);for(let st=0;st<Oe.length;st++){let $n=Oe[st].image[Ae].image;Ee?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,st+1,0,0,$n.width,$n.height,le,ue,$n.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,st+1,Me,$n.width,$n.height,0,le,ue,$n.data)}}else{Ee?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,le,ue,L[Ae]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,Me,le,ue,L[Ae]);for(let st=0;st<Oe.length;st++){let Yt=Oe[st];Ee?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,st+1,0,0,le,ue,Yt.image[Ae]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,st+1,Me,le,ue,Yt.image[Ae])}}}E(M)&&M.mipmapsAutoUpdate===!0&&w(i.TEXTURE_CUBE_MAP),pe.__version=se.version,M.onUpdate&&M.onUpdate(M)}C.__version=M.version}function be(C,M,z,oe,se,pe){let _e=r.convert(z.format,z.colorSpace),te=r.convert(z.type),ne=T(z.internalFormat,_e,te,z.normalized,z.colorSpace),ge=n.get(M),Le=n.get(z);if(Le.__renderTarget=M,!ge.__hasExternalTextures){let L=Math.max(1,M.width>>pe),ee=Math.max(1,M.height>>pe);se===i.TEXTURE_3D||se===i.TEXTURE_2D_ARRAY?t.texImage3D(se,pe,ne,L,ee,M.depth,0,_e,te,null):t.texImage2D(se,pe,ne,L,ee,0,_e,te,null)}t.bindFramebuffer(i.FRAMEBUFFER,C),fe(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,oe,se,Le.__webglTexture,0,Et(M)):(se===i.TEXTURE_2D||se>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&se<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,oe,se,Le.__webglTexture,pe),t.bindFramebuffer(i.FRAMEBUFFER,null)}function nt(C,M,z){if(i.bindRenderbuffer(i.RENDERBUFFER,C),M.depthBuffer){let oe=M.depthTexture,se=oe&&oe.isDepthTexture?oe.type:null,pe=_(M.stencilBuffer,se),_e=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;fe(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Et(M),pe,M.width,M.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Et(M),pe,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,pe,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_e,i.RENDERBUFFER,C)}else{let oe=M.textures;for(let se=0;se<oe.length;se++){let pe=oe[se],_e=r.convert(pe.format,pe.colorSpace),te=r.convert(pe.type),ne=T(pe.internalFormat,_e,te,pe.normalized,pe.colorSpace);fe(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Et(M),ne,M.width,M.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Et(M),ne,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,ne,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function He(C,M,z){let oe=M.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,C),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let se=n.get(M.depthTexture);se.__renderTarget=M;let pe=oe?M.depthTexture.image[0]:M.depthTexture.image;(!se.__webglTexture||pe.width!==M.width||pe.height!==M.height)&&(pe.width=M.width,pe.height=M.height,M.depthTexture.needsUpdate=!0),oe?$(M.depthTexture,0):de(M.depthTexture,0);let _e=se.__webglTexture,te=Et(M),ne=oe?i.TEXTURE_CUBE_MAP_POSITIVE_X+z:i.TEXTURE_2D,ge=M.depthTexture.format===yi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(M.depthTexture.format===fi)fe(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ge,ne,_e,0,te):i.framebufferTexture2D(i.FRAMEBUFFER,ge,ne,_e,0);else if(M.depthTexture.format===yi)fe(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ge,ne,_e,0,te):i.framebufferTexture2D(i.FRAMEBUFFER,ge,ne,_e,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ut(C){let M=n.get(C),z=C.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==C.depthTexture){let oe=C.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),oe){let se=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,oe.removeEventListener("dispose",se)};oe.addEventListener("dispose",se),M.__depthDisposeCallback=se}M.__boundDepthTexture=oe}if(C.depthTexture&&!M.__autoAllocateDepthBuffer)if(z)for(let oe=0;oe<6;oe++)He(M.__webglFramebuffer[oe],C,oe);else C.texture.mipmaps.length>0?He(M.__webglFramebuffer[0],C,0):He(M.__webglFramebuffer,C,0);else if(z){M.__webglDepthbuffer=[];for(let oe=0;oe<6;oe++)if(t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[oe]),M.__webglDepthbuffer[oe]===void 0)M.__webglDepthbuffer[oe]=i.createRenderbuffer(),nt(M.__webglDepthbuffer[oe],C,!1);else{let se=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pe=M.__webglDepthbuffer[oe];i.bindRenderbuffer(i.RENDERBUFFER,pe),i.framebufferRenderbuffer(i.FRAMEBUFFER,se,i.RENDERBUFFER,pe)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),nt(M.__webglDepthbuffer,C,!1);else{let se=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pe=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,pe),i.framebufferRenderbuffer(i.FRAMEBUFFER,se,i.RENDERBUFFER,pe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function pt(C,M,z){let oe=n.get(C);M!==void 0&&be(oe.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&ut(C)}function vt(C){let M=C.texture,z=n.get(C),oe=n.get(M);C.addEventListener("dispose",O),I(C);let se=C.textures,pe=C.isWebGLCubeRenderTarget===!0,_e=se.length>1;if(_e||(oe.__webglTexture===void 0&&(oe.__webglTexture=i.createTexture()),oe.__version=M.version,a.memory.textures++),pe){z.__webglFramebuffer=[];for(let te=0;te<6;te++)if(M.mipmaps.length>0){z.__webglFramebuffer[te]=[];for(let ne=0;ne<M.mipmaps.length;ne++)z.__webglFramebuffer[te][ne]=i.createFramebuffer()}else z.__webglFramebuffer[te]=i.createFramebuffer()}else{if(M.mipmaps.length>0){z.__webglFramebuffer=[];for(let te=0;te<M.mipmaps.length;te++)z.__webglFramebuffer[te]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(_e)for(let te=0,ne=se.length;te<ne;te++){let ge=n.get(se[te]);ge.__webglTexture===void 0&&(ge.__webglTexture=i.createTexture(),a.memory.textures++)}if(C.samples>0&&fe(C)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let te=0;te<se.length;te++){let ne=se[te];z.__webglColorRenderbuffer[te]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[te]);let ge=r.convert(ne.format,ne.colorSpace),Le=r.convert(ne.type),L=T(ne.internalFormat,ge,Le,ne.normalized,ne.colorSpace,C.isXRRenderTarget===!0),ee=Et(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,ee,L,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+te,i.RENDERBUFFER,z.__webglColorRenderbuffer[te])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),nt(z.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(pe){t.bindTexture(i.TEXTURE_CUBE_MAP,oe.__webglTexture),We(i.TEXTURE_CUBE_MAP,M);for(let te=0;te<6;te++)if(M.mipmaps.length>0)for(let ne=0;ne<M.mipmaps.length;ne++)be(z.__webglFramebuffer[te][ne],C,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+te,ne);else be(z.__webglFramebuffer[te],C,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+te,0);E(M)?w(i.TEXTURE_CUBE_MAP):M.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),t.unbindTexture()}else if(_e){for(let te=0,ne=se.length;te<ne;te++){let ge=se[te],Le=n.get(ge),L=i.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(L=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(L,Le.__webglTexture),We(L,ge),be(z.__webglFramebuffer,C,ge,i.COLOR_ATTACHMENT0+te,L,0),E(ge)&&w(L)}t.unbindTexture()}else{let te=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(te=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(te,oe.__webglTexture),We(te,M),M.mipmaps.length>0)for(let ne=0;ne<M.mipmaps.length;ne++)be(z.__webglFramebuffer[ne],C,M,i.COLOR_ATTACHMENT0,te,ne);else be(z.__webglFramebuffer,C,M,i.COLOR_ATTACHMENT0,te,0);E(M)?w(te):M.mipmaps.length>0&&i.texParameteri(te,i.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&ut(C)}function F(C){let M=C.textures;for(let z=0,oe=M.length;z<oe;z++){let se=M[z];if(E(se)&&se.mipmapsAutoUpdate===!0){let pe=A(C),_e=n.get(se).__webglTexture;t.bindTexture(pe,_e),w(pe),t.unbindTexture()}}}let Xt=[];function dt(C){if(C.samples>0){if(fe(C)===!1){let M=C.textures,z=C.width,oe=C.height,se=i.COLOR_BUFFER_BIT,pe=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_e=n.get(C),te=M.length>1;if(te)for(let ge=0;ge<M.length;ge++)t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,_e.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglFramebuffer);for(let ge=0;ge<M.length;ge++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(se|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(se|=i.STENCIL_BUFFER_BIT)),te){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_e.__webglColorRenderbuffer[ge]);let Le=n.get(M[ge]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Le,0)}i.blitFramebuffer(0,0,z,oe,0,0,z,oe,se,i.NEAREST),l===!0&&(Xt.length=0,Xt.push(i.COLOR_ATTACHMENT0+ge),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Xt.push(pe),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Xt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),te)for(let ge=0;ge<M.length;ge++){t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.RENDERBUFFER,_e.__webglColorRenderbuffer[ge]);let Le=n.get(M[ge]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.TEXTURE_2D,Le,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){let M=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function Et(C){return Math.min(s.maxSamples,C.samples)}function fe(C){let M=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function Gt(C){let M=a.render.frame;h.get(C)!==M&&(h.set(C,M),C.update())}function Xe(C,M){let z=C.colorSpace,oe=C.format,se=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||z!==bn&&z!==Xi&&(ot.getTransfer(z)===St?(oe!==Xn||se!==Pn)&&ke("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ke("WebGLTextures: Unsupported texture color space:",z)),M}function je(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=Ye,this.resetTextureUnits=Z,this.getTextureUnits=he,this.setTextureUnits=Te,this.setTexture2D=de,this.setTexture2DArray=Ce,this.setTexture3D=Be,this.setTextureCube=$,this.rebindTextures=pt,this.setupRenderTarget=vt,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=dt,this.setupDepthRenderbuffer=ut,this.setupFrameBufferTexture=be,this.useMultisampledRTT=fe,this.dispose=k}function Hb(i,e){function t(n,s=Xi){let r,a=ot.getTransfer(s);if(n===Pn)return i.UNSIGNED_BYTE;if(n===Ol)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Bl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===mu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===gu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===fu)return i.BYTE;if(n===pu)return i.SHORT;if(n===Ur)return i.UNSIGNED_SHORT;if(n===Fl)return i.INT;if(n===ii)return i.UNSIGNED_INT;if(n===mn)return i.FLOAT;if(n===kn)return i.HALF_FLOAT;if(n===xu)return i.ALPHA;if(n===_u)return i.RGB;if(n===Xn)return i.RGBA;if(n===fi)return i.DEPTH_COMPONENT;if(n===yi)return i.DEPTH_STENCIL;if(n===kl)return i.RED;if(n===zl)return i.RED_INTEGER;if(n===os)return i.RG;if(n===Hl)return i.RG_INTEGER;if(n===Gl)return i.RGBA_INTEGER;if(n===qa||n===Xa||n===Ya||n===Ka)if(a===St)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===qa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ka)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===qa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Xa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ya)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ka)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Vl||n===Wl||n===ql||n===Xl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Vl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Wl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ql)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Xl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Yl||n===Kl||n===$l||n===Zl||n===Jl||n===$a||n===jl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Yl||n===Kl)return a===St?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===$l)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Zl)return r.COMPRESSED_R11_EAC;if(n===Jl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===$a)return r.COMPRESSED_RG11_EAC;if(n===jl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ql||n===ec||n===tc||n===nc||n===ic||n===sc||n===rc||n===ac||n===oc||n===lc||n===cc||n===hc||n===uc||n===dc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ql)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ec)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===tc)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===nc)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ic)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===sc)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===rc)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ac)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===oc)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===lc)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===cc)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===hc)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===uc)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===dc)return a===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===fc||n===pc||n===mc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===fc)return a===St?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===pc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===mc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===gc||n===xc||n===Za||n===_c)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===gc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===xc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Za)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===_c)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ks?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Gb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Vb=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Yu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ba(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Tn({vertexShader:Gb,fragmentShader:Vb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new lt(new ni(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ku=class extends pi{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null,y=typeof XRWebGLBinding<"u",x=new Yu,g={},b=t.getContextAttributes(),E=null,w=null,A=[],T=[],_=new me,v=null,I=null,R=new qt;R.viewport=new gt;let D=new qt;D.viewport=new gt;let O=[R,D],N=new Ll,B=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let de=A[Q];return de===void 0&&(de=new yr,A[Q]=de),de.getTargetRaySpace()},this.getControllerGrip=function(Q){let de=A[Q];return de===void 0&&(de=new yr,A[Q]=de),de.getGripSpace()},this.getHand=function(Q){let de=A[Q];return de===void 0&&(de=new yr,A[Q]=de),de.getHandSpace()};function X(Q){let de=T.indexOf(Q.inputSource);if(de===-1)return;let Ce=A[de];Ce!==void 0&&(Ce.update(Q.inputSource,Q.frame,c||a),Ce.dispatchEvent({type:Q.type,data:Q.inputSource}))}function W(){s.removeEventListener("select",X),s.removeEventListener("selectstart",X),s.removeEventListener("selectend",X),s.removeEventListener("squeeze",X),s.removeEventListener("squeezestart",X),s.removeEventListener("squeezeend",X),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",J);for(let Q=0;Q<A.length;Q++){let de=T[Q];de!==null&&(T[Q]=null,A[Q].disconnect(de))}B=null,k=null,x.reset();for(let Q in g)delete g[Q];if(e.setRenderTarget(E),f=null,d=null,u=null,s=null,w=null,Ye.stop(),n.isPresenting=!1,e.setPixelRatio(v),e.setSize(_.width,_.height,!1),I!==null){let Q=I.camera;Q.fov=I.fov,Q.zoom=I.zoom,Q.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,n.isPresenting===!0&&ke("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){o=Q,n.isPresenting===!0&&ke("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Q){if(s=Q,s!==null){if(E=e.getRenderTarget(),s.addEventListener("select",X),s.addEventListener("selectstart",X),s.addEventListener("selectend",X),s.addEventListener("squeeze",X),s.addEventListener("squeezestart",X),s.addEventListener("squeezeend",X),s.addEventListener("end",W),s.addEventListener("inputsourceschange",J),b.xrCompatible!==!0&&await t.makeXRCompatible(),v=e.getPixelRatio(),e.getSize(_),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ce=null,Be=null,$=null;b.depth&&($=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ce=b.stencil?yi:fi,Be=b.stencil?ks:ii);let K={colorFormat:t.RGBA8,depthFormat:$,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(K),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),w=new Sn(d.textureWidth,d.textureHeight,{format:Xn,type:Pn,depthTexture:new ki(d.textureWidth,d.textureHeight,Be,void 0,void 0,void 0,void 0,void 0,void 0,Ce),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Ce={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,Ce),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),w=new Sn(f.framebufferWidth,f.framebufferHeight,{format:Xn,type:Pn,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ye.setContext(s),Ye.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function J(Q){for(let de=0;de<Q.removed.length;de++){let Ce=Q.removed[de],Be=T.indexOf(Ce);Be>=0&&(T[Be]=null,A[Be].disconnect(Ce))}for(let de=0;de<Q.added.length;de++){let Ce=Q.added[de],Be=T.indexOf(Ce);if(Be===-1){for(let K=0;K<A.length;K++)if(K>=T.length){T.push(Ce),Be=K;break}else if(T[K]===null){T[K]=Ce,Be=K;break}if(Be===-1)break}let $=A[Be];$&&$.connect(Ce)}}function G(Q,de){de===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(de.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(s===null)return;let de=Q.near,Ce=Q.far;x.texture!==null&&(x.depthNear>0&&(de=x.depthNear),x.depthFar>0&&(Ce=x.depthFar)),N.near=D.near=R.near=de,N.far=D.far=R.far=Ce,(B!==N.near||k!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),B=N.near,k=N.far),N.layers.mask=Q.layers.mask|6,R.layers.mask=N.layers.mask&-5,D.layers.mask=N.layers.mask&-3;let Be=Q.parent,$=N.cameras;G(N,Be);for(let K=0;K<$.length;K++)G($[K],Be);N.projectionMatrix.copy(R.projectionMatrix),N.projectionMatrixInverse.copy(R.projectionMatrixInverse),I===null&&Q.isPerspectiveCamera&&(I={camera:Q,fov:Q.fov,zoom:Q.zoom}),Z(Q,N,Be)};function Z(Q,de,Ce){Ce===null?Q.matrix.copy(de.matrixWorld):(Q.matrix.copy(Ce.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(de.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(de.projectionMatrix),Q.projectionMatrixInverse.copy(de.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=Ts*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Q){l=Q,d!==null&&(d.fixedFoveation=Q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Q)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(N)},this.getCameraTexture=function(Q){return g[Q]};let he=null;function Te(Q,de){if(h=de.getViewerPose(c||a),p=de,h!==null){let Ce=h.views;f!==null&&(e.setRenderTargetFramebuffer(w,f.framebuffer),e.setRenderTarget(w));let Be=!1;Ce.length!==N.cameras.length&&(N.cameras.length=0,Be=!0);for(let Pe=0;Pe<Ce.length;Pe++){let We=Ce[Pe],tt=null;if(f!==null)tt=f.getViewport(We);else{let j=u.getViewSubImage(d,We);tt=j.viewport,Pe===0&&(e.setRenderTargetTextures(w,j.colorTexture,j.depthStencilTexture),e.setRenderTarget(w))}let ie=O[Pe];ie===void 0&&(ie=new qt,ie.layers.enable(Pe),ie.viewport=new gt,O[Pe]=ie),ie.matrix.fromArray(We.transform.matrix),ie.matrix.decompose(ie.position,ie.quaternion,ie.scale),ie.projectionMatrix.fromArray(We.projectionMatrix),ie.projectionMatrixInverse.copy(ie.projectionMatrix).invert(),ie.viewport.set(tt.x,tt.y,tt.width,tt.height),Pe===0&&(N.matrix.copy(ie.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Be===!0&&N.cameras.push(ie)}let $=s.enabledFeatures;if($&&$.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=n.getBinding();let Pe=u.getDepthInformation(Ce[0]);Pe&&Pe.isValid&&Pe.texture&&x.init(Pe,s.renderState)}if($&&$.includes("camera-access")&&y){e.state.unbindTexture(),u=n.getBinding();for(let Pe=0;Pe<Ce.length;Pe++){let We=Ce[Pe].camera;if(We){let tt=g[We];tt||(tt=new ba,g[We]=tt);let ie=u.getCameraImage(We);tt.sourceTexture=ie}}}}for(let Ce=0;Ce<A.length;Ce++){let Be=T[Ce],$=A[Ce];Be!==null&&$!==void 0&&$.update(Be,de,c||a)}he&&he(Q,de),de.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:de}),p=null}let Ye=new Mm;Ye.setAnimationLoop(Te),this.setAnimationLoop=function(Q){he=Q},this.dispose=function(){}}},Wb=new $e,Lm=new Qe;Lm.set(-1,0,0,0,1,0,0,0,1);function qb(i,e){function t(x,g){x.matrixAutoUpdate===!0&&x.updateMatrix(),g.value.copy(x.matrix)}function n(x,g){g.color.getRGB(x.fogColor.value,Cu(i)),g.isFog?(x.fogNear.value=g.near,x.fogFar.value=g.far):g.isFogExp2&&(x.fogDensity.value=g.density)}function s(x,g,b,E,w){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(x,g):g.isMeshLambertMaterial?(r(x,g),g.envMap&&(x.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(x,g),u(x,g)):g.isMeshPhongMaterial?(r(x,g),h(x,g),g.envMap&&(x.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(x,g),d(x,g),g.isMeshPhysicalMaterial&&f(x,g,w)):g.isMeshMatcapMaterial?(r(x,g),p(x,g)):g.isMeshDepthMaterial?r(x,g):g.isMeshDistanceMaterial?(r(x,g),y(x,g)):g.isMeshNormalMaterial?r(x,g):g.isLineBasicMaterial?(a(x,g),g.isLineDashedMaterial&&o(x,g)):g.isPointsMaterial?l(x,g,b,E):g.isSpriteMaterial?c(x,g):g.isShadowMaterial?(x.color.value.copy(g.color),x.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(x,g){x.opacity.value=g.opacity,g.color&&x.diffuse.value.copy(g.color),g.emissive&&x.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(x.map.value=g.map,t(g.map,x.mapTransform)),g.alphaMap&&(x.alphaMap.value=g.alphaMap,t(g.alphaMap,x.alphaMapTransform)),g.bumpMap&&(x.bumpMap.value=g.bumpMap,t(g.bumpMap,x.bumpMapTransform),x.bumpScale.value=g.bumpScale,g.side===rn&&(x.bumpScale.value*=-1)),g.normalMap&&(x.normalMap.value=g.normalMap,t(g.normalMap,x.normalMapTransform),x.normalScale.value.copy(g.normalScale),g.side===rn&&x.normalScale.value.negate()),g.displacementMap&&(x.displacementMap.value=g.displacementMap,t(g.displacementMap,x.displacementMapTransform),x.displacementScale.value=g.displacementScale,x.displacementBias.value=g.displacementBias),g.emissiveMap&&(x.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,x.emissiveMapTransform)),g.specularMap&&(x.specularMap.value=g.specularMap,t(g.specularMap,x.specularMapTransform)),g.alphaTest>0&&(x.alphaTest.value=g.alphaTest);let b=e.get(g),E=b.envMap,w=b.envMapRotation;E&&(x.envMap.value=E,x.envMapRotation.value.setFromMatrix4(Wb.makeRotationFromEuler(w)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&x.envMapRotation.value.premultiply(Lm),x.reflectivity.value=g.reflectivity,x.ior.value=g.ior,x.refractionRatio.value=g.refractionRatio),g.lightMap&&(x.lightMap.value=g.lightMap,x.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,x.lightMapTransform)),g.aoMap&&(x.aoMap.value=g.aoMap,x.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,x.aoMapTransform))}function a(x,g){x.diffuse.value.copy(g.color),x.opacity.value=g.opacity,g.map&&(x.map.value=g.map,t(g.map,x.mapTransform))}function o(x,g){x.dashSize.value=g.dashSize,x.totalSize.value=g.dashSize+g.gapSize,x.scale.value=g.scale}function l(x,g,b,E){x.diffuse.value.copy(g.color),x.opacity.value=g.opacity,x.size.value=g.size*b,x.scale.value=E*.5,g.map&&(x.map.value=g.map,t(g.map,x.uvTransform)),g.alphaMap&&(x.alphaMap.value=g.alphaMap,t(g.alphaMap,x.alphaMapTransform)),g.alphaTest>0&&(x.alphaTest.value=g.alphaTest)}function c(x,g){x.diffuse.value.copy(g.color),x.opacity.value=g.opacity,x.rotation.value=g.rotation,g.map&&(x.map.value=g.map,t(g.map,x.mapTransform)),g.alphaMap&&(x.alphaMap.value=g.alphaMap,t(g.alphaMap,x.alphaMapTransform)),g.alphaTest>0&&(x.alphaTest.value=g.alphaTest)}function h(x,g){x.specular.value.copy(g.specular),x.shininess.value=Math.max(g.shininess,1e-4)}function u(x,g){g.gradientMap&&(x.gradientMap.value=g.gradientMap)}function d(x,g){x.metalness.value=g.metalness,g.metalnessMap&&(x.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,x.metalnessMapTransform)),x.roughness.value=g.roughness,g.roughnessMap&&(x.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,x.roughnessMapTransform)),g.envMap&&(x.envMapIntensity.value=g.envMapIntensity)}function f(x,g,b){x.ior.value=g.ior,g.diffuseRoughness>0&&(x.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(x.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,x.diffuseRoughnessMapTransform))),g.sheen>0&&(x.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),x.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(x.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,x.sheenColorMapTransform)),g.sheenRoughnessMap&&(x.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,x.sheenRoughnessMapTransform))),g.clearcoat>0&&(x.clearcoat.value=g.clearcoat,x.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(x.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,x.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(x.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===rn&&x.clearcoatNormalScale.value.negate())),g.dispersion>0&&(x.dispersion.value=g.dispersion),g.retroreflectivity>0&&(x.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(x.iridescence.value=g.iridescence,x.iridescenceIOR.value=g.iridescenceIOR,x.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,x.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(x.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,x.iridescenceMapTransform)),g.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),g.transmission>0&&(x.transmission.value=g.transmission,x.transmissionSamplerMap.value=b.texture,x.transmissionSamplerSize.value.set(b.width,b.height),g.transmissionMap&&(x.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,x.transmissionMapTransform)),x.thickness.value=g.thickness,g.thicknessMap&&(x.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=g.attenuationDistance,x.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(x.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(x.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=g.specularIntensity,x.specularColor.value.copy(g.specularColor),g.specularColorMap&&(x.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,x.specularColorMapTransform)),g.specularIntensityMap&&(x.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,x.specularIntensityMapTransform))}function p(x,g){g.matcap&&(x.matcap.value=g.matcap)}function y(x,g){let b=e.get(g).light;x.referencePosition.value.setFromMatrixPosition(b.matrixWorld),x.nearDistance.value=b.shadow.camera.near,x.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Xb(i,e,t,n){let s={},r={};function a(b,E){let w=E.program;n.uniformBlockBinding(b,w,s[b.id])}function o(b,E){let w=s[b.id];w===void 0&&(p(b),w=l(b),s[b.id]=w,b.addEventListener("dispose",x));let A=E.program;n.updateUBOMapping(b,A);let T=e.render.frame;r[b.id]!==T&&(c(b),r[b.id]=T)}function l(b){let E=i.createBuffer(),w=b.__size,A=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,E),i.bufferData(i.UNIFORM_BUFFER,w,A),i.bindBuffer(i.UNIFORM_BUFFER,null),E}function c(b){let E=s[b.id],w=b.uniforms,A=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,E);for(let T=0,_=w.length;T<_;T++){let v=w[T];if(Array.isArray(v))for(let I=0,R=v.length;I<R;I++)h(v[I],T,I,A);else h(v,T,0,A)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(b,E,w,A){if(d(b,E,w,A)===!0){let T=b.__offset,_=b.value;if(Array.isArray(_)){let v=0;for(let I=0;I<_.length;I++){let R=_[I],D=y(R,!0);u(R,b.__data,v),v+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,b.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,T,b.__data)}}function u(b,E,w){typeof b=="number"||typeof b=="boolean"?E[w]=b:b.isMatrix3?(E[w]=b.elements[0],E[w+1]=b.elements[1],E[w+2]=b.elements[2],E[w+3]=0,E[w+4]=b.elements[3],E[w+5]=b.elements[4],E[w+6]=b.elements[5],E[w+7]=0,E[w+8]=b.elements[6],E[w+9]=b.elements[7],E[w+10]=b.elements[8],E[w+11]=0):ArrayBuffer.isView(b)?E.set(b.subarray(0,E.length-w),w):b.toArray(E,w)}function d(b,E,w,A){let T=b.value,_=E+"_"+w;if(Array.isArray(T)){A[_]===void 0&&(A[_]=[]);let v=A[_],I=!1;for(let R=0;R<T.length;R++)f(T[R],v,R)===!0&&(I=!0);return I}return f(T,A,_)}function f(b,E,w){if(E[w]===void 0)return typeof b=="number"||typeof b=="boolean"?E[w]=b:ArrayBuffer.isView(b)?E[w]=b.slice():E[w]=b.clone(),!0;{let A=E[w];if(typeof b=="number"||typeof b=="boolean"){if(A!==b)return E[w]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(A.equals(b)===!1)return A.copy(b),!0}}return!1}function p(b){let E=b.uniforms,w=0,A=16;for(let _=0,v=E.length;_<v;_++){let I=Array.isArray(E[_])?E[_]:[E[_]];for(let R=0,D=I.length;R<D;R++){let O=I[R],N=Array.isArray(O.value)?O.value:[O.value],B=Array.isArray(E[_])||Array.isArray(O.value),k=w;for(let W=0,J=N.length;W<J;W++){let G=N[W],Z=y(G,B),he=w%A,Te=he%Z.boundary,Ye=he+Te;w+=Te,Ye!==0&&A-Ye<Z.storage&&(w+=A-Ye),W===0&&(k=w),w+=Z.storage}let X=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new X((w-k)/Float32Array.BYTES_PER_ELEMENT),O.__offset=k}}let T=w%A;return T>0&&(w+=A-T),b.__size=w,b.__cache={},this}function y(b,E){let w={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(w.boundary=4,w.storage=4):b.isVector2?(w.boundary=8,w.storage=8):b.isVector3||b.isColor?(w.boundary=16,w.storage=12):b.isVector4?(w.boundary=16,w.storage=16):b.isMatrix3?(w.boundary=16,w.storage=48):b.isMatrix4?(w.boundary=16,w.storage=64):b.isTexture?ke("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(w.boundary=16,w.storage=b.byteLength):ke("WebGLRenderer: Unsupported uniform value type.",b),E===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function x(b){let E=b.target;E.removeEventListener("dispose",x),i.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function g(){for(let b in s)i.deleteBuffer(s[b]);s={},r={}}return{bind:a,update:o,dispose:g}}var Yb=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),vi=null;function Kb(){return vi===null&&(vi=new Tr(Yb,16,16,os,kn),vi.name="DFG_LUT",vi.minFilter=Zt,vi.magFilter=Zt,vi.wrapS=Gn,vi.wrapT=Gn,vi.generateMipmaps=!1,vi.needsUpdate=!0),vi}var Ac=class{constructor(e={}){let{canvas:t=Wp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Pn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let y=f,x=new Set([Gl,Hl,zl]),g=new Set([Pn,ii,Ur,ks,Ol,Bl]),b=new Uint32Array(4),E=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,T=null,_=[],v=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=xi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,D=!1,O=null,N=null,B=null,k=null;this._outputColorSpace=Bt;let X=0,W=0,J=null,G=-1,Z=null,he=new gt,Te=new gt,Ye=null,Q=new ze(0),de=0,Ce=t.width,Be=t.height,$=1,K=null,qe=null,Pe=new gt(0,0,Ce,Be),We=new gt(0,0,Ce,Be),tt=!1,ie=new ts,j=new fl,re=!1,Se=!1,be=new $e,nt=new P,He=new gt,ut={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},pt=!1;function vt(){return J===null?$:1}let F=n;function Xt(S,U){return t.getContext(S,U)}let dt,Et,fe,Gt,Xe,je,C,M,z,oe,se,pe,_e,te,ne,ge,Le,L,ee,le,ue,Me,Ee;try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",it,!1),t.addEventListener("webglcontextrestored",Oe,!1),t.addEventListener("webglcontextcreationerror",Ae,!1),F===null){let U="webgl2";if(F=Xt(U,S),F===null)throw Xt(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ze()}catch(S){throw t.removeEventListener("webglcontextlost",it,!1),t.removeEventListener("webglcontextrestored",Oe,!1),t.removeEventListener("webglcontextcreationerror",Ae,!1),Ke("WebGLRenderer: "+S.message),S}function Ze(){dt=new rv(F),dt.init(),ue=new Hb(F,dt),Et=new Ky(F,dt,e,ue),fe=new kb(F,dt),Et.reversedDepthBuffer&&d&&fe.buffers.depth.setReversed(!0),N=F.createFramebuffer(),B=F.createFramebuffer(),k=F.createFramebuffer(),Gt=new lv(F),Xe=new Tb,je=new zb(F,dt,fe,Xe,Et,ue,Gt),C=new sv(R),M=new ox(F),Me=new Xy(F,M),z=new av(F,M,Gt,Me),oe=new hv(F,z,M,Me,Gt),L=new cv(F,Et,je),ne=new $y(Xe),se=new wb(R,C,dt,Et,Me,ne),pe=new qb(R,Xe),_e=new Ab,te=new Nb(dt),Le=new qy(R,C,fe,oe,p,l),ge=new Bb(R,oe,Et),Ee=new Xb(F,Gt,Et,fe),ee=new Yy(F,dt,Gt),le=new ov(F,dt,Gt),Gt.programs=se.programs,R.capabilities=Et,R.extensions=dt,R.properties=Xe,R.renderLists=_e,R.shadowMap=ge,R.state=fe,R.info=Gt}y!==Pn&&(I=new dv(y,t.width,t.height,o,s,r));let ce=new Ku(R,F);this.xr=ce,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let S=dt.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=dt.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return $},this.setPixelRatio=function(S){S===void 0||S===$||($=S,this.setSize(Ce,Be,!1))},this.getSize=function(S){return S.set(Ce,Be)},this.setSize=function(S,U,Y=!0){if(ce.isPresenting){ke("WebGLRenderer: Can't change size while VR device is presenting.");return}Ce=S,Be=U,t.width=Math.floor(S*$),t.height=Math.floor(U*$),Y===!0&&(t.style.width=S+"px",t.style.height=U+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,S,U)},this.getDrawingBufferSize=function(S){return S.set(Ce*$,Be*$).floor()},this.setDrawingBufferSize=function(S,U,Y){Ce=S,Be=U,$=Y,t.width=Math.floor(S*Y),t.height=Math.floor(U*Y),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,S,U)},this.setEffects=function(S){if(y===Pn){Ke("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let U=0;U<S.length;U++)if(S[U].isOutputPass===!0){ke("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(he)},this.getViewport=function(S){return S.copy(Pe)},this.setViewport=function(S,U,Y,H){S.isVector4?Pe.set(S.x,S.y,S.z,S.w):Pe.set(S,U,Y,H),fe.viewport(he.copy(Pe).multiplyScalar(vt()).round())},this.getScissor=function(S){return S.copy(We)},this.setScissor=function(S,U,Y,H){S.isVector4?We.set(S.x,S.y,S.z,S.w):We.set(S,U,Y,H),fe.scissor(Te.copy(We).multiplyScalar(vt()).round())},this.getScissorTest=function(){return tt},this.setScissorTest=function(S){fe.setScissorTest(tt=S)},this.setOpaqueSort=function(S){K=S},this.setTransparentSort=function(S){qe=S},this.getClearColor=function(S){return S.copy(Le.getClearColor())},this.setClearColor=function(){Le.setClearColor(...arguments)},this.getClearAlpha=function(){return Le.getClearAlpha()},this.setClearAlpha=function(){Le.setClearAlpha(...arguments)},this.clear=function(S=!0,U=!0,Y=!0){let H=0;if(S){let V=!1;if(J!==null){let ye=J.texture.format;V=x.has(ye)}if(V){let ye=J.texture.type,Ne=g.has(ye),ve=Le.getClearColor(),Re=Le.getClearAlpha(),Ve=ve.r,Je=ve.g,mt=ve.b;Ne?(b[0]=Ve,b[1]=Je,b[2]=mt,b[3]=Re,F.clearBufferuiv(F.COLOR,0,b)):(E[0]=Ve,E[1]=Je,E[2]=mt,E[3]=Re,F.clearBufferiv(F.COLOR,0,E))}else H|=F.COLOR_BUFFER_BIT}U&&(H|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Y&&(H|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&F.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),O=S},this.dispose=function(){t.removeEventListener("webglcontextlost",it,!1),t.removeEventListener("webglcontextrestored",Oe,!1),t.removeEventListener("webglcontextcreationerror",Ae,!1),I!==null&&I.dispose(),Le.dispose(),_e.dispose(),te.dispose(),je.dispose(),Xe.dispose(),C.dispose(),oe.dispose(),z.dispose(),Me.dispose(),Ee.dispose(),se.dispose(),ce.dispose(),ce.removeEventListener("sessionstart",of),ce.removeEventListener("sessionend",lf),ps.stop()};function it(S){S.preventDefault(),ha("WebGLRenderer: Context Lost."),D=!0}function Oe(){ha("WebGLRenderer: Context Restored."),D=!1;let S=Gt.autoReset,U=ge.enabled,Y=ge.autoUpdate,H=ge.needsUpdate,V=ge.type;Ze(),Gt.autoReset=S,ge.enabled=U,ge.autoUpdate=Y,ge.needsUpdate=H,ge.type=V}function Ae(S){Ke("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function st(S){let U=S.target;U.removeEventListener("dispose",st),Yt(U)}function Yt(S){$n(S),Xe.remove(S)}function $n(S){let U=Xe.get(S).programs;U!==void 0&&(U.forEach(function(Y){se.releaseProgram(Y)}),(S.isShaderMaterial||S.isNodeMaterial)&&se.releaseShaderCache(S))}this.renderBufferDirect=function(S,U,Y,H,V,ye){U===null&&(U=ut);let Ne=V.isMesh&&V.matrixWorld.determinantAffine()<0,ve=R0(S,U,Y,H,V);fe.setMaterial(H,Ne);let Re=Y.index,Ve=1;if(H.wireframe===!0){if(Re=z.getWireframeAttribute(Y),Re===void 0)return;Ve=2}let Je=Y.drawRange,mt=Y.attributes.position,Fe=Je.start*Ve,ft=(Je.start+Je.count)*Ve;ye!==null&&(Fe=Math.max(Fe,ye.start*Ve),ft=Math.min(ft,(ye.start+ye.count)*Ve)),Re!==null?(Fe=Math.max(Fe,0),ft=Math.min(ft,Re.count)):mt!=null&&(Fe=Math.max(Fe,0),ft=Math.min(ft,mt.count));let Vt=ft-Fe;if(Vt<0||Vt===1/0)return;Me.setup(V,H,ve,Y,Re);let Ct,At=ee;if(Re!==null&&(Ct=M.get(Re),At=le,At.setIndex(Ct)),V.isMesh)H.wireframe===!0?(fe.setLineWidth(H.wireframeLinewidth*vt()),At.setMode(F.LINES)):At.setMode(F.TRIANGLES);else if(V.isLine){let ln=H.linewidth;ln===void 0&&(ln=1),fe.setLineWidth(ln*vt()),V.isLineSegments?At.setMode(F.LINES):V.isLineLoop?At.setMode(F.LINE_LOOP):At.setMode(F.LINE_STRIP)}else V.isPoints?At.setMode(F.POINTS):V.isSprite&&At.setMode(F.TRIANGLES);if(V.isBatchedMesh)if(dt.get("WEBGL_multi_draw"))At.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let ln=V._multiDrawStarts,De=V._multiDrawCounts,yn=V._multiDrawCount,bt=Re?M.get(Re).bytesPerElement:1,ms=Xe.get(H).currentProgram.getUniforms();for(let cn=0;cn<yn;cn++)ms.setValue(F,"_gl_DrawID",cn),At.render(ln[cn]/bt,De[cn])}else if(V.isInstancedMesh)At.renderInstances(Fe,Vt,V.count);else if(Y.isInstancedBufferGeometry){let ln=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,De=Math.min(Y.instanceCount,ln);At.renderInstances(Fe,Vt,De)}else At.render(Fe,Vt)};function af(S,U,Y,H){O!==null&&S.isNodeMaterial&&O.setObject(H,S),re===!0&&ne.setState(S,Y,!1),S.transparent===!0&&S.side===pn&&S.forceSinglePass===!1?(S.side=rn,S.needsUpdate=!0,Yr(S,U,H),S.side=qn,S.needsUpdate=!0,Yr(S,U,H),S.side=pn):Yr(S,U,H)}this.compile=function(S,U,Y=null){Y===null&&(Y=S),O!==null&&O.renderStart(S,U,Y),T=te.get(Y),T.init(U),v.push(T),Y.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(T.pushLight(V),V.castShadow&&T.pushShadow(V))}),S!==Y&&S.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(T.pushLight(V),V.castShadow&&T.pushShadow(V))}),T.setupLights(),O!==null&&O.updateLights(T.state.lightsArray),Se=this.localClippingEnabled,re=ne.init(this.clippingPlanes,Se),re===!0&&ne.setGlobalState(this.clippingPlanes,U),O!==null&&ge.render(T.state.shadowsArray,Y,U);let H=new Set;return S.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let ye=V.material;if(ye)if(Array.isArray(ye))for(let Ne=0;Ne<ye.length;Ne++){let ve=ye[Ne];af(ve,Y,U,V),H.add(ve)}else af(ye,Y,U,V),H.add(ye)}),T=v.pop(),O!==null&&O.renderEnd(),H},this.compileAsync=function(S,U,Y=null){let H=this.compile(S,U,Y);return new Promise(V=>{function ye(){if(H.forEach(function(Ne){let Re=Xe.get(Ne).currentProgram;(Re===void 0||Re.isReady())&&H.delete(Ne)}),H.size===0){V(S);return}setTimeout(ye,10)}dt.get("KHR_parallel_shader_compile")!==null?ye():setTimeout(ye,10)})};let oh=null;function E0(S){oh&&oh(S)}function of(){ps.stop()}function lf(){ps.start()}let ps=new Mm;ps.setAnimationLoop(E0),typeof self<"u"&&ps.setContext(self),this.setAnimationLoop=function(S){oh=S,ce.setAnimationLoop(S),S===null?ps.stop():ps.start()},ce.addEventListener("sessionstart",of),ce.addEventListener("sessionend",lf),this.render=function(S,U){if(U!==void 0&&U.isCamera!==!0){Ke("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;O!==null&&O.renderStart(S,U);let Y=ce.enabled===!0&&ce.isPresenting===!0,H=I!==null&&(J===null||Y)&&I.begin(R,J);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ce.enabled===!0&&ce.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(ce.cameraAutoUpdate===!0&&ce.updateCamera(U),U=ce.getCamera()),S.isScene===!0&&S.onBeforeRender(R,S,U,J),T=te.get(S,v.length),T.init(U),T.state.textureUnits=je.getTextureUnits(),v.push(T),be.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?j.setFromArrayCamera(U):ie.setFromProjectionMatrix(be,Vn,U.reversedDepth),Se=this.localClippingEnabled,re=ne.init(this.clippingPlanes,Se),A=_e.get(S,_.length),A.init(),_.push(A),this.info.render.frame++,ce.enabled===!0&&ce.isPresenting===!0){let Ne=R.xr.getDepthSensingMesh();Ne!==null&&lh(Ne,U,-1/0,R.sortObjects)}lh(S,U,0,R.sortObjects),A.finish(),O!==null&&O.updateLights(T.state.lightsArray),R.sortObjects===!0&&A.sort(K,qe),pt=ce.enabled===!1||ce.isPresenting===!1||ce.hasDepthSensing()===!1,pt&&Le.addToRenderList(A,S),this.info.autoReset===!0&&this.info.reset(),re===!0&&ne.beginShadows();let V=T.state.shadowsArray;if(ge.render(V,S,U),re===!0&&ne.endShadows(),(H&&I.hasRenderPass())===!1){let Ne=A.opaque,ve=A.transmissive;if(T.setupLights(),U.isArrayCamera){let Re=U.cameras;if(ve.length>0)for(let Ve=0,Je=Re.length;Ve<Je;Ve++){let mt=Re[Ve];hf(Ne,ve,S,mt)}pt&&Le.render(S);for(let Ve=0,Je=Re.length;Ve<Je;Ve++){let mt=Re[Ve];cf(A,S,mt,mt.viewport)}}else ve.length>0&&hf(Ne,ve,S,U),pt&&Le.render(S),cf(A,S,U)}J!==null&&W===0&&(je.updateMultisampleRenderTarget(J),je.updateRenderTargetMipmap(J)),H&&I.end(R),S.isScene===!0&&S.onAfterRender(R,S,U),Me.resetDefaultState(),G=-1,Z=null,v.pop(),v.length>0?(T=v[v.length-1],je.setTextureUnits(T.state.textureUnits),re===!0&&ne.setGlobalState(R.clippingPlanes,T.state.camera)):T=null,_.pop(),_.length>0?A=_[_.length-1]:A=null,O!==null&&O.renderEnd()};function lh(S,U,Y,H){if(S.visible===!1)return;if(S.layers.test(U.layers)){if(S.isGroup)Y=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(U);else if(S.isLight)T.pushLight(S),S.castShadow&&T.pushShadow(S);else if(S.isSprite){let Ne=U.isArrayCamera?j:ie;if(!S.frustumCulled||S.intersectsFrustum(Ne)){H&&He.setFromMatrixPosition(S.matrixWorld).applyMatrix4(be);let ve=oe.update(S),Re=S.material;Re.visible&&A.push(S,ve,Re,Y,He.z,null,U)}}else if(S.isMesh||S.isLine||S.isPoints){let Ne=U.isArrayCamera?j:ie;if(!S.frustumCulled||S.intersectsFrustum(Ne)){let ve=oe.update(S),Re=S.material;if(H&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),He.copy(S.boundingSphere.center)):(ve.boundingSphere===null&&ve.computeBoundingSphere(),He.copy(ve.boundingSphere.center)),He.applyMatrix4(S.matrixWorld).applyMatrix4(be)),Array.isArray(Re)){let Ve=ve.groups;for(let Je=0,mt=Ve.length;Je<mt;Je++){let Fe=Ve[Je],ft=Re[Fe.materialIndex];ft&&ft.visible&&A.push(S,ve,ft,Y,He.z,Fe,U)}}else Re.visible&&A.push(S,ve,Re,Y,He.z,null,U)}}}let ye=S.children;for(let Ne=0,ve=ye.length;Ne<ve;Ne++)lh(ye[Ne],U,Y,H)}function cf(S,U,Y,H){let{opaque:V,transmissive:ye,transparent:Ne}=S;T.setupLightsView(Y),re===!0&&ne.setGlobalState(R.clippingPlanes,Y),H&&fe.viewport(he.copy(H)),V.length>0&&bo(V,U,Y),ye.length>0&&bo(ye,U,Y),Ne.length>0&&bo(Ne,U,Y),fe.buffers.depth.setTest(!0),fe.buffers.depth.setMask(!0),fe.buffers.color.setMask(!0),fe.setPolygonOffset(!1)}function hf(S,U,Y,H){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[H.id]===void 0){let Fe=dt.has("EXT_color_buffer_half_float")||dt.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[H.id]=new Sn(1,1,{generateMipmaps:!0,type:Fe?kn:Pn,minFilter:_i,samples:Math.max(4,Et.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ot.workingColorSpace})}let ye=T.state.transmissionRenderTarget[H.id],Ne=H.viewport||he;ye.setSize(Ne.z*R.transmissionResolutionScale,Ne.w*R.transmissionResolutionScale);let ve=R.getRenderTarget(),Re=R.getActiveCubeFace(),Ve=R.getActiveMipmapLevel();R.setRenderTarget(ye),R.getClearColor(Q),de=R.getClearAlpha(),de<1&&R.setClearColor(16777215,.5),R.clear(),pt&&Le.render(Y);let Je=R.toneMapping;R.toneMapping=xi;let mt=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),T.setupLightsView(H),re===!0&&ne.setGlobalState(R.clippingPlanes,H),bo(S,Y,H),je.updateMultisampleRenderTarget(ye),je.updateRenderTargetMipmap(ye),dt.has("WEBGL_multisampled_render_to_texture")===!1){let Fe=!1;for(let ft=0,Vt=U.length;ft<Vt;ft++){let Ct=U[ft],{object:At,geometry:ln,material:De,group:yn}=Ct;if(De.side===pn&&At.layers.test(H.layers)){let bt=De.side;De.side=rn,De.needsUpdate=!0,uf(At,Y,H,ln,De,yn),De.side=bt,De.needsUpdate=!0,Fe=!0}}Fe===!0&&(je.updateMultisampleRenderTarget(ye),je.updateRenderTargetMipmap(ye))}R.setRenderTarget(ve,Re,Ve),R.setClearColor(Q,de),mt!==void 0&&(H.viewport=mt),R.toneMapping=Je}function bo(S,U,Y){let H=U.isScene===!0?U.overrideMaterial:null;for(let V=0,ye=S.length;V<ye;V++){let Ne=S[V],{object:ve,geometry:Re,group:Ve}=Ne,Je=Ne.material;Je.allowOverride===!0&&H!==null&&(Je=H),ve.layers.test(Y.layers)&&uf(ve,U,Y,Re,Je,Ve)}}function uf(S,U,Y,H,V,ye){O!==null&&V.isNodeMaterial&&O.setObject(S,V),S.onBeforeRender(R,U,Y,H,V,ye),S.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),V.onBeforeRender(R,U,Y,H,S,ye),V.transparent===!0&&V.side===pn&&V.forceSinglePass===!1?(V.side=rn,V.needsUpdate=!0,R.renderBufferDirect(Y,U,H,V,S,ye),V.side=qn,V.needsUpdate=!0,R.renderBufferDirect(Y,U,H,V,S,ye),V.side=pn):R.renderBufferDirect(Y,U,H,V,S,ye),S.onAfterRender(R,U,Y,H,V,ye)}function df(S){let U=0;for(let Y of S)Y.texture!==null&&U++;return U}function Yr(S,U,Y){U.isScene!==!0&&(U=ut);let H=Xe.get(S),V=T.state.lights,ye=T.state.shadowsArray,Ne=V.state.version,ve=se.getParameters(S,V.state,ye,U,Y,T.state.lightProbeGridArray),Re=se.getProgramCacheKey(ve),Ve=H.programs;H.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?U.environment:null,H.fog=U.fog;let Je=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;H.envMap=C.get(S.envMap||H.environment,Je),H.envMapRotation=H.environment!==null&&S.envMap===null?U.environmentRotation:S.envMapRotation,Ve===void 0&&(S.addEventListener("dispose",st),Ve=new Map,H.programs=Ve,H.programVariants=new Map);let mt=Ve.get(Re);if(mt!==void 0){if(H.currentProgram===mt&&H.lightsStateVersion===Ne)return pf(S,ve),mt}else ve.uniforms=se.getUniforms(S),O!==null&&S.isNodeMaterial&&O.build(S,Y,ve),S.onBeforeCompile(ve,R),mt=se.acquireProgram(ve,Re),Ve.set(Re,mt),H.uniforms=ve.uniforms;let Fe=H.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Fe.clippingPlanes=ne.uniform),pf(S,ve),H.needsLights=I0(S),H.lightsStateVersion=Ne,H.needsLights&&(Fe.ambientLightColor.value=V.state.ambient,Fe.sunLights.value=V.state.sun,Fe.sunLightShadows.value=V.state.sunShadow,Fe.directionalLights.value=V.state.directional,Fe.directionalLightShadows.value=V.state.directionalShadow,Fe.spotLights.value=V.state.spot,Fe.spotLightShadows.value=V.state.spotShadow,Fe.rectAreaLights.value=V.state.rectArea,Fe.ltc_1.value=V.state.rectAreaLTC1,Fe.ltc_2.value=V.state.rectAreaLTC2,Fe.pointLights.value=V.state.point,Fe.pointLightShadows.value=V.state.pointShadow,Fe.hemisphereLights.value=V.state.hemi,Fe.sunShadowMatrix.value=V.state.sunShadowMatrix,Fe.sunShadowCascade.value=V.state.sunShadowCascade,Fe.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Fe.spotLightMatrix.value=V.state.spotLightMatrix,Fe.spotLightMap.value=V.state.spotLightMap,Fe.pointShadowMatrix.value=V.state.pointShadowMatrix),H.numLightProbeGrids=df(T.state.lightProbeGridArray),H.currentProgram=mt,H.uniformsList=null,mt}function A0(S,U,Y,H,V){let ye=Xe.get(S),Ne=ye.currentProgram.id+","+H+","+V,ve=ye.programVariants.get(Ne);return ve===void 0?(ve=Yr(S,U,Y),ye.programVariants.set(Ne,ve)):(ye.currentProgram=ve,ye.uniformsList=null,ye.outputColorSpace=H,ye.toneMapping=V),ve}function ff(S){if(S.uniformsList===null){let U=S.currentProgram.getUniforms();S.uniformsList=Or.seqWithValue(U.seq,S.uniforms)}return S.uniformsList}function pf(S,U){let Y=Xe.get(S);Y.outputColorSpace=U.outputColorSpace,Y.batching=U.batching,Y.batchingColor=U.batchingColor,Y.instancing=U.instancing,Y.instancingColor=U.instancingColor,Y.instancingMorph=U.instancingMorph,Y.skinning=U.skinning,Y.morphTargets=U.morphTargets,Y.morphNormals=U.morphNormals,Y.morphColors=U.morphColors,Y.morphTargetsCount=U.morphTargetsCount,Y.numClippingPlanes=U.numClippingPlanes,Y.numIntersection=U.numClipIntersection,Y.vertexAlphas=U.vertexAlphas,Y.vertexTangents=U.vertexTangents,Y.toneMapping=U.toneMapping}function R0(S,U,Y,H,V){U.isScene!==!0&&(U=ut),je.resetTextureUnits();let ye=U.fog,Ne=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?U.environment:null,ve=J===null?R.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:ot.workingColorSpace,Re=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Ve=C.get(H.envMap||Ne,Re),Je=H.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,mt=!!Y.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Fe=!!Y.morphAttributes.position,ft=!!Y.morphAttributes.normal,Vt=!!Y.morphAttributes.color,Ct=xi;H.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(Ct=R.toneMapping);let At=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,ln=At!==void 0?At.length:0,De=Xe.get(H),yn=T.state.lights;if(re===!0&&(Se===!0||S!==Z)){let Pt=S===Z&&H.id===G;ne.setState(H,S,Pt)}let bt=!1,ms=!1;H.version===De.__version?De.needsLights&&De.lightsStateVersion!==yn.state.version||V.isBatchedMesh&&De.batching===!1||!V.isBatchedMesh&&De.batching===!0||V.isBatchedMesh&&De.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&De.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&De.instancing===!1||!V.isInstancedMesh&&De.instancing===!0||V.isSkinnedMesh&&De.skinning===!1||!V.isSkinnedMesh&&De.skinning===!0||V.isInstancedMesh&&De.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&De.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&De.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&De.instancingMorph===!1&&V.morphTexture!==null||De.envMap!==Ve||H.fog===!0&&De.fog!==ye||De.numClippingPlanes!==void 0&&(De.numClippingPlanes!==ne.numPlanes||De.numIntersection!==ne.numIntersection)||De.vertexAlphas!==Je||De.vertexTangents!==mt||De.morphTargets!==Fe||De.morphNormals!==ft||De.morphColors!==Vt||De.morphTargetsCount!==ln||De.numLightProbeGrids!==df(T.state.lightProbeGridArray)?bt=!0:(De.outputColorSpace!==ve||De.toneMapping!==Ct)&&(ms=!0):(bt=!0,De.__version=H.version);let cn=De.currentProgram;(bt===!0||ms===!0)&&(cn=ms===!0?A0(H,U,V,ve,Ct):Yr(H,U,V),O&&H.isNodeMaterial&&O.onUpdateProgram(H,cn,De));let Mo=!1,$i=!1,gs=!1,_t=cn.getUniforms(),nn=De.uniforms;if(fe.useProgram(cn.program)&&(Mo=!0,$i=!0,gs=!0),H.id!==G&&(G=H.id,$i=!0),Mo||Z!==S){fe.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),_t.setValue(F,"projectionMatrix",S.projectionMatrix),_t.setValue(F,"viewMatrix",S.matrixWorldInverse);let $t=_t.map.cameraPosition;$t!==void 0&&$t.setValue(F,nt.setFromMatrixPosition(S.matrixWorld)),Et.logarithmicDepthBuffer&&_t.setValue(F,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&_t.setValue(F,"isOrthographic",S.isOrthographicCamera===!0),Z!==S&&(Z=S,$i=!0,gs=!0)}if(De.needsLights&&(yn.state.sunShadowMap.length>0&&_t.setValue(F,"sunShadowMap",yn.state.sunShadowMap,je),yn.state.directionalShadowMap.length>0&&_t.setValue(F,"directionalShadowMap",yn.state.directionalShadowMap,je),yn.state.spotShadowMap.length>0&&_t.setValue(F,"spotShadowMap",yn.state.spotShadowMap,je),yn.state.pointShadowMap.length>0&&_t.setValue(F,"pointShadowMap",yn.state.pointShadowMap,je)),V.isSkinnedMesh){_t.setOptional(F,V,"bindMatrix"),_t.setOptional(F,V,"bindMatrixInverse");let Pt=V.skeleton;Pt&&(Pt.boneTexture===null&&Pt.computeBoneTexture(),_t.setValue(F,"boneTexture",Pt.boneTexture,je))}V.isBatchedMesh&&(_t.setOptional(F,V,"batchingTexture"),_t.setValue(F,"batchingTexture",V._matricesTexture,je),_t.setOptional(F,V,"batchingIdTexture"),_t.setValue(F,"batchingIdTexture",V._indirectTexture,je),_t.setOptional(F,V,"batchingColorTexture"),V._colorsTexture!==null&&_t.setValue(F,"batchingColorTexture",V._colorsTexture,je));let Zn=Y.morphAttributes;if((Zn.position!==void 0||Zn.normal!==void 0||Zn.color!==void 0)&&L.update(V,Y,cn),($i||De.receiveShadow!==V.receiveShadow)&&(De.receiveShadow=V.receiveShadow,_t.setValue(F,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&U.environment!==null&&(nn.envMapIntensity.value=U.environmentIntensity),nn.dfgLUT!==void 0&&(nn.dfgLUT.value=Kb()),$i){if(_t.setValue(F,"toneMappingExposure",R.toneMappingExposure),De.needsLights&&C0(nn,gs),ye&&H.fog===!0&&pe.refreshFogUniforms(nn,ye),pe.refreshMaterialUniforms(nn,H,$,Be,T.state.transmissionRenderTarget[S.id]),De.needsLights&&De.numLightProbeGrids>0){let Pt=w,$t=0;for(let li of T.state.lightProbeGridArray)li.texture!==null&&(Pt.textures[$t]=li.texture,Pt.min[$t]=li.boundingBox.min,Pt.max[$t]=li.boundingBox.max,Pt.resolution[$t]=li.resolution,Pt.intensity[$t]=li.intensity,$t++);for(let li in Pt)Pt[li].length=$t;nn.probesSH.value=Pt.textures,nn.probesMin.value=Pt.min,nn.probesMax.value=Pt.max,nn.probesResolution.value=Pt.resolution,nn.probesIntensity.value=Pt.intensity}Or.upload(F,ff(De),nn,je)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(Or.upload(F,ff(De),nn,je),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&_t.setValue(F,"center",V.center),_t.setValue(F,"modelViewMatrix",V.modelViewMatrix),_t.setValue(F,"normalMatrix",V.normalMatrix),_t.setValue(F,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){let Pt=H.uniformsGroups;for(let $t=0,li=Pt.length;$t<li;$t++){let gf=Pt[$t];Ee.update(gf,cn),Ee.bind(gf,cn)}}return cn}function C0(S,U){S.ambientLightColor.needsUpdate=U,S.sunLights.needsUpdate=U,S.sunLightShadows.needsUpdate=U,S.directionalLights.needsUpdate=U,S.directionalLightShadows.needsUpdate=U,S.pointLights.needsUpdate=U,S.pointLightShadows.needsUpdate=U,S.spotLights.needsUpdate=U,S.spotLightShadows.needsUpdate=U,S.rectAreaLights.needsUpdate=U,S.hemisphereLights.needsUpdate=U}function I0(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return X},this.getActiveMipmapLevel=function(){return W},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(S,U,Y){let H=Xe.get(S);H.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Xe.get(S.texture).__webglTexture=U,Xe.get(S.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:Y,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,U){let Y=Xe.get(S);Y.__webglFramebuffer=U,Y.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(S,U=0,Y=0){J=S,X=U,W=Y;let H=null,V=!1,ye=!1;if(S){let ve=Xe.get(S);if(ve.__useDefaultFramebuffer!==void 0){fe.bindFramebuffer(F.FRAMEBUFFER,ve.__webglFramebuffer),he.copy(S.viewport),Te.copy(S.scissor),Ye=S.scissorTest,fe.viewport(he),fe.scissor(Te),fe.setScissorTest(Ye),G=-1;return}else if(ve.__webglFramebuffer===void 0)je.setupRenderTarget(S);else if(ve.__hasExternalTextures)je.rebindTextures(S,Xe.get(S.texture).__webglTexture,Xe.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Je=S.depthTexture;if(ve.__boundDepthTexture!==Je){if(Je!==null&&Xe.has(Je)&&(S.width!==Je.image.width||S.height!==Je.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");je.setupDepthRenderbuffer(S)}}let Re=S.texture;(Re.isData3DTexture||Re.isDataArrayTexture||Re.isCompressedArrayTexture)&&(ye=!0);let Ve=Xe.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ve[U])?H=Ve[U][Y]:H=Ve[U],V=!0):S.samples>0&&je.useMultisampledRTT(S)===!1?H=Xe.get(S).__webglMultisampledFramebuffer:Array.isArray(Ve)?H=Ve[Y]:H=Ve,he.copy(S.viewport),Te.copy(S.scissor),Ye=S.scissorTest}else he.copy(Pe).multiplyScalar($).round(),Te.copy(We).multiplyScalar($).round(),Ye=tt;if(Y!==0&&(H=N),fe.bindFramebuffer(F.FRAMEBUFFER,H)&&fe.drawBuffers(S,H),fe.viewport(he),fe.scissor(Te),fe.setScissorTest(Ye),V){let ve=Xe.get(S.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+U,ve.__webglTexture,Y)}else if(ye){let ve=U;for(let Re=0;Re<S.textures.length;Re++){let Ve=Xe.get(S.textures[Re]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Re,Ve.__webglTexture,Y,ve)}}else if(S!==null&&Y!==0){let ve=Xe.get(S.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ve.__webglTexture,Y)}G=-1};function mf(S){let U=Xe.get(S);return(U.__readFormat!==S.format||U.__readType!==S.type)&&(U.__readFormat=S.format,U.__readType=S.type,U.__formatReadable=Et.textureFormatReadable(S.format),U.__typeReadable=Et.textureTypeReadable(S.type)),U}this.readRenderTargetPixels=function(S,U,Y,H,V,ye,Ne,ve=0){if(!(S&&S.isWebGLRenderTarget)){Ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Re=Xe.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Ne!==void 0&&(Re=Re[Ne]),Array.isArray(Re)&&(Re=Re[0]),Re){let Ve=fe.getBoundFramebuffer(F.READ_FRAMEBUFFER);fe.bindFramebuffer(F.READ_FRAMEBUFFER,Re);try{let Je=S.textures[ve],mt=Je.format,Fe=Je.type;S.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ve);let ft=mf(Je);if(ft.__formatReadable===!1){Ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ft.__typeReadable===!1){Ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=S.width-H&&Y>=0&&Y<=S.height-V&&F.readPixels(U,Y,H,V,ue.convert(mt),ue.convert(Fe),ye)}finally{fe.bindFramebuffer(F.READ_FRAMEBUFFER,Ve)}}},this.readRenderTargetPixelsAsync=async function(S,U,Y,H,V,ye,Ne,ve=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Re=Xe.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Ne!==void 0&&(Re=Re[Ne]),Array.isArray(Re)&&(Re=Re[0]),Re)if(U>=0&&U<=S.width-H&&Y>=0&&Y<=S.height-V){let Ve=fe.getBoundFramebuffer(F.READ_FRAMEBUFFER);fe.bindFramebuffer(F.READ_FRAMEBUFFER,Re);let Je=S.textures[ve],mt=Je.format,Fe=Je.type;S.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ve);let ft=mf(Je);if(ft.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ft.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Vt=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Vt),F.bufferData(F.PIXEL_PACK_BUFFER,ye.byteLength,F.STREAM_READ),F.readPixels(U,Y,H,V,ue.convert(mt),ue.convert(Fe),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),fe.bindFramebuffer(F.READ_FRAMEBUFFER,Ve);let Ct=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await Xp(F,Ct,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Vt),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,ye),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(Vt),F.deleteSync(Ct),ye}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,U=null,Y=0){let H=Math.pow(2,-Y),V=Math.floor(S.image.width*H),ye=Math.floor(S.image.height*H),Ne=U!==null?U.x:0,ve=U!==null?U.y:0;je.setTexture2D(S,0),fe.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,Y,0,0,Ne,ve,V,ye),fe.unbindTexture()},this.copyTextureToTexture=function(S,U,Y=null,H=null,V=0,ye=0){let Ne,ve,Re,Ve,Je,mt,Fe,ft,Vt,Ct=S.isCompressedTexture?S.mipmaps[ye]:S.image;if(Y!==null)Ne=Y.max.x-Y.min.x,ve=Y.max.y-Y.min.y,Re=Y.isBox3?Y.max.z-Y.min.z:1,Ve=Y.min.x,Je=Y.min.y,mt=Y.isBox3?Y.min.z:0;else{let _t=Math.pow(2,-V);Ne=Math.floor(S.width*_t),ve=Math.floor(S.height*_t),S.isDataArrayTexture?Re=Ct.depth:S.isData3DTexture?Re=Math.floor(Ct.depth*_t):Re=1,Ve=0,Je=0,mt=0}H!==null?(Fe=H.x,ft=H.y,Vt=H.z):(Fe=0,ft=0,Vt=0);let At=ue.convert(U.format),ln=ue.convert(U.type),De;U.isData3DTexture?(je.setTexture3D(U,0),De=F.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(je.setTexture2DArray(U,0),De=F.TEXTURE_2D_ARRAY):(je.setTexture2D(U,0),De=F.TEXTURE_2D),fe.activeTexture(F.TEXTURE0),fe.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,U.flipY),fe.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),fe.pixelStorei(F.UNPACK_ALIGNMENT,U.unpackAlignment);let yn=fe.getParameter(F.UNPACK_ROW_LENGTH),bt=fe.getParameter(F.UNPACK_IMAGE_HEIGHT),ms=fe.getParameter(F.UNPACK_SKIP_PIXELS),cn=fe.getParameter(F.UNPACK_SKIP_ROWS),Mo=fe.getParameter(F.UNPACK_SKIP_IMAGES);fe.pixelStorei(F.UNPACK_ROW_LENGTH,Ct.width),fe.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Ct.height),fe.pixelStorei(F.UNPACK_SKIP_PIXELS,Ve),fe.pixelStorei(F.UNPACK_SKIP_ROWS,Je),fe.pixelStorei(F.UNPACK_SKIP_IMAGES,mt);let $i=S.isDataArrayTexture||S.isData3DTexture,gs=U.isDataArrayTexture||U.isData3DTexture;if(S.isDepthTexture){let _t=Xe.get(S),nn=Xe.get(U),Zn=Xe.get(_t.__renderTarget),Pt=Xe.get(nn.__renderTarget);fe.bindFramebuffer(F.READ_FRAMEBUFFER,Zn.__webglFramebuffer),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer);for(let $t=0;$t<Re;$t++)$i&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Xe.get(S).__webglTexture,V,mt+$t),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Xe.get(U).__webglTexture,ye,Vt+$t)),F.blitFramebuffer(Ve,Je,Ve+Ne,Je+ve,Fe,ft,Fe+Ne,ft+ve,F.DEPTH_BUFFER_BIT,F.NEAREST);fe.bindFramebuffer(F.READ_FRAMEBUFFER,null),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(V!==0||S.isRenderTargetTexture||Xe.has(S)){let _t=Xe.get(S),nn=Xe.get(U);fe.bindFramebuffer(F.READ_FRAMEBUFFER,B),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,k);for(let Zn=0;Zn<Re;Zn++)$i?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,_t.__webglTexture,V,mt+Zn):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,_t.__webglTexture,V),gs?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,nn.__webglTexture,ye,Vt+Zn):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,nn.__webglTexture,ye),V!==0?F.blitFramebuffer(Ve,Je,Ve+Ne,Je+ve,Fe,ft,Fe+Ne,ft+ve,F.COLOR_BUFFER_BIT,F.NEAREST):gs?F.copyTexSubImage3D(De,ye,Fe,ft,Vt+Zn,Ve,Je,Ne,ve):F.copyTexSubImage2D(De,ye,Fe,ft,Ve,Je,Ne,ve);fe.bindFramebuffer(F.READ_FRAMEBUFFER,null),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else gs?S.isDataTexture||S.isData3DTexture?F.texSubImage3D(De,ye,Fe,ft,Vt,Ne,ve,Re,At,ln,Ct.data):U.isCompressedArrayTexture?F.compressedTexSubImage3D(De,ye,Fe,ft,Vt,Ct.width,Ct.height,Re,At,Ct.data):F.texSubImage3D(De,ye,Fe,ft,Vt,Ne,ve,Re,At,ln,Ct):S.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,ye,Fe,ft,Ne,ve,At,ln,Ct.data):S.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,ye,Fe,ft,Ct.width,Ct.height,At,Ct.data):F.texSubImage2D(F.TEXTURE_2D,ye,Fe,ft,Ne,ve,At,ln,Ct);fe.pixelStorei(F.UNPACK_ROW_LENGTH,yn),fe.pixelStorei(F.UNPACK_IMAGE_HEIGHT,bt),fe.pixelStorei(F.UNPACK_SKIP_PIXELS,ms),fe.pixelStorei(F.UNPACK_SKIP_ROWS,cn),fe.pixelStorei(F.UNPACK_SKIP_IMAGES,Mo),ye===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&F.generateMipmap(De),fe.unbindTexture()},this.initRenderTarget=function(S){Xe.get(S).__webglFramebuffer===void 0&&je.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?je.setTextureCube(S,0):S.isData3DTexture?je.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?je.setTexture2DArray(S,0):je.setTexture2D(S,0),fe.unbindTexture()},this.resetState=function(){X=0,W=0,J=null,fe.reset(),Me.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ot._getDrawingBufferColorSpace(e),t.unpackColorSpace=ot._getUnpackColorSpace()}};function Dm(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new Ft;l.morphTargetsRelative=o;let c=0;for(let h=0;h<i.length;++h){let u=i[h],d=0,f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in u.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==i[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(u.morphAttributes[p]),f++}if(f!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let p;if(t)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(t){let h=0,u=[];for(let d=0;d<i.length;++d){let f=i[d].index;for(let p=0;p<f.count;++p)u.push(f.getX(p)+h);h+=i[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=Nm(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let y=0;y<a[h].length;++y)f.push(a[h][y][d]);let p=Nm(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function Nm(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){let h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let u=h.isInterleavedBufferAttribute?mn:h.gpuType;if(s===-1&&(s=u),s!==u)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let a=new e(r),o=new Ut(a,t,n),l=0;for(let c=0;c<i.length;++c){let h=i[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let d=0,f=h.count;d<f;d++)for(let p=0;p<t;p++){let y=h.getComponent(d,p);o.setComponent(d+u,p,y)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}var Zb=new Float64Array(1),Fw=new Int32Array(Zb.buffer);function $u(i,e){if(e===yu)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===Fr||e===Ja){let t=i.getIndex();if(t===null){let r=[],a=i.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===Fr)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function Um(i){let e=new Map,t=new Map,n=i.clone();return Fm(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Fm(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)Fm(i.children[n],e.children[n],t)}var Ic=class extends gi{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new nd(t)}),this.register(function(t){return new id(t)}),this.register(function(t){return new sd(t)}),this.register(function(t){return new fd(t)}),this.register(function(t){return new pd(t)}),this.register(function(t){return new md(t)}),this.register(function(t){return new ad(t)}),this.register(function(t){return new od(t)}),this.register(function(t){return new ld(t)}),this.register(function(t){return new cd(t)}),this.register(function(t){return new td(t)}),this.register(function(t){return new hd(t)}),this.register(function(t){return new rd(t)}),this.register(function(t){return new dd(t)}),this.register(function(t){return new ud(t)}),this.register(function(t){return new Qu(t)}),this.register(function(t){return new Pc(t,ct.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Pc(t,ct.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new gd(t)})}load(e,t,n,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=Wi.extractUrlBase(e);a=Wi.resolveURL(c,this.path)}else a=Wi.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Ir(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Hm){try{a[ct.KHR_BINARY_GLTF]=new xd(e)}catch(u){s&&s(u);return}r=JSON.parse(a[ct.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new wd(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],d=r.extensionsRequired||[];switch(u){case ct.KHR_MATERIALS_UNLIT:a[u]=new ed;break;case ct.KHR_DRACO_MESH_COMPRESSION:a[u]=new _d(r,this.dracoLoader);break;case ct.KHR_TEXTURE_TRANSFORM:a[u]=new yd;break;case ct.KHR_MESH_QUANTIZATION:a[u]=new vd;break;default:d.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function Jb(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function zt(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var ct={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Qu=class{constructor(e){this.parser=e,this.name=ct.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new ze(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],bn);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Fs(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Oa(h),c.distance=u;break;case"spot":c=new Fa(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Mi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}},ed=class{constructor(){this.name=ct.KHR_MATERIALS_UNLIT}getMaterialType(){return dn}extendParams(e,t,n){let s=[];e.color=new ze(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],bn),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Bt))}return Promise.all(s)}},td=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},nd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return zt(this.parser,e,this.name)!==null?En:null}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new me(r,r)}return Promise.all(s)}},id=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return zt(this.parser,e,this.name)!==null?En:null}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(s)}},sd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_DISPERSION}getMaterialType(e){return zt(this.parser,e,this.name)!==null?En:null}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},rd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return zt(this.parser,e,this.name)!==null?En:null}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},ad=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_SHEEN}getMaterialType(e){return zt(this.parser,e,this.name)!==null?En:null}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new ze(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],bn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,Bt)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},od=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return zt(this.parser,e,this.name)!==null?En:null}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},ld=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_VOLUME}getMaterialType(e){return zt(this.parser,e,this.name)!==null?En:null}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new ze().setRGB(r[0],r[1],r[2],bn),Promise.all(s)}},cd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_IOR}getMaterialType(e){return zt(this.parser,e,this.name)!==null?En:null}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},hd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_SPECULAR}getMaterialType(e){return zt(this.parser,e,this.name)!==null?En:null}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new ze().setRGB(r[0],r[1],r[2],bn),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,Bt)),Promise.all(s)}},ud=class{constructor(e){this.parser=e,this.name=ct.EXT_MATERIALS_BUMP}getMaterialType(e){return zt(this.parser,e,this.name)!==null?En:null}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},dd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return zt(this.parser,e,this.name)!==null?En:null}extendMaterialParams(e,t){let n=zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},fd=class{constructor(e){this.parser=e,this.name=ct.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},pd=class{constructor(e){this.parser=e,this.name=ct.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}},md=class{constructor(e){this.parser=e,this.name=ct.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}},Pc=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let l=s.byteOffset||0,c=s.byteLength||0,h=s.count,u=s.byteStride,d=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,d,s.mode,s.filter).then(function(f){return f.buffer}):a.ready.then(function(){let f=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(f),h,u,d,s.mode,s.filter),f})})}else return null}},gd=class{constructor(e){this.name=ct.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let c of s.primitives)if(c.mode!==Yn.TRIANGLES&&c.mode!==Yn.TRIANGLE_STRIP&&c.mode!==Yn.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,f=[];for(let p of u){let y=new $e,x=new P,g=new Mn,b=new P(1,1,1),E=new As(p.geometry,p.material,d);for(let A=0;A<d;A++)l.TRANSLATION&&x.fromBufferAttribute(l.TRANSLATION,A),l.ROTATION&&g.fromBufferAttribute(l.ROTATION,A),l.SCALE&&b.fromBufferAttribute(l.SCALE,A),E.setMatrixAt(A,y.compose(x,g,b));let w=null;for(let A in l)if(A==="_COLOR_0"){let T=l[A];E.instanceColor=new Oi(T.array,T.itemSize,T.normalized)}else if(A!=="TRANSLATION"&&A!=="ROTATION"&&A!=="SCALE"){if(w===null){let _=E.geometry;w=new Ft,w.name=_.name;for(let v in _.attributes)w.setAttribute(v,_.attributes[v]);for(let v in _.morphAttributes)w.morphAttributes[v]=_.morphAttributes[v];_.index!==null&&w.setIndex(_.index),w.morphTargetsRelative=_.morphTargetsRelative;for(let v of _.groups)w.addGroup(v.start,v.count,v.materialIndex);_.boundingBox!==null&&(w.boundingBox=_.boundingBox.clone()),_.boundingSphere!==null&&(w.boundingSphere=_.boundingSphere.clone()),w.drawRange.start=_.drawRange.start,w.drawRange.count=_.drawRange.count,w.userData=Object.assign({},_.userData),E.geometry=w}let T=l[A];w.setAttribute(A,new Oi(T.array,T.itemSize,T.normalized))}Wt.prototype.copy.call(E,p),this.parser.assignFinalMaterial(E),f.push(E)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},Hm="glTF",io=12,Om={JSON:1313821514,BIN:5130562},xd=class{constructor(e){this.name=ct.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,io),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Hm)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-io,r=new DataView(e,io),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let l=r.getUint32(a,!0);if(a+=4,l===Om.JSON){let c=new Uint8Array(e,io+a,o);this.content=n.decode(c)}else if(l===Om.BIN){let c=io+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},_d=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ct.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=Md[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=Md[h]||h.toLowerCase();if(a[h]!==void 0){let d=n.accessors[e.attributes[h]],f=zr[d.componentType];c[u]=f.name,l[u]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,d){s.decodeDracoFile(h,function(f){for(let p in f.attributes){let y=f.attributes[p],x=l[p];x!==void 0&&(y.normalized=x)}u(f)},o,c,bn,d)})})}},yd=class{constructor(){this.name=ct.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},vd=class{constructor(){this.name=ct.KHR_MESH_QUANTIZATION}},Lc=class extends mi{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=s-t,u=(n-t)/h,d=u*u,f=d*u,p=e*c,y=p-c,x=-2*f+3*d,g=f-d,b=1-x,E=g-d+u;for(let w=0;w!==o;w++){let A=a[y+w+o],T=a[y+w+l]*h,_=a[p+w+o],v=a[p+w]*h;r[w]=b*A+E*T+x*_+g*v}return r}},jb=new Mn,bd=class extends Lc{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return jb.fromArray(r).normalize().toArray(r),r}},Yn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},zr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Bm={9728:It,9729:Zt,9984:Dr,9985:Ul,9986:Wa,9987:_i},km={33071:Gn,33648:pr,10497:di},Zu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Md={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ls={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Qb={CUBICSPLINE:void 0,LINEAR:ws,STEP:Ss},Ju={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function eM(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new fn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:qn})),i.DefaultMaterial}function Hs(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Mi(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function tM(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let a=[],o=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;a.push(d)}if(s){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;o.push(d)}if(r){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function nM(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function iM(i){let e,t=i.extensions&&i.extensions[ct.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+ju(t.attributes):e=i.indices+":"+ju(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+ju(i.targets[n]);return e}function ju(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Sd(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function sM(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var rM=new $e,wd=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Jb,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,s=-1,r=!1,a=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&a<98?(this.textureLoader=new Ns(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Ba(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Ir(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return Hs(r,o,s),Mi(o,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())r(h,o.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[ct.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){n.load(Wi.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=Zu[s.type],o=zr[s.componentType],l=s.normalized===!0,c=new o(s.count*a);return Promise.resolve(new Ut(c,a,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],l=Zu[s.type],c=zr[s.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,p=s.normalized===!0,y,x;if(f&&f!==u){let g=Math.floor(d/f),b="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+g+":"+s.count,E=t.cache.get(b);E||(y=new c(o,g*f,s.count*f/h),E=new Mr(y,f/h),t.cache.add(b,E)),x=new Sr(E,l,d%f/h,p)}else o===null?y=new c(s.count*l):y=new c(o,d,s.count*l),x=new Ut(y,l,p);if(s.sparse!==void 0){let g=Zu.SCALAR,b=zr[s.sparse.indices.componentType],E=s.sparse.indices.byteOffset||0,w=s.sparse.values.byteOffset||0,A=new b(a[1],E,s.sparse.count*g),T=new c(a[2],w,s.sparse.count*l);o!==null&&(x=new Ut(x.array.slice(),x.itemSize,x.normalized)),x.normalized=!1;for(let _=0,v=A.length;_<v;_++){let I=A[_];if(x.setX(I,T[_*l]),l>=2&&x.setY(I,T[_*l+1]),l>=3&&x.setZ(I,T[_*l+2]),l>=4&&x.setW(I,T[_*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}x.normalized=p}return x})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let s=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let d=(r.samplers||{})[a.sampler]||{};return h.magFilter=Bm[d.magFilter]||Zt,h.minFilter=Bm[d.minFilter]||_i,h.wrapS=km[d.wrapS]||di,h.wrapT=km[d.wrapT]||di,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==It&&h.minFilter!==Zt,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let a=s.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)h=n.getDependency("bufferView",a.bufferView).then(function(d){return new Promise(function(f,p){t.parse(d,f,p)})});else{if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(d){c=!0;let f=new Blob([d],{type:a.mimeType});return l=o.createObjectURL(f),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(d){return new Promise(function(f,p){let y=f;t.isImageBitmapLoader===!0&&(y=function(x){let g=new Jt(x);g.needsUpdate=!0,f(g)}),t.load(Wi.resolveURL(d,r.path),y,void 0,p)})})}let u=h.then(function(d){return c===!0&&o.revokeObjectURL(l),Mi(d,a),d.userData.mimeType=a.mimeType||sM(a.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),d});return this.sourceCache[e]=u,u}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[ct.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[ct.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=r.associations.get(a);a=r.extensions[ct.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Er,Rn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new ns,Rn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return fn}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],a,o={},l=r.extensions||{},c=[];if(l[ct.KHR_MATERIALS_UNLIT]){let u=s[ct.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,r,t))}else{let u=r.pbrMetallicRoughness||{};if(o.color=new ze(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],bn),o.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",u.baseColorTexture,Bt)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=pn);let h=r.alphaMode||Ju.OPAQUE;if(h===Ju.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===Ju.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==dn&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new me(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;o.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&a!==dn&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==dn){let u=r.emissiveFactor;o.emissive=new ze().setRGB(u[0],u[1],u[2],bn)}return r.emissiveTexture!==void 0&&a!==dn&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Bt)),Promise.all(c).then(function(){let u=new a(o);return r.name&&(u.name=r.name),Mi(u,r),t.associations.set(u,{materials:e}),r.extensions&&Hs(s,u,r),u})}createUniqueName(e){let t=Rt.sanitizeNodeName(e||"");if(this.nodeNamesUsed.has(t)){let n=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,n),t+"_"+n}else return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[ct.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return zm(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],h=iM(c),u=s[h];if(u)a.push(u.promise);else{let d;c.extensions&&c.extensions[ct.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=zm(new Ft,c,t),c.mode===Yn.TRIANGLE_STRIP?d=d.then(f=>$u(f,Ja)):c.mode===Yn.TRIANGLE_FAN&&(d=d.then(f=>$u(f,Fr))),s[h]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?eM(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let f=0,p=h.length;f<p;f++){let y=h[f],x=a[f],g,b=c[f];if(x.mode===Yn.TRIANGLES||x.mode===Yn.TRIANGLE_STRIP||x.mode===Yn.TRIANGLE_FAN||x.mode===void 0){let E=r.isSkinnedMesh===!0,w=y.hasAttribute("skinIndex")&&y.hasAttribute("skinWeight");E&&w===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=E&&w?new ga(y,b):new lt(y,b),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(x.mode===Yn.LINES)g=new Cs(y,b);else if(x.mode===Yn.LINE_STRIP)g=new Rs(y,b);else if(x.mode===Yn.LINE_LOOP)g=new _a(y,b);else if(x.mode===Yn.POINTS)g=new Is(y,b);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+x.mode);Object.keys(g.geometry.morphAttributes).length>0&&nM(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),Mi(g,r),x.extensions&&Hs(s,g,x),t.assignFinalMaterial(g),u.push(g)}for(let f=0,p=u.length;f<p;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&Hs(s,u[0],r),u[0];let d=new Dt;r.extensions&&Hs(s,d,r),t.associations.set(d,{meshes:e});for(let f=0,p=u.length;f<p;f++)d.add(u[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new qt(bc.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Us(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Mi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),a=s,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let d=new $e;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new xa(o,l)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],l=[],c=[],h=[];for(let u=0,d=s.channels.length;u<d;u++){let f=s.channels[u],p=s.samplers[f.sampler],y=f.target,x=y.node,g=s.parameters!==void 0?s.parameters[p.input]:p.input,b=s.parameters!==void 0?s.parameters[p.output]:p.output;y.node!==void 0&&(a.push(this.getDependency("node",x)),o.push(this.getDependency("accessor",g)),l.push(this.getDependency("accessor",b)),c.push(p),h.push(y))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],p=u[2],y=u[3],x=u[4],g=[];for(let E=0,w=d.length;E<w;E++){let A=d[E],T=f[E],_=p[E],v=y[E],I=x[E];if(A===void 0)continue;A.updateMatrix&&A.updateMatrix();let R=n._createAnimationTracks(A,T,_,v,I);if(R)for(let D=0;D<R.length;D++)g.push(R[D])}let b=new Na(r,void 0,g);return Mi(b,s),b})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=s.weights.length;l<c;l++)o.morphTargetInfluences[l]=s.weights[l]}),a})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let c=0,h=o.length;c<h;c++)a.push(n.getDependency("node",o[c]));let l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,rM)});for(let f=0,p=u.length;f<p;f++)h.add(u[f]);if(h.userData.pivot!==void 0&&u.length>0){let f=h.userData.pivot,p=u[0];h.pivot=new P().fromArray(f),h.position.x-=f[0],h.position.y-=f[1],h.position.z-=f[2],p.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let h;if(r.isBone===!0?h=new wr:c.length>1?h=new Dt:c.length===1?h=c[0]:h=new Wt,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=a),Mi(h,r),r.extensions&&Hs(n,h,r),r.matrix!==void 0){let u=new $e;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let u=s.associations.get(h);s.associations.set(h,{...u})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new Dt;n.name&&(r.name=s.createUniqueName(n.name)),Mi(r,n),n.extensions&&Hs(t,r,n);let a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(s.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++){let d=l[h];d.parent!==null?r.add(Um(d)):r.add(d)}let c=h=>{let u=new Map;for(let[d,f]of s.associations)(d instanceof Rn||d instanceof Jt)&&u.set(d,f);return h.traverse(d=>{let f=s.associations.get(d);f!=null&&u.set(d,f)}),u};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){let a=[],o=e.name?e.name:e.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}ls[r.path]===ls.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(o);let h;switch(ls[r.path]){case ls.weights:h=Hi;break;case ls.rotation:h=Gi;break;case ls.translation:case ls.scale:h=ss;break;default:n.itemSize===1?h=Hi:h=ss;break}let u=s.interpolation!==void 0?Qb[s.interpolation]:ws,d=this._getArrayFromAccessor(n);for(let f=0,p=l.length;f<p;f++){let y=new h(l[f]+"."+ls[r.path],t.array,d,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(y),a.push(y)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Sd(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Gi?bd:Lc;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function aM(i,e,t){let n=e.attributes,s=new wn;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new P(l[0],l[1],l[2]),new P(c[0],c[1],c[2])),o.normalized){let h=Sd(zr[o.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new P,l=new P;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],f=d.min,p=d.max;if(f!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(p[2]))),d.normalized){let y=Sd(zr[d.componentType]);l.multiplyScalar(y)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;let a=new An;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function zm(i,e,t){let n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){i.setAttribute(o,l)})}for(let a in n){let o=Md[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){let a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return ot.workingColorSpace!==bn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ot.workingColorSpace}" not supported.`),Mi(i,e),aM(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?tM(i,e.targets,t):i})}var Nc=class extends lt{constructor(e,t={}){super(e),this.isWater=!0;let n=this,s=t.textureWidth!==void 0?t.textureWidth:512,r=t.textureHeight!==void 0?t.textureHeight:512,a=t.clipBias!==void 0?t.clipBias:0,o=t.alpha!==void 0?t.alpha:1,l=t.time!==void 0?t.time:0,c=t.waterNormals!==void 0?t.waterNormals:null,h=t.sunDirection!==void 0?t.sunDirection:new P(.70707,.70707,0),u=new ze(t.sunColor!==void 0?t.sunColor:16777215),d=new ze(t.waterColor!==void 0?t.waterColor:8355711),f=t.eye!==void 0?t.eye:new P(0,0,0),p=t.distortionScale!==void 0?t.distortionScale:20,y=t.side!==void 0?t.side:qn,x=t.fog!==void 0?t.fog:!1,g=new On,b=new P,E=new P,w=new P,A=new $e,T=new P(0,0,-1),_=new gt,v=new P,I=new P,R=new gt,D=new $e,O=new qt,N=new Sn(s,r,{type:kn}),B={name:"MirrorShader",uniforms:Qa.merge([we.fog,we.lights,{normalSampler:{value:null},mirrorSampler:{value:null},alpha:{value:1},time:{value:0},size:{value:1},distortionScale:{value:20},textureMatrix:{value:new $e},sunColor:{value:new ze(8355711)},sunDirection:{value:new P(.70707,.70707,0)},eye:{value:new P},waterColor:{value:new ze(5592405)}}]),vertexShader:`
				uniform mat4 textureMatrix;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				#include <common>
				#include <fog_pars_vertex>
				#include <shadowmap_pars_vertex>
				#include <logdepthbuf_pars_vertex>

				void main() {
					mirrorCoord = modelMatrix * vec4( position, 1.0 );
					worldPosition = mirrorCoord.xyzw;
					mirrorCoord = textureMatrix * mirrorCoord;
					vec4 mvPosition =  modelViewMatrix * vec4( position, 1.0 );
					gl_Position = projectionMatrix * mvPosition;

				#include <beginnormal_vertex>
				#include <defaultnormal_vertex>
				#include <logdepthbuf_vertex>
				#include <fog_vertex>
				#include <shadowmap_vertex>
			}`,fragmentShader:`
				uniform sampler2D mirrorSampler;
				uniform float alpha;
				uniform float time;
				uniform float size;
				uniform float distortionScale;
				uniform sampler2D normalSampler;
				uniform vec3 sunColor;
				uniform vec3 sunDirection;
				uniform vec3 eye;
				uniform vec3 waterColor;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				vec4 getNoise( vec2 uv ) {
					vec2 uv0 = uv * ( 1.0 / 103.0 ) + time * vec2( 1.0 / 17.0, 1.0 / 29.0 );
					vec2 uv1 = uv * ( 1.0 / 107.0 ) - time * vec2( - 1.0 / 19.0, 1.0 / 31.0 );
					vec2 uv2 = uv * vec2( 1.0 / 8907.0, 1.0 / 9803.0 ) + time * vec2( 1.0 / 101.0, 1.0 / 97.0 );
					vec2 uv3 = uv * vec2( 1.0 / 1091.0, 1.0 / 1027.0 ) - time * vec2( 1.0 / 109.0, - 1.0 / 113.0 );
					vec4 noise = texture2D( normalSampler, uv0 ) +
						texture2D( normalSampler, uv1 ) +
						texture2D( normalSampler, uv2 ) +
						texture2D( normalSampler, uv3 );
					return noise * 0.5 - 1.0;
				}

				void sunLight( const vec3 surfaceNormal, const vec3 eyeDirection, float shiny, float spec, float diffuse, inout vec3 diffuseColor, inout vec3 specularColor ) {
					vec3 reflection = reflect( - sunDirection, surfaceNormal );
					float direction = max( 0.0, dot( eyeDirection, reflection ) );
					specularColor += pow( direction, shiny ) * sunColor * spec;
					diffuseColor += max( dot( sunDirection, surfaceNormal ), 0.0 ) * sunColor * diffuse;
				}

				#include <common>
				#include <packing>
				#include <bsdfs>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <lights_pars_begin>
				#include <shadowmap_pars_fragment>
				#include <shadowmask_pars_fragment>

				void main() {

					#include <logdepthbuf_fragment>
					vec4 noise = getNoise( worldPosition.xz * size );
					vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) );

					vec3 diffuseLight = vec3(0.0);
					vec3 specularLight = vec3(0.0);

					vec3 worldToEye = eye - worldPosition.xyz;
					float invDistance = inversesqrt( dot( worldToEye, worldToEye ) );
					vec3 eyeDirection = worldToEye * invDistance;
					sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );

					vec2 viewRight = vec2( viewMatrix[ 0 ][ 0 ], viewMatrix[ 2 ][ 0 ] );
					vec2 normalTilt = vec2(
						surfaceNormal.x * viewRight.x + surfaceNormal.z * viewRight.y,
						surfaceNormal.z * viewRight.x - surfaceNormal.x * viewRight.y
					);
					vec2 distortion = - normalTilt * ( 0.001 + invDistance ) * distortionScale;
					vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );

					float theta = max( dot( eyeDirection, surfaceNormal ), 0.0 );
					float oneMinusTheta = 1.0 - theta;
					float oneMinusTheta2 = oneMinusTheta * oneMinusTheta;
					float reflectance = 0.02 + 0.98 * ( oneMinusTheta2 * oneMinusTheta2 * oneMinusTheta );
					vec3 scatter = theta * waterColor;
					float shadowMask = getShadowMask();
					vec3 albedo = mix( ( diffuseLight * 0.3 + scatter ) * shadowMask, reflectionSample + specularLight * shadowMask, reflectance );
					vec3 outgoingLight = albedo;
					gl_FragColor = vec4( outgoingLight, alpha );

					#include <tonemapping_fragment>
					#include <colorspace_fragment>
					#include <fog_fragment>	
				}`},k=new Tn({name:B.name,uniforms:Qa.clone(B.uniforms),vertexShader:B.vertexShader,fragmentShader:B.fragmentShader,transparent:o<1,lights:!0,side:y,fog:x});k.uniforms.mirrorSampler.value=N.texture,k.uniforms.textureMatrix.value=D,k.uniforms.alpha.value=o,k.uniforms.time.value=l,k.uniforms.normalSampler.value=c,k.uniforms.sunColor.value=u,k.uniforms.waterColor.value=d,k.uniforms.sunDirection.value=h,k.uniforms.distortionScale.value=p,k.uniforms.eye.value=f,n.material=k,n.onBeforeRender=function(X,W,J){if(E.setFromMatrixPosition(n.matrixWorld),w.setFromMatrixPosition(J.matrixWorld),A.extractRotation(n.matrixWorld),b.set(0,0,1),b.applyMatrix4(A),v.subVectors(E,w),v.dot(b)>0)return;v.reflect(b).negate(),v.add(E),A.extractRotation(J.matrixWorld),T.set(0,0,-1),T.applyMatrix4(A),T.add(w),I.subVectors(E,T),I.reflect(b).negate(),I.add(E),O.position.copy(v),O.up.set(0,1,0),O.up.applyMatrix4(A),O.up.reflect(b),O.lookAt(I),O.far=J.far,O.updateMatrixWorld(),O.projectionMatrix.copy(J.projectionMatrix),D.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),D.multiply(O.projectionMatrix),D.multiply(O.matrixWorldInverse),g.setFromNormalAndCoplanarPoint(b,E),g.applyMatrix4(O.matrixWorldInverse),_.set(g.normal.x,g.normal.y,g.normal.z,g.constant);let G=O.projectionMatrix;R.x=(Math.sign(_.x)+G.elements[8])/G.elements[0],R.y=(Math.sign(_.y)+G.elements[9])/G.elements[5],R.z=-1,R.w=(1+G.elements[10])/G.elements[14],_.multiplyScalar(2/_.dot(R)),G.elements[2]=_.x,G.elements[6]=_.y,G.elements[10]=_.z+1-a,G.elements[14]=_.w,f.setFromMatrixPosition(J.matrixWorld);let Z=X.getRenderTarget(),he=X.xr.enabled,Te=X.shadowMap.autoUpdate;n.visible=!1,X.xr.enabled=!1,X.shadowMap.autoUpdate=!1,X.setRenderTarget(N),X.state.buffers.depth.setMask(!0),X.autoClear===!1&&X.clear(),X.render(W,O),n.visible=!0,X.xr.enabled=he,X.shadowMap.autoUpdate=Te,X.setRenderTarget(Z);let Ye=J.viewport;Ye!==void 0&&X.state.viewport(Ye)},this.dispose=()=>{super.dispose(),N.dispose(),n.material.dispose()}}};var ae=i=>document.getElementById(i),Ht=(i,e,t)=>i<e?e:i>t?t:i,Gs=(i,e,t)=>i+(e-i)*t,xe=(i,e)=>i+Math.random()*(e-i),wt=i=>i[Math.random()*i.length|0],oM=i=>{let e=parseInt(i.slice(1),16);return[e>>16&255,e>>8&255,e&255]},Si=/iPhone|iPad|iPod|Android/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform),xt={get(i,e){try{let t=localStorage.getItem("dd2_"+i);return t==null?e:JSON.parse(t)}catch{return e}},set(i,e){try{localStorage.setItem("dd2_"+i,JSON.stringify(e))}catch{}}};async function zc(i){let e=window.DD_EMBED;if(e&&e[i+".gz"]){let n=atob(e[i+".gz"]),s=new Uint8Array(n.length);for(let r=0;r<n.length;r++)s[r]=n.charCodeAt(r);return new Response(new Blob([s]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()}if(e&&e[i]){let n=atob(e[i]),s=new Uint8Array(n.length);for(let r=0;r<n.length;r++)s[r]=n.charCodeAt(r);return s.buffer}let t=await fetch("assets/"+i+"?v="+i0);if(!t.ok)throw new Error(i+" "+t.status);return t.arrayBuffer()}var i0="2.0.1",Ys={d1a:{who:"doris",text:"Morning, rookie. I'm Doris, dispatch. I've been here thirty-one years. Don't ask me how I feel about it."},d1b:{who:"doris",text:"Cars need the bridge down. Boats need it up. Everybody needs it right now. That's the whole job."},d1c:{who:"doris",text:"Here comes a sailboat. Hold lift until the tower light turns green. Then let her through."},d1d:{who:"doris",text:"Now lower it, before the commuters learn new words."},d1e:{who:"doris",text:"Nobody sank. I'll put that in the file."},d2a:{who:"doris",text:"Tuesday. Use the radio today. Captains will wait if you ask. They will not enjoy it."},d2b:{who:"doris",text:"Five sailboats in a row. Lift once, let them all through, and I'll pretend to be impressed."},d3a:{who:"doris",text:"There's a man here with a laser pointer. I've hidden the good coffee."},d3b:{who:"doris",text:"Motor's jammed! Hit lift like it owes you money."},d4a:{who:"doris",text:"Fog's in. Some folks say there's a ghost ship. I say there's a ship with bad paperwork."},d4b:{who:"doris",text:"That one's not on my list. It hasn't been on anyone's list since 1898."},d4c:{who:"doris",text:"I'm not putting that in the log."},d5a:{who:"doris",text:"It's Friday. Pruitt has twenty dollars on you not making it. I took the other side."},d5b:{who:"doris",text:"The robot has the controls! Hold lift to take them back. Be firm. It's only a toaster with a pension."},d5c:{who:"doris",text:"Pay up, Dale."},d6a:{who:"doris",text:"Fireworks tonight, and the Carolina Dream's coming through. She's the tallest thing on this river, besides Preston's opinion of himself."},d6b:{who:"doris",text:"Big ship inbound. All the way up. One hundred percent. No heroics."},d6c:{who:"doris",text:"That was... fine. Don't let it go to your head."},d7a:{who:"doris",text:"Hurricane Bernice is an hour out. The robot quit. You're the only one who can work this bridge."},d7b:{who:"doris",text:"Everyone's leaving the beach at once. Keep the cars moving, and get those boats in."},d7c:{who:"doris",text:"We've lost power! Crank it by hand! Tap lift, as fast as you can!"},d7d:{who:"doris",text:"A cargo ship broke loose upriver. Nobody's steering. She won't stop, so you'd better be up."},d7e:{who:"doris",text:"Everybody's home. Every car, every boat. Thirty-one years, and I've never seen a shift like that."},damb:{who:"doris",text:"Ambulance on the bridge. Clear them a lane."},damb2:{who:"doris",text:"Ambulance is through. Nice work."},dsurge:{who:"doris",text:"Festival just let out. That's every car in the county."},dscr1:{who:"doris",text:"That was the sound of paperwork."},dscr2:{who:"doris",text:"You hit a boat. On purpose, or just generally?"},dperf:{who:"doris",text:"Not one honk. I checked twice."},dend:{who:"doris",text:"Shift's over. Go home."},p1:{who:"pruitt",text:"I'm Superintendent Pruitt. The last operator lasted four days. I give you till Friday."},p2:{who:"pruitt",text:"Every scrape comes out of my budget. And my budget comes out of you."},p3:{who:"pruitt",text:"Meet Preston. He's from the future. He's cheaper than you."},p5:{who:"pruitt",text:"It's Friday! I've already cleaned out your locker. It had a sandwich in it. It was good."},p5b:{who:"pruitt",text:"Twenty dollars. Fine. Double or nothing on Sunday."},p6:{who:"pruitt",text:"If you scratch that cruise ship, I will personally learn your middle name."},p7:{who:"pruitt",text:"I'm told I owe you an apology. This is me, being told."},p7b:{who:"pruitt",text:"You saved the bridge, the boats, and my pension. You start Monday. Full time. Don't smile at me."},ps1:{who:"pruitt",text:"What was that noise? Tell me that was a bird!"},ps2:{who:"pruitt",text:"I felt that in my office. In Raleigh!"},v3:{who:"preston",text:"Hi! Preston Vance, EfficiSpan. We're disrupting bridges. Say hello to AutoLift 3000."},v3b:{who:"preston",text:"No offense, but you're what we call a legacy component."},v5:{who:"preston",text:"AutoLift is taking over now. Relax. It's been tested on almost one bridge."},v5b:{who:"preston",text:"That's not a malfunction. That's a learning opportunity."},v6:{who:"preston",text:"My slide deck says this can't happen."},v7:{who:"preston",text:"The robot's under water and I'm in Ohio. Best of luck!"},a5:{who:"auto",text:"Hello. I am AutoLift 3000. I am lowering the bridge. You are welcome."},a5b:{who:"auto",text:"Boat detected. Boat is incorrect. Lowering."},a5c:{who:"auto",text:"Manual override accepted. I will remember this."},a7:{who:"auto",text:"Water detected in my everything. Goodbye."},b_ack:{who:"bubba",text:"Copy that, bridge. I'll hold her. I ain't happy, but I'll hold her."},b_ack2:{who:"bubba",text:"Holding. Got a sandwich going anyway."},b_go:{who:"bubba",text:"About time! Comin' through!"},b_cant:{who:"bubba",text:"Can't stop, bridge! This barge don't have brakes, it's got a prayer!"},b_defy:{who:"bubba",text:"That's it. I'm comin' through. Lift it or lose it!"},b_thx:{who:"bubba",text:"Smooth as gravy, bridge. Thank you."},b_scr:{who:"bubba",text:"That was my crane! I just painted that crane!"},b_wait:{who:"bubba",text:"I could've paddled to Southport by now."},m_ack:{who:"marge",text:"Holding, darling. The wind and I will wait."},m_go:{who:"marge",text:"Lovely. Sails up!"},m_cant:{who:"marge",text:"I can't stop, dear, I'm at the mercy of the wind!"},m_defy:{who:"marge",text:"I've waited long enough. Mind my mast!"},m_thx:{who:"marge",text:"Beautiful lift! I'd tip you if I could reach."},m_scr:{who:"marge",text:"My mast! That's a family mast!"},m_wait:{who:"marge",text:"My tea's gone cold, bridge. Twice."},l_ack:{who:"lars",text:"Holding position. This costs four thousand dollars a minute. I'm sending the bill."},l_go:{who:"lars",text:"Finally. Full ahead."},l_cant:{who:"lars",text:"Negative. This ship takes two miles to stop. You have two hundred feet."},l_defy:{who:"lars",text:"I have bananas. They are not patient. Coming through."},l_thx:{who:"lars",text:"Clean pass. The bananas thank you."},l_scr:{who:"lars",text:"You have scratched forty thousand tons of ship!"},l_wait:{who:"lars",text:"The bananas are turning brown, bridge."},c_ack:{who:"tarquin",text:"Carolina Dream, holding. I've two thousand guests and one working buffet."},c_go:{who:"tarquin",text:"Splendid. Proceeding."},c_cant:{who:"tarquin",text:"I'm afraid stopping is quite out of the question."},c_defy:{who:"tarquin",text:"The midnight buffet waits for no bridge. Coming through."},c_thx:{who:"tarquin",text:"Perfectly done, bridge. The guests are waving. Some of them are sober."},c_scr:{who:"tarquin",text:"Good heavens. Was that us, or you?"},c_wait:{who:"tarquin",text:"The guests are beginning to discuss refunds."},r_ack:{who:"ray",text:"Aye, holdin'! But the bachelorette party be restless!"},r_go:{who:"ray",text:"Arr! Hoist the, uh, the rope thing!"},r_cant:{who:"ray",text:"Can't stop! Never learned how!"},r_defy:{who:"ray",text:"The bar closes at ten! Comin' through!"},r_thx:{who:"ray",text:"Ye have me thanks, and a coupon for ten percent off!"},r_scr:{who:"ray",text:"Me mast! That's a rental!"},r_wait:{who:"ray",text:"We've sung every sea shanty I know. Both of 'em."},j1:{who:"dj",text:"Good morning, Wilmington! This is the WILM Bridge Report. There's a new hand at the lift, and traffic's only backed up to Leland."},j2:{who:"dj",text:"Tuesday on the river. The boats are tall, and the tempers are short."},j3:{who:"dj",text:"Word is a robot's after the bridge job. The robot could not be reached for comment. It was updating."},j4:{who:"dj",text:"Fog warning for the Cape Fear. If you see a ship with no crew, please don't wave."},j5:{who:"dj",text:"It's Friday, it's festival weekend, and everyone you've ever met is on the bridge."},j6:{who:"dj",text:"Fireworks at nine, folks. Drivers, please watch the road, not the sky."},j7:{who:"dj",text:"This is not a drill. Bernice is coming ashore. Get home, get safe, and thank your bridge operator."},jg:{who:"dj",text:"A flawless shift! Somebody give that operator a raise. Not me. But somebody."},jm:{who:"dj",text:"Some honking, some yelling, some boats. Classic Wilmington."},jb:{who:"dj",text:"If you're just tuning in, avoid the bridge. Avoid the river. Avoid everything."},je:{who:"dj",text:"The sun's out, the bridge is up, and so is our operator's salary. Slightly."},ch1:{who:"chris",text:"Thirty years of bankruptcy court. I can handle a bridge."},ch2:{who:"chris",text:"Everybody gets a fresh start. Including that guy's mast."},ch3:{who:"chris",text:"Objection!"},chw:{who:"chris",text:"Folks, hang in there. Relief is coming."},su1:{who:"susan",text:"All right, let's do this properly."},su2:{who:"susan",text:"Nobody panic. I've seen worse. I've seen our garage."},su3:{who:"susan",text:"Well, that's going on the list."},suw:{who:"susan",text:"Thank you for waiting, everybody! You're doing great!"},do1:{who:"dottie",text:"I ran the quarter mile in nine seconds flat. This bridge can keep up."},do2:{who:"dottie",text:"Now that's how you burn a little grease."},do3:{who:"dottie",text:"Rubbin' is racin', honey."},dow:{who:"dottie",text:"Cool your engines, sugar!"},mo1:{who:"mo",text:"Big Mo's on the bridge. Nobody goes hungry, nobody goes swimming."},mo2:{who:"mo",text:"That's a chef's kiss right there."},mo3:{who:"mo",text:"Ooh. Send that one back to the kitchen."},mow:{who:"mo",text:"Free hush puppies for anybody who's not honking!"},w1:{who:"driverA",text:"My GPS said four minutes. Four!"},w2:{who:"driverA",text:"Is that boat paying for my coffee?"},w3:{who:"driverA",text:"I can see my house from here!"},w4:{who:"driverA",text:"Fine! I'm moving to Leland!"},w5:{who:"driverA",text:"Every. Single. Morning."},x1:{who:"driverB",text:"I want to speak to the river's manager!"},x2:{who:"driverB",text:"Just build a tunnel!"},x3:{who:"driverB",text:"My ice cream is soup now."},x4:{who:"driverB",text:"Hey! That gull took my sandwich!"},x5:{who:"driverB",text:"Honk if you love waiting!"}},Dd={doris:{name:"Doris, Dispatch",radio:1},pruitt:{name:"Supt. Pruitt"},preston:{name:"Preston Vance, EfficiSpan"},auto:{name:"AutoLift 3000"},bubba:{name:"Capt. Bubba",radio:1},marge:{name:"Capt. Marge",radio:1},lars:{name:"Capt. Lars",radio:1},tarquin:{name:"Capt. Tarquin",radio:1},ray:{name:"Capt. Ray, Party Pirate",radio:1},dj:{name:"WILM Bridge Report",radio:1},chris:{name:"Christopher"},susan:{name:"Susan"},patches:{name:"Patches"},dottie:{name:"Dottie"},mo:{name:"Big Mo"},driverA:{name:"A driver"},driverB:{name:"Another driver"}},Nn={chris:{name:"Christopher",perk:"Fresh Start",desc:"First scrape each shift is forgiven. The rest cost half.",v:["ch1","ch2","ch3","chw"],fig:{skin:"#e8b48f",shirt:"#b3202c",pants:"#3a4a63",hair:"short",hc:"#5b4a3c"}},susan:{name:"Susan",perk:"Smooth Talker",desc:"Captains hold 40% longer before they lose patience.",v:["su1","su2","su3","suw"],fig:{skin:"#f0c0a0",shirt:"#6e2236",pants:"#4a5a78",hair:"long",hc:"#c98a4e"}},patches:{name:"Patches",perk:"Good Boy",desc:"Barks to calm drivers twice as often. Gulls stay away.",v:[],fig:{}},dottie:{name:"Dottie Lafayette",perk:"Lead Foot",desc:"Retired drag racer. The span moves 25% faster.",v:["do1","do2","do3","dow"],fig:{skin:"#efc3a4",shirt:"#e0392e",pants:"#f3f0ea",hair:"curl",hc:"#f1eef2"}},mo:{name:"Big Mo",perk:"Free Hush Puppies",desc:"Food truck legend. Drivers wait 30% longer.",v:["mo1","mo2","mo3","mow"],fig:{skin:"#7a4a30",shirt:"#2f7d5b",pants:"#33333b",hair:"chef",hc:"#241812",beard:1,apron:1,wide:1.35}}},Ud={sail:"marge",tug:"bubba",cargo:"lars",cruise:"tarquin",pirate:"ray"},lM={sail:"m",tug:"b",cargo:"l",cruise:"c",pirate:"r"};function s0(i){let e={doris:{bg:"#5b7f9e",sk:"#f0c6a8",h:"bee",hc:"#b9a7c7",cl:"#2d8a86",gl:"#d9415a",head:1,lip:"#c7394e"},pruitt:{bg:"#8c6d4a",sk:"#e7a98a",h:"hard",hc:"#8a7f78",cl:"#e9e4d6",tie:"#a33327",mus:"#7b6e66",brow:1,w:1.12},preston:{bg:"#4b57b8",sk:"#efc3a2",h:"slick",hc:"#2a2130",cl:"#1d1f28",vis:1},auto:{bg:"#23364a",robot:1},bubba:{bg:"#a3703a",sk:"#dd9c78",h:"cap",hc:"#c9c3ba",cap:"#d2472f",cl:"#6d7f4a",beard:"#cfc9c0",w:1.12},marge:{bg:"#5aa0b8",sk:"#f2cdb4",h:"sun",hc:"#e3e0e6",cl:"#f4f1ea",lip:"#c9475c",pearl:1},lars:{bg:"#39607e",sk:"#f0c7a6",h:"captain",hc:"#e1b866",cl:"#22364f",beard:"#e1b866",brow:1},tarquin:{bg:"#27507c",sk:"#f1c5aa",h:"captain",hc:"#8d8a88",cl:"#ffffff",mus:"#8d8a88",white:1,epa:1},ray:{bg:"#5a3b6e",sk:"#d79a72",h:"pirate",hc:"#241a18",cl:"#a32c2c",beard:"#241a18",patch:1},dj:{bg:"#b0467c",sk:"#c98b62",h:"short",hc:"#2b1e1a",cl:"#f0a23a",head:2,mus:"#2b1e1a",shirt2:1},chris:{bg:"#3f6fa8",sk:"#e8b48f",h:"short",hc:"#5b4a3c",side:"#9a8f86",cl:"#b3202c",crew:1},susan:{bg:"#4f8f7a",sk:"#f0c0a0",h:"long",hc:"#c98a4e",cl:"#6e2236",lip:"#c4626a",ear:1,hood:1},dottie:{bg:"#c4483a",sk:"#efc3a4",h:"curl",hc:"#f4f1f5",cl:"#e0392e",lip:"#d02f45",gog:1,stripe:1},mo:{bg:"#3a8a62",sk:"#7a4a30",h:"chef",hc:"#241812",cl:"#2f7d5b",beard:"#241812",apr:1,w:1.16},driverA:{bg:"#777f8c",sk:"#e3b08c",h:"short",hc:"#7a5232",cl:"#5673a0",brow:1},driverB:{bg:"#8c7787",sk:"#c98d68",h:"long",hc:"#2e2220",cl:"#d79a3a",lip:"#b8404e",brow:1},patches:{bg:"#4a78a0",dog:1}}[i];if(!e)return"";let t="rgba(0,0,0,.14)",n=e.w||1,s=`<svg viewBox="0 0 100 100" class="face"><defs><radialGradient id="g_${i}" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="${e.bg}"/><rect width="100" height="100" fill="url(#g_${i})"/>`;if(e.robot)return s+`<rect x="46" y="8" width="8" height="16" rx="3" fill="#9fb2c2"/><circle cx="50" cy="9" r="6" fill="#ff5a4a"/><rect x="16" y="22" width="68" height="54" rx="16" fill="#d7e2ea"/><rect x="16" y="62" width="68" height="14" rx="7" fill="${t}"/><rect x="24" y="30" width="52" height="36" rx="10" fill="#0c2130"/><rect x="34" y="38" width="8" height="12" rx="4" fill="#5df2ff"/><rect x="58" y="38" width="8" height="12" rx="4" fill="#5df2ff"/><g class="mouth"><path d="M38 56q12 9 24 0" stroke="#5df2ff" stroke-width="4" fill="none" stroke-linecap="round"/></g><rect x="30" y="80" width="40" height="20" rx="6" fill="#aebfcc"/></svg>`;if(e.dog)return s+'<path d="M22 100q4-26 28-26t28 26z" fill="#f4f1ea"/><path d="M34 79q16 9 32 0l-1 6q-15 8-30 0z" fill="#d8352b"/><ellipse cx="50" cy="52" rx="27" ry="26" fill="#f7f4ee"/><path d="M52 27q26 0 25 26q-9 9-20 2q-8-12-5-28z" fill="#6b5a4c"/><path d="M26 36q-14 2-13 24q8 7 15-6z" fill="#6b5a4c"/><path d="M74 36q14 2 13 24q-8 7-15-6z" fill="#54463b"/><circle cx="39" cy="48" r="4.6" fill="#1b1715"/><circle cx="62" cy="48" r="4.6" fill="#1b1715"/><circle cx="40.5" cy="46.4" r="1.5" fill="#fff"/><circle cx="63.5" cy="46.4" r="1.5" fill="#fff"/><ellipse cx="50" cy="64" rx="14" ry="11" fill="#fff"/><ellipse cx="50" cy="58" rx="6" ry="4.4" fill="#1b1715"/><g class="mouth"><path d="M44 67q6 6 12 0q0 11-6 11t-6-11z" fill="#e8697a"/></g><path d="M25 30q25-13 50 0l-2-12q-23-13-46 0z" fill="#fff"/><path d="M24 31q26-11 52 0l3 5q-29-10-58 0z" fill="#16325c"/><circle cx="50" cy="20" r="4" fill="#f0c04a"/></svg>';let r={long:`<path d="M24 46q-4-32 26-32t26 32q6 26-2 34H26q-8-8-2-34z" fill="${e.hc}"/>`,bee:`<path d="M27 48q-8-46 23-46t23 46z" fill="${e.hc}"/><path d="M34 22q16 9 32 0M31 33q19 9 38 0" stroke="${t}" stroke-width="3" fill="none"/>`,sun:`<path d="M25 44q0-26 25-26t25 26v14H25z" fill="${e.hc}"/>`,curl:[0,1,2,3,4,5,6,7,8].map(l=>`<circle cx="${50+Math.cos(Math.PI+l*Math.PI/8)*26}" cy="${44+Math.sin(Math.PI+l*Math.PI/8)*27}" r="10" fill="${e.hc}"/>`).join("")}[e.h]||"";s+=r,s+=`<path d="M${50-34*n} 100q2-22 ${20*n}-24h${28*n}q${18*n} 2 ${20*n} 24z" fill="${e.cl}"/>`,e.hood&&(s+='<path d="M32 76q18 16 36 0l3 8q-21 14-42 0z" fill="#8a3048"/>'),e.crew&&(s+='<path d="M37 77q13 11 26 0l2 4q-15 12-30 0z" fill="#8d1722"/>'),e.tie&&(s+=`<path d="M46 80h8l3 20H43z" fill="${e.tie}"/>`),e.stripe&&(s+='<path d="M44 82h12v18H44z" fill="#fff"/>'),e.apr&&(s+='<path d="M34 100l4-18h24l4 18z" fill="#fff"/>'),e.epa&&(s+='<rect x="18" y="80" width="15" height="6" rx="3" fill="#e8b83f"/><rect x="67" y="80" width="15" height="6" rx="3" fill="#e8b83f"/><path d="M50 80v20" stroke="#cfd6de" stroke-width="2"/><circle cx="50" cy="88" r="2" fill="#e8b83f"/>'),e.shirt2&&(s+='<circle cx="32" cy="90" r="5" fill="#e94f64"/><circle cx="68" cy="93" r="5" fill="#2fa58a"/><circle cx="54" cy="96" r="4" fill="#fff"/>'),e.pearl&&(s+=[38,43,48,53,58,62].map((l,c)=>`<circle cx="${l}" cy="${80+Math.sin(c/5*3.14)*5}" r="2.7" fill="#fff" stroke="#d6d0c6" stroke-width=".6"/>`).join("")),s+=`<rect x="42" y="66" width="16" height="15" rx="7" fill="${e.sk}"/><rect x="42" y="69" width="16" height="7" fill="${t}"/><ellipse cx="50" cy="50" rx="${21*n}" ry="25" fill="${e.sk}"/><circle cx="${50-21*n}" cy="52" r="4.6" fill="${e.sk}"/><circle cx="${50+21*n}" cy="52" r="4.6" fill="${e.sk}"/><path d="M${50+5*n} 74q${17*n}-6 ${15*n}-34q6 32-${15*n} 34z" fill="${t}"/><circle cx="37" cy="60" r="4.5" fill="#f0705a" opacity=".22"/><circle cx="63" cy="60" r="4.5" fill="#f0705a" opacity=".22"/>`,e.beard&&(s+=`<path d="M${50-21*n} 52q-1 30 ${21*n} 31q${22*n}-1 ${21*n}-31q-5 9-12 8q-9-4-18 0q-8 1-12-8z" fill="${e.beard}"/>`);let a=e.brow?"M34 42l10 3M66 42l-10 3":"M34 43q5-4 10-1M56 42q5-3 10 1";s+=`<path d="${a}" stroke="${e.h==="curl"||e.h==="sun"?"#b9aeb4":e.side||e.mus||e.hc}" stroke-width="2.8" stroke-linecap="round" fill="none"/><g class="eyes"><ellipse cx="40" cy="50" rx="3.6" ry="4.2" fill="#fff"/><ellipse cx="60" cy="50" rx="3.6" ry="4.2" fill="#fff"/><circle cx="40.6" cy="50.4" r="2.5" fill="#241c1a"/><circle cx="60.6" cy="50.4" r="2.5" fill="#241c1a"/></g><path d="M50 51q-4 8 1 8.5" stroke="rgba(0,0,0,.28)" stroke-width="2" fill="none" stroke-linecap="round"/>`,s+=`<g class="mouth"><ellipse cx="50" cy="67" rx="6.4" ry="3" fill="#5c1f22"/><path d="M43.6 66q6.4-3 12.8 0" stroke="${e.lip||"rgba(90,30,30,.55)"}" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`,e.mus&&(s+=`<path d="M50 61q-7-2-13 5q8 2 13-2q5 4 13 2q-6-7-13-5z" fill="${e.mus}"/>`);let o={short:`<path d="M${50-22*n} 46q-3-28 ${22*n}-28t${22*n} 28q-3-6-5-11q-16-1-22-6q-8 8-13 7q-2 4-4 10z" fill="${e.hc}"/>${e.side?`<path d="M28.5 45l1-9 3 2-1 9zM71.5 45l-1-9-3 2 1 9z" fill="${e.side}"/>`:""}`,long:`<path d="M27 50q-3-34 23-34t23 34q-4-12-13-17q-14 8-28 6q-4 5-5 11z" fill="${e.hc}"/><path d="M27 48q-4 20 0 32q5-14 3-32zM73 48q4 20 0 32q-5-14-3-32z" fill="${e.hc}"/>`,bee:`<path d="M28 44q4-20 22-20t22 20q-8-9-22-9t-22 9z" fill="${e.hc}"/>`,slick:`<path d="M28 44q-2-27 24-27q22 1 20 27q-2-8-6-12q-18 4-30-1q-6 4-8 13z" fill="${e.hc}"/><path d="M34 26q14-7 30-1" stroke="#6b5a78" stroke-width="2" fill="none"/>`,cap:`<path d="M27 40q0-24 23-24t23 24z" fill="${e.cap}"/><path d="M24 41q26-9 58 1l4 5q-32-7-60-1z" fill="#a83322"/><circle cx="50" cy="29" r="7" fill="#fff"/><path d="M50 24v9M45.5 29.5q4.5 6 9 0M47.5 26h5" stroke="#d2472f" stroke-width="1.8" fill="none"/><path d="M27 42l-1 14 4-1 1-13zM73 42l1 14-4-1-1-13z" fill="${e.hc}"/>`,hard:'<path d="M26 40q0-24 24-24t24 24z" fill="#fff"/><path d="M46 16h8v24h-8z" fill="#e3e6e8"/><path d="M20 41q30-8 60 0v4q-30-7-60 0z" fill="#dfe3e6"/>',sun:'<ellipse cx="50" cy="33" rx="42" ry="9" fill="#f2dda6"/><path d="M29 32q1-22 21-22t21 22q-21 6-42 0z" fill="#f7e7ba"/><path d="M29 28q21 7 42 0v5q-21 6-42 0z" fill="#d9486a"/>',captain:`<path d="M22 32q2-19 28-19t28 19q-28-7-56 0z" fill="${e.white?"#fff":"#22364f"}"/><path d="M27 31q23-6 46 0v8q-23-6-46 0z" fill="${e.white?"#16294a":"#121f31"}"/><path d="M27 39q23-7 46 0q-5 6-23 5t-23-5z" fill="#0c1420"/><circle cx="50" cy="27" r="4.6" fill="#e8b83f"/>`,pirate:'<path d="M14 38q6-10 14-12q6-18 22-18t22 18q8 2 14 12q-36-12-72 0z" fill="#1d1a22"/><path d="M14 38q36-12 72 0" stroke="#e8b83f" stroke-width="2.4" fill="none"/><circle cx="50" cy="22" r="5" fill="#fff"/><path d="M43 31l14-5M57 31l-14-5" stroke="#fff" stroke-width="2.4"/>',curl:"",chef:'<path d="M30 38q-14-6-8-18q6-9 14-6q6-9 15-9t14 9q10-2 14 7q4 12-9 17z" fill="#fff"/><path d="M29 34h42v8q-21-6-42 0z" fill="#e9edf0"/>'}[e.h]||"";return s+=o,e.gl&&(s+=`<path d="M30 46l3-5h12l1 6q-1 8-8 8t-8-9zM70 46l-3-5H55l-1 6q1 8 8 8t8-9z" fill="rgba(255,255,255,.25)" stroke="${e.gl}" stroke-width="2.6"/><path d="M46 46h8" stroke="${e.gl}" stroke-width="2.4"/>`),e.vis&&(s+='<rect x="30" y="45" width="40" height="10" rx="5" fill="#4de1ff" opacity=".55"/><path d="M30 47h40" stroke="#dffaff" stroke-width="1.4"/>'),e.patch&&(s+='<path d="M28 40l44 6" stroke="#111" stroke-width="2"/><ellipse cx="60" cy="50" rx="7.5" ry="6.5" fill="#15131a"/>'),e.gog&&(s+='<path d="M26 33q24-9 48 0" stroke="#33333a" stroke-width="4" fill="none"/><circle cx="40" cy="30" r="8" fill="#8fd6ef" stroke="#33333a" stroke-width="3"/><circle cx="60" cy="30" r="8" fill="#8fd6ef" stroke="#33333a" stroke-width="3"/>'),e.ear&&(s+='<circle cx="28" cy="60" r="3.4" fill="none" stroke="#f0c04a" stroke-width="1.8"/><circle cx="72" cy="60" r="3.4" fill="none" stroke="#f0c04a" stroke-width="1.8"/>'),e.head&&(s+=`<path d="M25 50q-1-${e.h==="bee"?44:36} 25-${e.h==="bee"?44:36}t25 ${e.h==="bee"?44:36}" stroke="#23272e" stroke-width="4" fill="none"/><rect x="20" y="44" width="10" height="16" rx="5" fill="#23272e"/><rect x="70" y="44" width="10" height="16" rx="5" fill="#23272e"/><path d="M25 59q2 12 17 11" stroke="#23272e" stroke-width="2.6" fill="none"/><circle cx="43" cy="70" r="2.8" fill="#23272e"/>`),s+"</svg>"}var cM=["amb_rain","amb_river","amb_traffic","amb_wind","bark1","bark2","bell","carhorns","cheer","clunk","fw1","fw2","ghost","gull1","gull2","horn_cargo","horn_cruise","horn_tug","motor","scrape","siren","splash","thud","thunder"],q={ctx:null,muted:xt.get("muted",!1),vol:xt.get("vol",.85),musicOn:xt.get("music",!0),voiceOn:xt.get("voice",!0),buf:{},loops:{},last:{},init(){if(this.ctx){this.ctx.state!=="running"&&this.ctx.resume().catch(()=>{}),this.mel&&this.want&&this.mel.paused&&this.musicOn&&!this.hold&&this.mel.play().catch(()=>{});return}let i=window.AudioContext||window.webkitAudioContext;if(!i)return;let e=this.ctx=new i;this.master=e.createGain(),this.master.gain.value=this.muted?0:this.vol;let t=e.createDynamicsCompressor();t.threshold.value=-12,t.ratio.value=4,this.master.connect(t),t.connect(e.destination);let n=u=>{let d=e.createGain();return d.gain.value=u,d.connect(this.master),d};this.sfx=n(.85),this.mus=n(this.musicOn?.5:0),this.amb=n(.5),this.vo=n(1.25);let s=e.createBiquadFilter(),r=e.createBiquadFilter(),a=e.createBiquadFilter();s.type="highpass",s.frequency.value=380,r.type="lowpass",r.frequency.value=3600,a.type="peaking",a.frequency.value=1700,a.gain.value=5,s.connect(a),a.connect(r);let o=e.createGain();o.gain.value=1.25,r.connect(o),o.connect(this.vo),this.radioIn=s;let l=e.sampleRate*2,c=this.noise=e.createBuffer(1,l,e.sampleRate),h=c.getChannelData(0);for(let u=0;u<l;u++)h[u]=Math.random()*2-1;this.mel=new Audio,this.mel.loop=!0,this.mel.preload="auto";try{e.createMediaElementSource(this.mel).connect(this.mus)}catch{}if(e.resume().catch(()=>{}),this.want){let u=this.want;this.want=null,this.music(u)}cM.forEach(u=>this.load("sfx/"+u+".mp3").then(()=>{u==="amb_river"&&this.loop("river",u,.5,this.amb),u==="amb_traffic"&&this.loop("traffic",u,.16,this.amb),u==="amb_rain"&&this.loop("rain",u,0,this.amb),u==="amb_wind"&&this.loop("wind",u,0,this.amb),u==="motor"&&this.loop("motor",u,0,this.sfx),u==="siren"&&this.loop("siren",u,0,this.sfx),u==="bell"&&this.loop("bell",u,0,this.sfx),this.wx&&this.weather(...this.wx)}).catch(()=>{}))},now(){return this.ctx?this.ctx.currentTime:0},async load(i){if(this.buf[i])return this.buf[i];let e=await zc(i),t=await new Promise((n,s)=>{let r=this.ctx.decodeAudioData(e,n,s);r&&r.catch&&r.catch(s)});return this.buf[i]=t},play(i,e=1,t={}){let n=this.buf["sfx/"+i+".mp3"];if(!n||!this.ctx)return null;let s=this.ctx.createBufferSource(),r=this.ctx.createGain();s.buffer=n,s.playbackRate.value=t.rate||1;let a=this.now();return r.gain.setValueAtTime(e,a),t.dur&&(r.gain.setValueAtTime(e,a+t.dur*.7),r.gain.linearRampToValueAtTime(1e-4,a+t.dur)),s.connect(r),r.connect(t.dest||this.sfx),s.start(a,t.off||0),t.dur&&s.stop(a+t.dur+.05),s},loop(i,e,t,n){let s=this.buf["sfx/"+e+".mp3"];if(!s||this.loops[i])return;let r=this.ctx.createBufferSource(),a=this.ctx.createGain();r.buffer=s,r.loop=!0,s.duration>3&&(r.loopStart=.15,r.loopEnd=s.duration-.2),a.gain.value=t,r.connect(a),a.connect(n),r.start(),this.loops[i]={s:r,g:a,v:t}},lv(i,e,t=.15,n){let s=this.loops[i];s&&((Math.abs(s.v-e)>.004||n)&&(s.v=e,s.g.gain.setTargetAtTime(e,this.now(),t)),n&&s.s.playbackRate.setTargetAtTime(n,this.now(),.2))},setMute(i){this.muted=i,xt.set("muted",i),this.master&&this.master.gain.setTargetAtTime(i?0:this.vol,this.now(),.05)},setVol(i){this.vol=Ht(i,0,1),xt.set("vol",this.vol),this.master&&!this.muted&&this.master.gain.setTargetAtTime(this.vol,this.now(),.05)},setMusic(i){this.musicOn=i,xt.set("music",i),this.mus&&this.duck(!1),this.mel&&(i&&this.want?this.mel.play().catch(()=>{}):this.mel.pause())},duck(i){this.mus&&this.mus.gain.setTargetAtTime(this.musicOn?i?.2:.5:0,this.now(),.18)},async music(i,e=!0){if(this.want===i||(this.want=i,!this.ctx))return;let t=window.DD_EMBED,n="music/"+i+".mp3";if(this.mus.gain.setTargetAtTime(0,this.now(),.15),await new Promise(a=>setTimeout(a,380)),this.want!==i)return;this.mel.loop=e;let s=async()=>URL.createObjectURL(new Blob([await zc(n)],{type:"audio/mpeg"})),r=window.DD_NET;this.mel.onerror=null,t&&t[n]?r&&navigator.onLine?(this.mel.crossOrigin="anonymous",this.mel.onerror=async()=>{this.mel.onerror=null;let a=await s();this.want===i&&(this.mel.src=a,this.musicOn&&this.mel.play().catch(()=>{}))},this.mel.src=r+n):this.mel.src=await s():this.mel.src="assets/"+n+"?v="+i0,this.duck(!!et.cur),this.musicOn&&this.mel.play().catch(()=>{})},weather(i,e){this.wx=[i,e],this.lv("rain",i,1),this.lv("wind",e,1)},tone(i,e,t="sine",n=.2,s={}){if(!this.ctx)return;let r=this.ctx,a=s.at||r.currentTime,o=r.createOscillator(),l=r.createGain();o.type=t,o.frequency.setValueAtTime(i,a),s.to&&o.frequency.exponentialRampToValueAtTime(s.to,a+e);let c=o;if(s.lp){let d=r.createBiquadFilter();d.type="lowpass",d.frequency.value=s.lp,o.connect(d),c=d}c.connect(l),l.connect(this.sfx);let h=s.a||.01,u=s.r||e*.6;l.gain.setValueAtTime(1e-4,a),l.gain.exponentialRampToValueAtTime(n,a+h),l.gain.setValueAtTime(n,a+Math.max(h,e-u)),l.gain.exponentialRampToValueAtTime(1e-4,a+e),o.start(a),o.stop(a+e+.05)},hiss(i,e,t,n){if(!this.ctx)return;let s=this.ctx,r=s.currentTime,a=s.createBufferSource(),o=s.createBiquadFilter(),l=s.createGain();a.buffer=this.noise,o.type="bandpass",o.frequency.value=e,o.Q.value=1,a.connect(o),o.connect(l),l.connect(n||this.sfx),l.gain.setValueAtTime(t,r),l.gain.exponentialRampToValueAtTime(1e-4,r+i),a.start(r,Math.random()),a.stop(r+i+.05)},gap(i,e){let t=performance.now()/1e3;return t-(this.last[i]||-99)<e?!1:(this.last[i]=t,!0)},click(){this.tone(660,.05,"triangle",.08)},select(){this.tone(523,.08,"triangle",.1),this.tone(784,.12,"triangle",.09,{at:this.now()+.06})},gateClick(){this.play("thud",.35,{rate:1.3})},clank(){this.play("clunk",.9)},horn(i){this.gap("horn"+i,5)&&(i==="cruise"?this.play("horn_cruise",.6):i==="cargo"||i==="runaway"||i==="pirate"?this.play("horn_cargo",.6,i==="pirate"?{rate:1.35}:{}):i==="tug"?this.play("horn_tug",.6):i!=="ghost"&&this.play("horn_tug",.35,{rate:1.7}))},honks(){this.gap("honk",3)&&this.play("carhorns",.42,{off:xe(0,7),dur:xe(1,2.2),rate:xe(.92,1.1)})},angry(){this.honks()},points(){this.tone(880,.07,"triangle",.07),this.tone(1320,.12,"triangle",.06,{at:this.now()+.05})},tick(i){this.tone(520*Math.pow(1.059,Math.min(24,i)),.06,"triangle",.045)},bigPoints(){let i=this.now();[523,659,784,1046].forEach((e,t)=>this.tone(e,.24,"triangle",.1,{at:i+t*.07}))},ready(){this.tone(880,.25,"sine",.12),this.tone(1175,.4,"sine",.11,{at:this.now()+.09})},chime(){this.play("cheer",.7);let i=this.now();[784,988,1175,1568].forEach((e,t)=>this.tone(e,.9,"sine",.09,{at:i+t*.12,r:.8}))},trombone(){let i=this.now();[[311,0],[294,.42],[277,.84],[262,1.26]].forEach(([e,t],n)=>this.tone(e,n===3?1.3:.4,"sawtooth",.13,{lp:1100,a:.04,at:i+t,r:.2}))},scrape(){this.play("scrape",1)},crash(){this.play("scrape",1.1,{rate:.75}),this.play("thunder",.7,{rate:1.3})},radio(){this.hiss(.12,2200,.16),this.tone(1e3,.05,"sine",.06,{at:this.now()+.1})},wave(){m.char==="patches"?(this.play("bark1",.9),setTimeout(()=>this.play("bark2",.9),230),setTimeout(()=>this.play("bark1",.8),520)):(this.tone(660,.12,"sine",.08),this.tone(880,.16,"sine",.08,{at:this.now()+.1}))},deny(){this.tone(180,.18,"square",.06,{lp:700})},firework(){this.play(Math.random()<.5?"fw1":"fw2",xe(.4,.8),{rate:xe(.75,1.1)})},gull(){this.play(Math.random()<.7?"gull1":"gull2",.4,{rate:xe(.9,1.1)})},splash(){this.play("splash",.4)},thunder(){this.play("thunder",xe(.6,1),{rate:xe(.8,1.1)})},ghost(){this.play("ghost",.9)},setSiren(i){this.lv("siren",i?.2:0,.3)},setBell(i){this.lv("bell",i?.24:0,.08)},setMotor(i,e){this.lv("motor",i>.02?.3+.25*i:0,.1,i>.02?(e<0?.86:.96)+.14*i:0)},rumble(i,e=.8,t=300){try{i&&i.vibrationActuator&&i.vibrationActuator.playEffect("dual-rumble",{duration:t,strongMagnitude:e,weakMagnitude:e*.6})}catch{}}},et={q:[],cur:null,until:0,used:{},src:null,line(i){return Ys[i]},say(i,e={}){if(!Ys[i]||m.demo&&!e.force||!e.story&&(this.cur||this.q.length))return!1;if(!e.story){let n=performance.now()/1e3;if(n-(this.used[i]||-999)<(e.gap||38))return!1;this.used[i]=n}return this.q.push({id:i,o:e}),q.ctx&&q.load("vo/"+i+".mp3").catch(()=>{}),this.pump(),!0},text(i,e,t,n){this.cur||this.q.length||Xm(i,e,n,t)},story(i,e){i.forEach((t,n)=>this.say(t,{story:1,done:n===i.length-1?e:null})),!i.length&&e&&e()},clear(){if(this.q=[],this.src)try{this.src.onended=null,this.src.stop()}catch{}this.src=null;let i=this.cur;return this.cur=null,this.until=0,f0(),q.duck(!1),i},skip(){let i=this.cur,e=this.q,t=[i,...e].map(n=>n&&n.o.done).filter(Boolean);this.clear(),t.forEach(n=>n())},async pump(){if(this.cur||!this.q.length)return;let i=this.cur=this.q.shift(),e=Ys[i.id],t=1+e.text.length*.058;if(q.ctx&&q.voiceOn&&!q.muted)try{let n=await Promise.race([q.load("vo/"+i.id+".mp3"),new Promise((a,o)=>setTimeout(o,2500))]);if(this.cur!==i)return;let s=this.src=q.ctx.createBufferSource();s.buffer=n;let r=Dd[e.who].radio;s.connect(r?q.radioIn:q.vo),r&&q.radio(),s.start(q.now()+(r?.12:0)),t=n.duration+(r?.35:.25),q.duck(!0)}catch{if(this.cur!==i)return}Xm(Dd[e.who].name,e.text,e.who,t+.3),this.until=performance.now()+t*1e3},tick(){if(this.cur&&this.until&&performance.now()>this.until&&m.state!=="paused"){let i=this.cur;this.cur=null,this.until=0,this.src=null,i.o.done&&i.o.done(),this.q.length?this.pump():q.duck(!1)}}},Hc=120,r0=134;var Ue=8,zn=28,Vs=16,Oc=4.5,ri=27,Xd=-ri-3;var ro=210,en=5,an=Ue+zn+12,qs=Ue-1.8,Ei={easy:{pat:1.3,cap:1.45,strikes:1/0,scrape:150,dens:.8,amb:44,label:"Easy"},normal:{pat:.82,cap:1,strikes:3,scrape:250,dens:1,amb:36,label:"Normal"},hard:{pat:.72,cap:.8,strikes:1,scrape:300,dens:1.15,amb:30,label:"Hard"}},Xs=i=>qs+i*zn-.7,hM=[{id:"motor",name:"Turbo Lift Motor",desc:"Span lifts and lowers 25% faster",icon:"\u2699\uFE0F",max:2},{id:"radar",name:"Long-Range Radar",desc:"Ships show on radar 50% sooner, even in fog",icon:"\u{1F4E1}",max:1},{id:"coffee",name:"Free Coffee Cart",desc:"Drivers wait 25% longer before giving up",icon:"\u2615",max:2},{id:"smooth",name:"Smooth-Talking Radio",desc:"Captains will hold 40% longer",icon:"\u{1F399}\uFE0F",max:2},{id:"gates",name:"Quick Gates",desc:"Gates swing twice as fast and cars launch quicker",icon:"\u{1F6A7}",max:1},{id:"mega",name:"Bigger Megaphone",desc:"Wave recharges twice as fast and calms more",icon:"\u{1F4E3}",max:1},{id:"hull",name:"Fender Bumpers",desc:"One more scrape allowed (Easy: scrapes cost half)",icon:"\u{1F6DF}",max:2},{id:"tips",name:"Toll-Free Tips",desc:"Cars and trucks are worth +5 points",icon:"\u{1F4B5}",max:2}],uM=["#b8202a","#1f4e8c","#e8e4da","#2b2b2e","#8a8f96","#c96a1b","#2f6b3b","#d6b33a","#6a2c6e","#3d8fb0","#f2f2f2","#7b1d1d"],Hr={wait:["I'm late for work AGAIN.","I can see my house from here.","My GPS said 4 minutes. FOUR.","Is that boat paying for my coffee?","I'm gonna miss my 341 meeting!","My ice cream is soup now.","Should have taken the Isabel Holmes.","Just build a tunnel!","I left the stove on. Probably.","This bridge owes me three years of my life.","Honk if you love waiting.","Every. Single. Morning.","Is that a sailboat? For ONE guy?","My dog's judging me.","I named this car after my patience. Both are gone.","Tell the boat I'm in a hurry too."],angry:["Fine! I'll take the ferry!","I'm writing a strongly worded Yelp review!","Turning around. This is my life now.","You raised it on PURPOSE!","I'm moving to Leland.","Forget it, I'm working from home!","Bridge: 1, Me: 0.","I want to speak to the river's manager!"],hold:["Do you know how much this ship costs per minute?!","I've got 4,000 bananas going soft back here!","My crew is starting a mutiny. Over.","This is the captain. I am NOT amused.","We could have swum there by now.","I'm billing you for the fuel. Over.","Holding. Grumpily. Over.","Copy, bridge. I'll just float here, then."],ack:["Copy that, bridge. Holding. Over.","Roger, easing off. Make it quick.","Holding position. Tick tock, bridge.","Fine. Holding. But I'm not happy about it."],go:["Much obliged, bridge!","About time! Full ahead!","Thank you kindly. Here we come.","Now THAT's service. Over."],cant:["Negative! I can't stop this thing on a dime!","Too late, bridge! We are COMMITTED!","You want me to stop THIS? Physics says no."],defy:["That's it. We're coming through!","Patience expired. Full speed ahead!","I waited long enough. Get that span UP!"],thanks:["Smooth lift, bridge!","Clean pass. Nice work up there.","Not a scratch. Beautiful."],scrape:["WHAT WAS THAT?!","You scraped my mast!","That's coming out of YOUR paycheck!","My insurance agent just felt that."],tourist:["Uh, hi bridge, which way to the battleship?","Is this the way to Wrightsville Beach?","Do you guys have a bathroom?","Can you take our picture when we go under?"],amb:["Coming through! Emergency!","Patient on board, make a hole!"]},dM=["Automatic Stay","Fresh Start","Chapter Thirteen","Lazy Susan","Miss Demeanor","Knot Guilty","Reel Estate","Sea-Section","Nauti Buoy","Shore Thing","Cape Fear Factor","Means Test","Discharge","Unsinkable II","Port Authority","Aquaholic","Dolly Mae","Sir Reel","Bow Tide","Pier Pressure","Current Affairs","Hull Raiser","Wilmington Belle"],fM=["Capt. Marge","Capt. Bubba","Capt. Lou","Capt. Pearl","Capt. Duke","Capt. Earl","Capt. Dottie","Capt. Ray","Capt. Hank","Capt. Birdie"],Gm=[[0,"Professional Traffic Jammer"],[600,"Gate Flapper"],[1500,"Span Apprentice"],[3e3,"Seasoned Lift Operator"],[5500,"Certified Bridge Whisperer"],[9e3,"Legend of the Cape Fear"]],$c={relaxed:{margin:-.3,hold:!1},steady:{margin:.9,hold:!0},ruthless:{margin:.45,hold:!0}},ht=()=>m.mode==="vs"||m.mode==="vsai";var Zs=i=>!m.demo&&!ht()&&(m.char===i||(m.mode==="coop"||m.mode==="coopai")&&m.char2===i),Yd=()=>2.6/(1+.25*(m.upg.motor||0)+(Zs("dottie")?.25:0)),Fd=()=>m.upg.gates?3.4:1.7,Ki=i=>i.d+i.dir*i.len/2,Ws=i=>i.d-i.dir*i.len/2,a0=()=>m.diff==="easy"?m.endless?5+(m.upg.hull||0):1/0:Ei[m.diff].strikes+(m.upg.hull||0);function Vm(){return{score:0,combo:0,maxCombo:0,strikes:0,shiftScore:0,best:0}}function Od(i){return Math.min(5,1+Math.floor(i.combo/8))}function Td(i,e,t){return{i,d:e,owner:t,h:0,vel:0,raiseReq:!1,lowering:!1,gateA:0,stuck:0,hist:[],histT:0,bellT:0,wasMoving:!1,ai:!1}}function Dc(i,e,t,n){return{span:i,dir:e,dOff:t,owner:n,cars:[],next:xe(.5,2),ambQ:[]}}function o0(i,e){if(!e){let s=Math.random();e=s<.14?"truck":s<.32?"pickup":s<.42?"van":"car"}let t={car:4.6,pickup:5.4,truck:8.2,van:5,ambulance:6.6}[e],n=40*Ei[m.diff].pat*(1+.25*(m.upg.coffee||0))*(Zs("mo")?1.3:1)*xe(.85,1.15);return{lane:i,type:e,len:t,p:-ro,v:12,vmax:e==="truck"?14:xe(15,18.5),color:e==="ambulance"?"#f4f4f0":wt(e==="truck"?["#e8e4da","#d9d2c3","#c33a2b","#f0c419"]:uM),pat:n,patMax:n,committed:!1,state:"go",a:1,dog:e==="car"&&Math.random()<.12,bubble:null,scored:!1,aside:0,deadline:e==="ambulance"?Ei[m.diff].amb:0,sandwich:e==="car"&&Math.random()<.08,wob:xe(0,6)}}function cs(i,e,t,n,s,r,a=!0){if(m.demo||m.over)return;let o=m.players[i],l=a?Od(o):1,c=Math.round(e*l);o.score+=c,o.shiftScore+=c,a&&(o.combo++,o.combo>o.maxCombo&&(o.maxCombo=o.combo),m.demo||q.tick(o.combo%24),o.combo%8===0&&o.combo<=32&&(tn("COMBO \xD7"+Od(o),"",1.1),q.ready())),Jd(t,n,s,"+"+c+(r?" "+r:"")+(l>1?" \xD7"+l:""),c>=100?"#ffd27a":"#e9ffd8",c>=100?1.3:1)}function Bd(i,e,t,n,s,r){if(m.demo||m.over)return;let a=m.players[i];a.score=Math.max(0,a.score-e),a.shiftScore-=e,a.combo=0,Jd(t,n,s,"\u2212"+e+(r?" "+r:""),"#ff8a7a",1.2)}var hs=i=>ht()?i:0;function pM(i){return i.h<=0&&!i.raiseReq&&!i.lowering&&i.gateA<.04}function mM(i){for(let e of m.lanes)if(e.span===i.i)for(let t of e.cars){if(t.state==="angry"||!t.committed)continue;if(t.p-t.len/2<Vs+Oc+1)return!1}return!0}function Yi(i,e,t){let n=1/Yd();if(m.robot&&!i.ai&&!m.demo){let h=m.robot;h.t-=t,e.lift>.05?h.hold+=t:h.hold=Math.max(0,h.hold-t*.5),h.hold>h.need||h.t<=0?(m.robot=null,Ri("You have the controls!"),q.ready(),tn("MANUAL OVERRIDE","The bridge is yours again",1.8),et.story(["a5c","v5b"]),i.lowering=!1,xn.forEach(u=>q.rumble(u,.6,250))):(e={lift:0,lowerPress:i.h>0},i.jolt=.1)}if(m.crank&&!i.ai&&!m.demo){e.liftPress&&(m.crank.n++,i.crankV=Math.min(1.25,(i.crankV||0)+.42),q.play("thud",.5,{rate:.8+Math.random()*.2}),xn.forEach(d=>q.rumble(d,.35,90))),i.crankV=Math.max(0,(i.crankV||0)-t*1.1);let h=m.diff==="easy"?.5:m.diff==="normal"?.25:0,u=Math.max(i.crankV,e.lift>.05?h:0);u>.03&&(e=Object.assign({},e,{lift:Math.max(.12,u)}))}e.lift>.05&&(!i.raiseReq&&i.h<=0&&!m.demo&&q.gateClick(),i.raiseReq=!0,i.lowering=!1),e.lowerPress&&(i.h>0||i.raiseReq)&&!i.lowering&&(i.lowering=!0,!m.demo&&!i.ai&&i.clearT!==void 0&&m.time-i.clearT<1.6&&i.liftN&&(i.clearT=void 0,cs(hs(i.owner),40,0,Ue+i.h*zn+9,i.d,"QUICK DROP",!1))),i.stuck>0&&e.liftPress&&(i.stuck-=.55,i.jolt=.25,m.demo||q.gateClick());let s=i.raiseReq||i.h>0?1:0,r=i.gateA;s>i.gateA?i.gateA=Math.min(1,i.gateA+t*Fd()):s<i.gateA&&(i.gateA=Math.max(0,i.gateA-t*Fd()));let a=0;i.waiting=!1,i.stuck>0?(i.stuck-=t,a=0,i.stuck<=0&&(i.stuck=0,m.demo||(Ri("Motor unjammed!"),q.clank()))):i.lowering?a=-n:e.lift>.05&&i.raiseReq&&(i.gateA>=.98&&(i.h>0||mM(i))?a=n*Ht(e.lift,m.crank?.1:.25,1):i.waiting=!0),m.event==="stuck"&&!m.eventFired&&m.t>(m.eventAt||20)&&a>0&&i.h>.05&&!m.demo&&(m.eventFired=!0,i.stuck=m.diff==="easy"?3:4.5,a=0,i.vel=0,tn("MOTOR JAMMED!",i.ai?"Hang on...":"Tap LIFT fast to kick it loose",2.5),q.play("clunk",1),m.shake=.5,!ht()&&!m.endless&&et.story(["d3b","v6"]));let o=n*5;i.vel=i.vel<a?Math.min(a,i.vel+o*t):Math.max(a,i.vel-o*t),i.h+=i.vel*t,i.h>=1&&(i.h=1,i.vel>0&&!m.demo&&q.play("thud",.5),i.vel=0),i.h<=0&&(i.h=0,i.lowering&&(i.lowering=!1,i.raiseReq=!1,i.vel<-.05&&!m.demo&&(q.clank(),m.shake=Math.max(m.shake,.12)),i.vel=0,i.liftN=0,i.clearT=void 0));let l=Math.abs(i.vel)>.01||i.gateA>.02&&i.gateA<.98;i.moving=l,(r<.02&&i.gateA>=.02||r>.98&&i.gateA<=.98)&&(m.demo||q.gateClick()),i.histT+=t,i.histT>=.1&&(i.histT=0,i.hist.push(i.h),i.hist.length>30&&i.hist.shift()),i.jolt&&(i.jolt=Math.max(0,i.jolt-t)),i.nextReq=gM(i);let c=i.nextReq>0&&i.h>=i.nextReq-.004;c&&!i.wasReady&&i.vel>0&&i.nextReq<1&&!i.ai&&!m.demo&&q.ready(),i.wasReady=c}function gM(i){let e=0,t=60;for(let n of m.ships){if(n.req<=0||n.gone||n.passed[i.i])continue;let s=Js(n,i);s<t&&(t=s,e=n.req)}return e}function xM(i){return i.stuck>0?["JAMMED! TAP LIFT","#ff6a5a"]:i.lowering?["LOWERING "+Math.round(i.h*100)+"%","#8fd3ff"]:i.h<=0&&!i.raiseReq?["OPEN TO TRAFFIC","#7ddc7a"]:i.h<=0&&i.waiting?[i.gateA<.98?"GATES CLOSING":"WAITING FOR CARS TO CLEAR","#ffd27a"]:i.h<=0?["GATES CLOSED","#ffd27a"]:Math.abs(i.vel)>.01?["RAISING "+Math.round(i.h*100)+"%","#ffb36b"]:["HOLDING AT "+Math.round(i.h*100)+"%","#ffb36b"]}function Wm(i){let e=Ti(),t=e.carRate*Ei[m.diff].dens*(m.surge>0?1.8:1)*(m.endless?1+m.endT/240:1);m.surge>0&&(m.surge-=i);let n=m.event==="fireworks"&&m.t>15;for(let s of m.lanes){let r=m.spans[s.span],a=pM(r),o=s.cars;if(s.next-=i,s.next<=0){let l=o[o.length-1];if((!l||l.p-l.len>-ro+4)&&o.length<17){let c=o0(s,s.ambQ.length?s.ambQ.shift():null);l&&(c.v=Math.min(c.v,l.v+2)),o.push(c),c.lane=s,c.type==="ambulance"&&!m.demo&&(et.say("damb",{gap:5})||qc("Dispatch",wt(Hr.amb),3,"doris"),q.setSiren(!0))}s.next=-Math.log(1-Math.random())/t+.35}for(let l=0;l<o.length;l++){let c=o[l];if(c.state==="angry"){c.a-=i*.9,c.lift=(c.lift||0)+i*2;continue}c.aside>0&&(c.aside-=i);let h=c.vmax*(n?.72:1),u=1/0;for(let p=l-1;p>=0;p--){let y=o[p];if(!(y.state==="angry"||y.aside>0&&c.type==="ambulance")){u=y.p-y.len/2-(c.p+c.len/2)-2.2;break}}if(!c.committed){let p=c.p+c.len/2,y=Xd-p;y<=.05?a?c.committed=!0:u=Math.min(u,y):a||(r.raiseReq&&r.h<=0&&c.v*c.v/40>y&&y<6?c.committed=!0:u=Math.min(u,y-.05))}let d=Math.min(h,Math.sqrt(18*Math.max(0,u-.15))),f=(m.rain?7.5:9.5)*(m.upg.gates?1.3:1);if(c.v<d?c.v=Math.min(d,c.v+f*i):c.v=Math.max(d,c.v-30*i),u<.05&&(c.v=0),c.p+=c.v*i,c.brake=c.v<d-.1||c.v<.5,c.type==="ambulance")c.scored||(c.deadline-=i,c.deadline<=0&&(c.state="angry",c.a=1,m.stats.ambLost++,Bd(hs(s.owner),100,Uc(s,c.p),Ue+3,r.d+s.dOff,"ambulance detoured"),qc("Dispatch","The ambulance had to go the long way around. Not great.",3,"doris")));else if(!c.committed&&c.v<1.5&&c.p>-ro+3){if(c.pat-=i*(n?.65:1),c.pat<c.patMax*.45&&!c.bubble&&Math.random()<i*.12){let p=!m.demo&&!m.intro&&q.gap("dv",11)?wt(["w1","w2","w3","w5","x2","x3","x5"]):null;p&&et.say(p,{gap:60})?c.bubble={text:Ys[p].text,t:3.2}:c.bubble={text:wt(Hr.wait),t:3.2},!m.demo&&Math.random()<.5&&q.honks()}if(c.pat<=0){c.state="angry",c.a=1;let p=wt(Hr.angry);{let y=wt(["w4","x1"]);!m.demo&&et.say(y,{gap:45})&&(p=Ys[y].text)}c.bubble={text:p,t:2.6,angry:!0},Jc("\u201C"+p+"\u201D, a driver"),m.stats.angry++,m.runStats&&m.runStats.angry++,Bd(hs(s.owner),25,Uc(s,c.p),Ue+3,r.d+s.dOff,"angry driver"),m.demo||q.angry()}}if(c.bubble&&(c.bubble.t-=i,c.bubble.t<=0&&(c.bubble=null)),!c.scored&&c.p>ri+4)if(c.scored=!0,c.type==="ambulance")cs(hs(s.owner),75,Uc(s,c.p),Ue+3,r.d+s.dOff,"lifesaver!"),m.stats.amb++,et.say("damb2",{gap:5});else{let p=(c.type==="truck"?15:10)+5*(m.upg.tips||0);cs(hs(s.owner),p,Uc(s,c.p),Ue+3,r.d+s.dOff,""),m.stats.cars++,m.runStats&&m.runStats.cars++}}for(let l=o.length-1;l>=0;l--){let c=o[l];(c.p>ro+6||c.a<=0)&&o.splice(l,1)}o.sort((l,c)=>c.p-l.p)}m.lanes.some(s=>s.cars.some(r=>r.type==="ambulance"&&r.state!=="angry"&&!r.scored))||q.setSiren(!1)}function Uc(i,e){return e*i.dir}function Gr(i){for(let e of m.lanes){if(ht()&&e.owner!==i)continue;let t=e.cars,n=t.find(r=>r.type==="ambulance"&&!r.committed&&r.state!=="angry");if(!n)continue;let s=t.findIndex(r=>!r.committed&&r.state!=="angry");if(s>=0&&t[s]!==n)return{L:e,a:n,f:s}}return null}function Gc(i){let e=Gr(i);if(!e){m.demo||(Ri("No ambulance stuck in line"),q.deny());return}let{L:t,a:n,f:s}=e,r=t.cars,a=r[s];for(let o=s;o<r.length&&r[o]!==n;o++)r[o].aside=4;n.p=Math.max(n.p,Math.min(a.p+a.len/2+n.len/2+1,Xd-n.len/2-.3)),r.sort((o,l)=>l.p-o.p),m.demo||(Ri("\u{1F691} Cars pull over. Go, go, go!"),q.select())}function Vc(i){if(m.waveCd[i]>0){m.demo||q.deny();return}let e=0,t=m.upg.mega?.45:.32,n=Zs("patches");for(let s of m.lanes)if(!(ht()&&s.owner!==i))for(let r of s.cars)!r.committed&&r.state==="go"&&r.type!=="ambulance"&&(r.pat=Math.min(r.patMax,r.pat+r.patMax*t),e<4&&Math.random()<.5&&(r.bubble={text:wt(n?["Aww, PUPPY!","Who is a good boy?","\u{1F436}\u2764\uFE0F","OK, I can wait for him."]:["\u{1F44B} Oh, hi!","Aww, thanks!","\u{1F44B}","OK, OK, I can wait.","Nice wave!"]),t:1.8}),e++);if(m.waveCd[i]=(m.upg.mega?4:8)*(n?.5:1),!m.demo){q.wave(),Ri(n?"\u{1F436} Woof! Everybody feels better.":"\u{1F44B} You wave. Drivers calm down.");let s=Nn[i&&ht()?m.char2:m.char].v[3];s&&et.say(s,{gap:25})}}function mo(){return m.spans[0]}function go(){return m.spans[m.spans.length-1]}function l0(i){return i.dir>0?mo().d-en-16:go().d+en+16}function on(i,e,t={}){let n=wM[i],s=n.v*(m.endless?1+m.endT/400:1),r={id:++m.sid,type:i,T:n,dir:e,len:n.len,beam:n.beam,req:n.req,vmax:s,v:s,x:(e>0?1:-1)*(n.beam>11?7.3:6+xe(-1,1)),hold:!1,defiant:!1,entered:[!1,!1],passed:[!1,!1],scrapedOn:[!1,!1],scrapeCd:0,blocked:!1,name:n.fixed||(i==="cruise"?"Carolina Dream":wt(dM)),captain:Ud[i]?Dd[Ud[i]].name:wt(fM),bob:xe(0,6),hornT:0,regatta:t.regatta,pat:0,patMax:0,colors:wt([["#1d3557","#c0392b"],["#22313f","#a93226"],["#5b2c2c","#7d1f1f"],["#1e4d40","#922b21"],["#2c3e50","#b03a2e"]]),cont:[]};if(r.patMax=r.pat=(n.pat||20)*Ei[m.diff].cap*(1+.4*(m.upg.smooth||0))*(Zs("susan")?1.4:1),n.noradio&&(r.noradio=!0),(i==="runaway"||i==="ghost")&&(r.defiant=!0),r.mute=n.noradio,i==="sail"&&(r.sailCol=wt(["#f6f1e4","#f6f1e4","#e8d9b5","#f2e2e2"])),i==="cargo")for(let o=0;o<40;o++)r.cont.push(wt(["#b03a2e","#2e86c1","#d68910","#1e8449","#7d3c98","#5d6d7e","#ca6f1e","#1f618d","#c0392b"]));let a=t.eta||xe(22,27);if(e>0){let o=mo().d-en;r.d=o-s*a-r.len/2}else{let o=go().d+en;r.d=o+s*a+r.len/2}return t.offset&&(r.d-=e*t.offset),m.ships.push(r),!m.demo&&n.req>0&&(i==="ghost"?q.ghost():(i==="cruise"||i==="cargo"||i==="pirate"||i==="runaway")&&setTimeout(()=>{m.state==="play"&&q.horn(i)},400)),r}function _M(i){let e=0;for(let n in i)e+=i[n];let t=Math.random()*e;for(let n in i)if(t-=i[n],t<=0)return n;return Object.keys(i)[0]}function Ks(i,e,t=3.2){let n=lM[i.type];if(m.demo)return"";if(n){let r=n+"_"+e;if(r==="b_ack"&&Math.random()<.5&&(r="b_ack2"),Ys[r]&&et.say(r,{gap:34}))return Ys[r].text}if(i.mute)return"";let s=wt(Hr[{ack:"ack",go:"go",cant:"cant",defy:"defy",thx:"thanks",scr:"scrape",wait:"hold"}[e]]);return qc(i.captain+" ("+i.name+")",s,t,Ud[i.type]),s}function Js(i,e){if(e=e||(i.dir>0?mo():go()),i.entered[e.i]&&!i.passed[e.i])return 0;let t=i.dir>0?e.d-en:e.d+en,n=(t-Ki(i))*i.dir;return n<=0?0:n/Math.max(i.v,.25)}function Ai(i){for(let e=0;e<m.spans.length;e++)if(!i.passed[e])return!1;return!0}function xo(i){let e=null,t=1/0,n=ht()&&i!==void 0?i===0?1:-1:0;for(let s of m.ships){if(n&&s.dir!==n||s.req<=0||s.defiant||s.noradio||Ai(s)||s.entered.some((a,o)=>a&&o<m.spans.length))continue;let r=s.hold?c0(s):Js(s);r<t&&(t=r,e=s)}return e}function c0(i){let e=i.dir>0?mo():go(),t=i.dir>0?e.d-en:e.d+en;return Math.max(0,(t-Ki(i))*i.dir)/i.vmax}function Kd(i){return(l0(i)-Ki(i))*i.dir>i.v*i.v/2*.9}function Wc(i){let e=xo(i);if(m.demo||q.radio(),!e){if(!m.demo){let t=m.ships.find(n=>n.noradio&&!Ai(n));Ri(t?t.type==="duck"?"\u{1F986} The duck does not have a radio.":t.type==="ghost"?"\u{1F4FB} ...only static. And a faint sea shanty.":"\u{1F4FB} Nobody aboard is answering!":"\u{1F4FB} No ships to call right now")}return}e.hold?(e.hold=!1,Ks(e,"go")):Kd(e)?(e.hold=!0,Ks(e,"ack")):(Ks(e,"cant"),m.demo||q.deny())}function yM(i){let e=Ti(),t=m.endless?1+m.endT/120:1;if(m.shipT-=i,m.shipT<=0&&!m.noShips){let n=Object.assign({},e.types);m.endless&&(n.cargo=(n.cargo||0)+m.endT/40,n.cruise=(n.cruise||0)+m.endT/120);let s=m.pairDir,r=_M(n),a=s||(Math.random()<(ht()?.5:.64)?1:-1);on(r,a),m.shipT=xe(e.shipGap[0],e.shipGap[1])/t/(ht()?1.05:1)*(m.diff==="easy"?1.15:m.diff==="hard"?.92:1),!s&&Math.random()<.34?(m.pairDir=a,m.shipT=xe(3.5,6)):(s&&(m.shipT+=3),m.pairDir=0)}if(m.smallT-=i,m.smallT<=0){let n=Math.random()<.55?"kayak":"runabout",s=on(n,Math.random()<.5?1:-1,{eta:xe(18,26)});s.x=(s.dir>0?1:-1)*xe(29,38),n==="runabout"&&Math.random()<.3&&setTimeout(()=>{m.state==="play"&&qc("Tourist boat",wt(Hr.tourist),3,"driverA")},3e3),m.smallT=xe(e.small*.7,e.small*1.4)*(m.event==="fireworks"?.5:1)}if(m.event==="regatta"&&!m.eventFired&&m.t>(m.eventAt||22)&&!m.demo){m.eventFired=!0,m.regatta={left:5,clean:!0};for(let n=0;n<5;n++){let s=on("sail",1,{eta:18,offset:n*15,regatta:!0});s.x=xe(-4,9)}tn("REGATTA!","Five sailboats in a row. Lift once for all of them.",2.6),!ht()&&!m.endless&&et.story(["d2b"])}m.cruiseAt>0&&m.t>m.cruiseAt&&!m.demo&&(m.cruiseAt=-1,on("cruise",1,{eta:26}));for(let n of m.ships){let s=n.vmax;if(n.scrapeCd>0&&(n.scrapeCd-=i),n.blocked){let o=!0;for(let l of m.spans)!n.passed[l.i]&&l.h<n.req-.004&&(o=!1);o?n.blocked=!1:(s=0,n.v=0)}if(n.hold&&!n.defiant){let o=(l0(n)-Ki(n))*n.dir;s=Math.min(s,Math.sqrt(2*Math.max(0,o-.3)))}for(let o of m.ships){if(o===n||o.dir!==n.dir||o.gone||o.req>0!=n.req>0)continue;let l=(Ws(o)-Ki(n))*n.dir;l>0&&l<45&&(s=Math.min(s,Math.max(0,Math.sqrt(2*1.2*Math.max(0,l-7)),o.v*(l>12?1:0))))}n.v=n.v>s?Math.max(s,n.v-1.6*i):Math.min(s,n.v+.7*i),n.d+=n.v*n.dir*i,n.bob+=i,n.req>0&&!n.defiant&&!Ai(n)&&n.v<n.vmax*.6&&(n.pat-=i,n.pat<n.patMax*.5&&Math.random()<i*.08&&Ks(n,"wait"),n.pat<=0&&(n.defiant=!0,n.hold=!1,n.blocked=!1,Ks(n,"defy"),Jc("\u201C"+wt(Hr.hold)+"\u201D, "+n.captain),m.demo||q.horn(n.type))),n.hornT-=i;let r=Math.min(Ki(n),Ws(n)),a=Math.max(Ki(n),Ws(n));for(let o of m.spans)a>o.d-en&&r<o.d+en&&!n.passed[o.i]&&(n.entered[o.i]||(n.entered[o.i]=!0,n.req>0&&(o.hist.length>20?o.hist[o.hist.length-20]:1)<n.req-.004&&o.h>=n.req-.004&&!m.demo&&(m.stats.near++,m.slow=.7,cs(hs(o.owner),25,n.x,Xs(n.req)+6,o.d,"",!1),Jd(n.x,Xs(n.req)+3,o.d,"CLOSE CALL!","#ffb36b",1.3))),n.req>0&&o.h<n.req-.004&&n.scrapeCd<=0&&!n.blocked&&(n.type==="ghost"?n.spook||(n.spook=!0,m.shake=.5,q.ghost(),tn("IT WENT RIGHT THROUGH!","Everyone agrees not to talk about it",2.6),m.lanes.forEach(c=>c.cars.forEach(h=>{Math.random()<.5&&(h.bubble={text:wt(["NOPE.","Did you SEE that?!","I need to call my mother.","\u{1F47B}"]),t:3})}))):vM(n,o))),n.entered[o.i]&&!n.passed[o.i]&&(n.dir>0&&r>o.d+en||n.dir<0&&a<o.d-en)&&(n.passed[o.i]=!0,n.req>0&&!n.scrapedOn[o.i]&&!m.demo&&n.type!=="ghost"&&(o.liftN=(o.liftN||0)+1,o.clearT=m.time,o.liftN>1&&!n.regatta&&(cs(hs(o.owner),60*(o.liftN-1),0,Ue+o.h*zn+11,o.d,["","","DOUBLE LIFT!","TRIPLE LIFT!","QUAD LIFT!","LIFT PARADE!"][Math.min(5,o.liftN)],!1),q.bigPoints())),n.req>0&&ht()&&!n.scrapedOn[o.i]&&cs(o.owner,n.T.pts,n.x,Xs(n.req)+2,o.d,n.T.name.toLowerCase()));n.req>0&&Ai(n)&&!n.scored&&(n.scored=!0,m.stats.ships++,m.runStats&&m.runStats.ships++,!ht()&&!n.scrapedOn[0]&&(cs(0,n.T.pts,n.x,Xs(n.req)+2,m.spans[0].d,n.T.name.toLowerCase()),(n.type==="cruise"||n.type==="pirate"||Math.random()<.45)&&Ks(n,"thx"),n.onPass&&n.onPass(),!m.demo&&n.T.pts>=150?q.bigPoints():m.demo||q.points()),n.regatta&&m.regatta&&(m.regatta.left--,n.scrapedOn[0]&&(m.regatta.clean=!1),m.regatta.left===0&&(m.regatta.clean&&(cs(0,300,0,30,Hc,"REGATTA BONUS",!1),tn("REGATTA BONUS!","+300",2),q.chime()),m.regatta=null))),n.dir>0&&Ws(n)>go().d+220&&(n.gone=!0),n.dir<0&&Ws(n)<6&&(n.gone=!0)}m.ships=m.ships.filter(n=>!n.gone)}function vM(i,e){i.scrapeCd=2.2,i.scrapedOn[e.i]=!0,m.demo||(e.clearT=void 0),i.regatta&&m.regatta&&(m.regatta.clean=!1);let t=hs(e.owner),n=m.players[t];m.shake=.9,q.scrape(),q.horn(i.type);for(let u=0;u<40;u++)m.fx.push({k:"spark",x:i.x+xe(-i.beam/2,i.beam/2),e:qs+e.h*zn,d:e.d+xe(-3,3),vx:xe(-8,8),ve:xe(-2,9),vd:xe(-3,3),t:0,life:xe(.5,1.1)});if(m.demo){e.h=Math.max(e.h,i.req),i.blocked=!0;return}let s=Zs("chris")&&!m.freshUsed;s?m.freshUsed=!0:n.strikes++,m.stats.scrapes++,m.runStats&&m.runStats.scrapes++;let r=Ks(i,"scr")||"WHAT WAS THAT?!";Jc("\u201C"+r+"\u201D, "+i.captain),xn.forEach(u=>q.rumble(u,1,500));let a=a0();if(n.strikes>=a){bM(i,e,t);return}let o=Math.round(Ei[m.diff].scrape*(m.diff==="easy"&&m.upg.hull?.5:1)*(s?0:Zs("chris")?.5:1));ht()||setTimeout(()=>{if(m.state==="play"&&!m.over){let u=Nn[m.char].v[2];u&&Math.random()<.5&&et.say(u,{gap:30})||et.say(wt(["dscr1","dscr2","ps1","ps2","p2"]),{gap:60})}},2600),s?(tn("FRESH START!","First scrape forgiven",1.8),n.combo=0):Bd(t,o,i.x,Xs(i.req)+3,e.d,"SCRAPE!"),s||tn("SCRAPE!",a===1/0?"It cost you points. Get that span up!":a-n.strikes+" scrape"+(a-n.strikes===1?"":"s")+" left",1.8);let l=Math.min(Ki(i),Ws(i)),c=Math.max(Ki(i),Ws(i)),h=i.dir>0?c-(e.d-en):e.d+en-l;h<6?(i.d-=i.dir*(h+2.5),i.v=0,i.blocked=!0):(e.h=Math.max(e.h,i.req),e.lowering=!1,e.vel=0)}function bM(i,e,t){m.over=!0,q.crash(),m.shake=2,m.crashCam={s:i},m.slow=1.6,et.clear();for(let n=0;n<70;n++)m.fx.push({k:"smoke",x:i.x+xe(-6,6),e:qs+e.h*zn+xe(-2,4),d:e.d+xe(-4,4),vx:xe(-2,2),ve:xe(1,5),vd:xe(-1,1),t:0,life:xe(1.5,3),r:xe(2,5)});i.v=0,i.blocked=!0,e.crashed=!0,tn("CRUNCH!",ht()?"Player "+(t+1)+" hit a ship!":"The "+i.T.name.toLowerCase()+" hit the span",2.5),m.crashInfo={pi:t,ship:i.T.name},setTimeout(()=>{m.over&&m.state==="play"&&(q.trombone(),rf())},3e3)}function h0(i,e,t=0){let n=1/Yd();return Math.max(0,e-i.h)/n+(1-i.gateA)/Fd()+2.2+t+(i.h<=0?i.waiting?3:4.5:0)}function qm(i,e){let t=Js(i,e)*Math.max(i.v,.25),n=Math.max(0,i.v),s=Math.max(n,i.vmax),r=.7,a=(s*s-n*n)/(2*r);return t?t<=a?2*t/(Math.sqrt(n*n+2*r*t)+n):(s-n)/r+(t-a)/s:0}function MM(i,e){if(i.stuck>0)return{action:"Tap lift to unjam",tone:"now",detail:"Lift motor jammed"};if(m.robot)return{action:"Hold lift to override",tone:"now",detail:"AutoLift has the controls",seconds:void 0};let t=null,n=null,s=null;for(let r of m.ships){if(r.gone||r.req<=0||r.passed[i.i]||r.type==="ghost")continue;let a=r.entered[i.i]&&!r.passed[i.i];if(r.hold&&!r.defiant&&!a){qm(r,i)<=e&&(!s||r.pat<s.pat)&&(s=r);continue}let l=r.blocked&&(a||r.scrapedOn[i.i]),c=r.req-.004,h=a||l?0:qm(r,i);if(h>e&&!a&&!l)continue;if(i.h>=c&&!i.lowering&&i.vel>=-.01){(!n||h<n.eta||a&&!n.inside)&&(n={ship:r,eta:h,inside:a});continue}let u=i.lowering||i.vel<-.02,d=u&&h>4?{h:0,gateA:0,waiting:!1}:i,f=h-h0(d,r.req,.35)-(u?.45:0);(!t||f<t.slack)&&(t={ship:r,slack:f,blockedHere:l,inside:a})}if(t){let{ship:r,slack:a,blockedHere:o,inside:l}=t,c=r.name+" \xB7 needs "+Math.round(r.req*100)+"%",h=!l&&!o&&!r.defiant&&xo(i.owner)===r&&Kd(r);return(i.lowering||i.vel<-.02)&&a<2?{action:"Reverse \xB7 hold lift",tone:"now",detail:c}:o||l?{action:"Hold lift \xB7 ship at span",tone:"now",detail:c}:i.waiting?{action:"Keep holding lift",tone:a<=0?"now":"soon",detail:i.gateA<.98?"Gates closing \xB7 "+r.name:"Cars clearing \xB7 "+r.name}:a<1&&i.vel<=.015?{action:h?"Lift now or radio to hold":"Hold lift now",tone:"now",detail:c,label:a<-1?"Past estimated window":"Lift window closing"}:i.vel>.015?{action:"Keep holding lift",tone:a<1?"now":"soon",detail:c}:{action:"Last safe lift",tone:a<=4?"soon":"hold",detail:c,seconds:Math.floor(a),fraction:Ht(a/12,0,1)}}if(n)return{action:n.inside?"Passing \xB7 keep span up":"Clearance ready",tone:"clear",detail:n.ship.name+" \xB7 needs "+Math.round(n.ship.req*100)+"%"};if(s){let r=s.pat<=4&&s.v<s.vmax*.6;return{action:r?"Ship about to leave hold":"Ship holding by radio",tone:r?"soon":"hold",detail:s.name}}return{action:"No close tall ships",tone:"hold",detail:""}}function $d(i,e){let t={lift:0,lowerPress:!1,liftPress:!1},n=0;for(let s of m.ships){if(s.req<=0||s.passed[i.i])continue;let r=s.hold&&!s.defiant&&s.v<.2?1/0:Js(s,i),a=h0(i,s.req,e.margin),o=s.aiOn||(s.aiOn=[!1,!1]);s.hold&&!s.defiant&&!s.entered[i.i]&&(o[i.i]=!1),(r<=a||o[i.i]||s.entered[i.i]&&!s.passed[i.i])&&(o[i.i]=!0,n=Math.max(n,s.req))}return i.stuck>0?(t.liftPress=Math.random()<.15,t.lift=1,t):(n>0?i.h<n+.03&&(t.lift=1):(i.h>0||i.raiseReq)&&(t.lowerPress=!0),t)}var Ed=0;function u0(i,e){if(Ed-=i,Ed>0)return;Ed=.35,Gr(e)&&Gc(e);let t=1,n=0;for(let c of m.lanes)for(let h of c.cars)!h.committed&&h.state==="go"&&h.type!=="ambulance"&&h.p>-100&&(n++,t=Math.min(t,h.pat/h.patMax));if(m.waveCd[e]<=0&&t<.3&&Vc(e),!$c[m.demo?"steady":m.ai].hold)return;let r=xo(e);if(!r)return;let a=mo(),o=Js(r),l=m.ships.find(c=>c!==r&&c.dir===r.dir&&c.req>0&&!Ai(c)&&Math.abs(c.d-r.d)<80);r.hold?(r.pat/r.patMax<.38||n<=1||l&&Math.abs(l.d-r.d)<r.len+14)&&Wc(e):a.h<=0&&n>=6&&o>7&&o<15&&r.pat/r.patMax>.7&&Kd(r)&&Wc(e)}function SM(i){if(!m.demo){if(m.event==="festival"&&!m.eventFired&&m.t>(m.eventAt||20)&&(m.eventFired=!0,m.surge=32,tn("FESTIVAL TRAFFIC!","Cars everywhere for the next 30 seconds",2.2),!ht()&&!m.endless&&et.story(["dsurge"])),m.event==="fireworks"&&m.t>15&&Math.random()<i*.9){let e=xe(-190,70),t=xe(62,118),n=xe(260,400),s=wt(["#ffb020","#ff2f5e","#2f9dff","#3dff6a","#c45cff","#ff6a1a"]);for(let r=0;r<70;r++){let a=Math.random()*6.283,o=xe(-1,1),l=Math.sqrt(1-o*o),c=xe(17,21);m.fx.push({k:"fw",x:e,e:t,d:n,vx:Math.cos(a)*l*c,ve:Math.sin(a)*l*c,vd:o*c,t:0,life:xe(1.2,2),col:s})}Math.random()<.6&&q.firework()}for(let e=m.ambTimes.length-1;e>=0;e--)if(m.t>m.ambTimes[e]){m.ambTimes.splice(e,1);let t=wt(m.lanes);t.ambQ.push("ambulance"),t.next=Math.min(t.next,.2)}if(!m.gull&&!Zs("patches")&&Math.random()<i*.03){let e=[];if(m.lanes.forEach(t=>t.cars.forEach(n=>{n.sandwich&&n.v<1&&Math.abs(n.p)<100&&e.push(n)})),e.length){let t=wt(e);m.gull={c:t,t:0},q.gull()}}if(m.gull&&(m.gull.t+=i,m.gull.t>.9&&m.gull.c.sandwich&&(m.gull.c.sandwich=!1,m.gull.c.bubble={text:"HEY! That was my sandwich!",t:2.5},et.say("x4",{gap:60}),Jc("\u201CHEY! That was my sandwich!\u201D, a driver")),m.gull.t>4&&(m.gull=null)),m.endless&&!m.demo&&(m.ambNext-=i,m.ambNext<=0)){m.ambNext=xe(40,55)/(1+m.endT/600);let e=wt(m.lanes);e.ambQ.push("ambulance"),e.next=Math.min(e.next,.2)}if(m.endless&&(m.endT+=i,m.endT>30&&Math.random()<i/45)){let e=wt(["festival","regatta","stuck","cruise","duck","pirate"]);m.eventAt=.1,(e==="duck"||e==="pirate")&&on(e,1),m.event=e,m.eventFired=!1,m.t=0,e==="cruise"&&(m.cruiseAt=1),tn(CM[e][0].toUpperCase(),"",2.2)}}}function kd(i){for(let e of m.fx)e.t+=i,e.x+=e.vx*i,e.e+=e.ve*i,e.d+=e.vd*i,e.k==="spark"?e.ve-=20*i:e.k==="fw"?(e.ve-=4*i,e.vx*=.985,e.ve*=.985):e.k==="smoke"?e.vx*=.98:e.k==="splash"?e.ve-=14*i:e.k==="conf"&&(e.ve=Math.max(-6,e.ve-9*i),e.vx*=.99);m.fx=m.fx.filter(e=>e.t<e.life);for(let e of m.texts)e.t+=i,e.e+=i*3;m.texts=m.texts.filter(e=>e.t<e.life),m.fx.length>1e3&&m.fx.splice(0,m.fx.length-1e3)}var wM={kayak:{name:"Rowboat",req:0,len:5,beam:2,v:2.6,pts:0,icon:"\u{1F6F6}"},runabout:{name:"Speedboat",req:0,len:8,beam:3.4,v:7,pts:0,icon:"\u{1F6A4}"},sail:{name:"Sailboat",req:.4,len:13,beam:6,v:5.6,pts:50,icon:"\u26F5",pat:24},tug:{name:"Crane barge",req:.7,len:36,beam:9,v:6.8,pts:100,icon:"\u{1F3D7}\uFE0F",pat:20},cargo:{name:"Cargo ship",req:1,len:50,beam:13,v:9,pts:150,icon:"\u{1F6A2}",pat:18},cruise:{name:"Cruise ship",req:1,len:64,beam:15,v:8.4,pts:250,icon:"\u{1F6F3}\uFE0F",pat:26},duck:{name:"Giant rubber duck",req:.55,len:34,beam:12,v:7.6,pts:125,icon:"\u{1F986}",pat:99,noradio:1,fixed:"Sir Quacks-a-Lot"},pirate:{name:"Pirate party ship",req:.85,len:38,beam:13,v:7,pts:175,icon:"\u{1F3F4}\u200D\u2620\uFE0F",pat:26,fixed:"The Jolly Refund"},ghost:{name:"???",req:1,len:36,beam:14,v:7,pts:500,icon:"\u{1F47B}",pat:999,noradio:1,fixed:"Unlisted vessel"},runaway:{name:"Runaway freighter",req:1,len:50,beam:13,v:12,pts:600,icon:"\u{1F6A8}",pat:999,noradio:1,fixed:"No One Aboard"}},Vr=[{day:"MON",name:"First Day",pal:"morning",music:"mon",len:125,carRate:.32,shipGap:[15,20],types:{sail:6,tug:3},small:8,warn:15,amb:1,fly:0,tip:"Hold LIFT until the tower light is green. Then LOWER.",intro:["j1","p1","d1a","d1b"],outro:"d1e",beats:[[.5,()=>{m.noShips=!0;let i=on("sail",1,{eta:19});i.name="Knot Guilty",et.story(["d1c"]),i.onPass=()=>{et.story(["d1d"]),m.noShips=!1,m.shipT=9}}],[34,()=>{m.noShips=!1}],[58,()=>{et.say(Nn[m.char].v[1])}]]},{day:"TUE",name:"Tall Boats, Short Tempers",pal:"midday",music:"tue",len:135,carRate:.32,shipGap:[18,25],types:{sail:4,tug:4,cargo:2},small:8,warn:14,amb:1,fly:1,event:"regatta",at:62,tip:"RADIO asks a captain to wait. Hold one, let the next catch up, lift once: DOUBLE LIFT.",intro:["j2","d2a"],outro:"p2",beats:[[104,()=>on("duck",1)]]},{day:"WED",name:"The Future Arrives",pal:"evening",music:"wed",len:140,carRate:.4,shipGap:[18,24],types:{sail:3,tug:3,cargo:3},small:9,warn:13,amb:2,fly:2,event:"stuck",at:40,tip:"Start lowering the instant a ship is clear for a QUICK DROP bonus.",intro:["j3","d3a","p3","v3","v3b"],outro:"dend",beats:[[86,()=>on("duck",1)]]},{day:"THU",name:"Something in the Fog",pal:"fog",music:"thu",len:140,carRate:.32,shipGap:[17,23],types:{sail:3,tug:3,cargo:3},small:6,warn:9,amb:1,fog:!0,fly:3,tip:"Radar is short in fog. Listen for the horns.",intro:["j4","d4a"],outro:"dend",beats:[[58,()=>{let i=on("ghost",1,{eta:25});et.story(["d4b"]),i.onPass=()=>et.story(["d4c"])}]]},{day:"FRI",name:"Fired by Friday",pal:"festival",music:"fri",len:150,carRate:.4,shipGap:[19,25],types:{sail:4,tug:3,cargo:2},small:9,warn:13,amb:2,fly:4,event:"festival",at:22,tip:"If the robot grabs the controls, HOLD LIFT until it lets go.",intro:["j5","p5","d5a"],outro:"d5c",outro2:"p5b",beats:[[52,()=>on("pirate",1)],[84,()=>{on("sail",1,{eta:21})}],[90,()=>{et.story(["v5","a5","d5b"])}],[93,()=>zd()],[118,()=>on("pirate",-1)],[124,()=>{et.say("a5b"),zd()}]]},{day:"SAT",name:"Fireworks & the Dream",pal:"night",music:"sat",len:150,carRate:.36,shipGap:[17,23],types:{sail:3,tug:3,cargo:4},small:5,warn:12,amb:2,fly:5,event:"fireworks",tip:"Drivers slow down to watch the fireworks. Give them time.",intro:["j6","d6a","p6"],outro:"dend",beats:[[42,()=>{m.shipT=Math.max(m.shipT,14);let i=on("cruise",1,{eta:26});et.story(["d6b"]),i.onPass=()=>et.story(["d6c"])}],[96,()=>on("duck",-1)],[112,()=>on("cruise",-1,{eta:25})]]},{day:"SUN",name:"Hurricane Bernice",pal:"storm",music:"sun",len:175,carRate:.42,shipGap:[16,21],types:{sail:4,tug:4,cargo:3},small:10,warn:11,amb:2,fog:!1,rain:!0,wind:!0,fly:6,tip:"Get everybody home.",intro:["j7","d7a","a7","v7"],outro:null,beats:[[8,()=>{et.story(["d7b"]),m.surge=34}],[62,()=>{m.crank={n:0,t:38},q.play("clunk",1),q.thunder(),Lt.flash=1,tn("POWER OUT!","Tap LIFT fast to crank it by hand",3.2),et.story(["d7c"])}],[100,()=>{m.crank=null,tn("POWER IS BACK!","",1.8),q.ready()}],[126,()=>{m.noShips=!0,et.story(["d7d"])}],[134,()=>{tn("RUNAWAY FREIGHTER!","Clear the bridge and lift all the way",3.2);let i=on("runaway",1,{eta:24});i.onPass=()=>{m.shiftLeft=Math.min(m.shiftLeft,5),tn("YOU DID IT!","Everybody is home",3),q.chime()}}]]}],Ad=["morning","midday","festival","evening","night","fog","storm"],TM={day:"\u221E",name:"Endless",pal:"morning",music:"endless",len:9e9,carRate:.34,shipGap:[16,22],types:{sail:4,tug:3,cargo:3,duck:1,pirate:1},small:8,warn:13,amb:1,fly:4,intro:[],beats:[]},EM=[0,1,4,5],m={kind:xt.get("kind","story"),mode:xt.get("mode","solo"),diff:xt.get("diff","easy"),ai:xt.get("ai","steady"),char:xt.get("char","chris"),char2:xt.get("char2","susan"),state:"loading",demo:!0,shiftIdx:0,endless:!1,t:0,time:0,endT:0,spans:[],lanes:[],ships:[],fx:[],texts:[],players:[],upg:{},sid:0,pal:"morning",fog:0,rain:!1,event:null,shake:0,slow:0,waveCd:[0,0],quotes:[],stats:null,over:!1,ambTimes:[],gull:null,beats:[],intro:!1,introT:0},Ti=()=>m.endless?TM:ht()?Vr[EM[Math.min(3,m.shiftIdx)]]:Vr[Math.min(6,m.shiftIdx)],AM=()=>ht()?4:7;function zd(){if(m.over)return;let i=m.spans[0];if(i.stuck>0||m.ships.some(t=>t.req>0&&!t.passed[0]&&!t.gone&&Js(t,i)<7)){m.beats.unshift([m.t+.6,zd]);return}let e={easy:1.3,normal:2,hard:2.6}[m.diff];m.robot={t:20,hold:0,need:e},tn("AUTOLIFT HAS CONTROL","HOLD LIFT to take it back",2.6),q.tone(220,.5,"square",.1,{to:110,lp:900}),xn[0]&&q.rumble(xn[0],1,500)}function Zd(i,e=0,t=!1){m.demo=!!i,m.players=[Vm(),Vm()],m.over=!1,m.endT=0,m.finale=!1,m.crashCam=null,i&&(m.upg={}),m.runStats={cars:0,ships:0,angry:0,scrapes:0},Zc(e,t)}function Zc(i,e=!1){m.shiftIdx=i,m.endless=e,m.ambNext=xe(25,35);let t=Ti();m.pal=m.demo&&!e?["morning","evening","night","festival"][i%4]:t.pal,m.fog=t.fog?1:0,m.rain=!!t.rain,m.wind=!!t.wind,m.t=0,m.shiftLen=ht()?100:t.len,m.shiftLeft=m.demo?60:m.shiftLen,m.ships=[],m.fx=[],m.texts=[],m.quotes=[],m.gull=null,m.waveCd=[0,0],m.robot=null,m.crank=null,m.noShips=!1,m.freshUsed=!1,m.slow=0,m.surge=0,m.boltT=4,m.stats={cars:0,ships:0,angry:0,near:0,scrapes:0,amb:0,ambLost:0},m.players.forEach(n=>{n.shiftScore=0,n.combo=0,n.maxCombo=0}),ht()?(m.spans=[Td(0,Hc,0),Td(1,r0,1)],m.lanes=[Dc(0,1,0,0),Dc(1,-1,0,1)]):(m.spans=[Td(0,Hc,0)],m.lanes=[Dc(0,1,-2.4,0),Dc(0,-1,2.4,0)]),m.lanes.forEach(n=>{for(let s=0;s<5;s++){let r=o0(n);r.p=-ro+30+s*44+xe(0,10),r.v=r.vmax,r.p>Xd&&(r.committed=!0),n.cars.unshift(r)}n.cars.sort((s,r)=>r.p-s.p)}),m.shipT=5,m.smallT=xe(2,6),m.regatta=null,m.cruiseAt=-1,m.event=m.demo||ht()?null:t.event||null,m.eventAt=t.at||20,m.eventFired=!1,m.ambTimes=[];for(let n=0;n<t.amb;n++)m.ambTimes.push(xe(24,m.shiftLen-40));m.beats=m.demo||ht()?[]:t.beats.slice(),m.intro=!1,m.demo||(ae("skip").onclick=()=>{Dn(),_o()},q.weather(m.rain?.6:0,m.wind?.55:0),q.music(t.music),et.clear(),!ht()&&!m.endless?(m.intro=!0,m.introT=0,ae("hud").classList.add("quiet"),Nt("skip",!0),RM(t),et.story(t.intro.concat(i===0&&Nn[m.char].v[0]?[Nn[m.char].v[0]]:[]),()=>{m.intro&&d0()})):tn(m.endless?"ENDLESS SHIFT":"ROUND "+(i+1),m.endless?"How long can you last?":"Most points wins",2.6))}function RM(i){let e=ae("dayCard");e.innerHTML="<span>"+{MON:"Monday",TUE:"Tuesday",WED:"Wednesday",THU:"Thursday",FRI:"Friday",SAT:"Saturday",SUN:"Sunday"}[i.day]+"</span><b>"+i.name+"</b>",e.classList.remove("go"),e.offsetWidth,e.classList.add("go")}function _o(){m.intro&&(q.click(),et.clear(),d0())}function d0(){m.intro=!1,ae("hud").classList.remove("quiet"),Nt("skip",!1),ae("dayCard").classList.remove("go"),tn("GO!",Ti().tip||"",3.4),q.ready()}var CM={festival:["Festival traffic!"],regatta:["A regatta is sailing in"],stuck:["Watch the old lift motor"],cruise:["A cruise ship is visiting"],duck:["Giant duck inbound"],pirate:["Party pirates ahead"],fireworks:["Fireworks tonight"]},IM={good:"jg",meh:"jm",bad:"jb"},Bc=0,ao=0,kc=0;function tn(i,e,t=2.2){if(m.demo&&!m.finale)return;let n=ae("banner");n.innerHTML=i+(e?"<small>"+e+"</small>":""),n.classList.remove("in"),n.offsetWidth,n.classList.add("in"),n.style.opacity=1,Bc=t}function Xm(i,e,t,n){let s=ae("sub"),r=t&&s0(t);s.innerHTML=(r?'<div class="pf">'+r+"</div>":"")+'<div class="tx"><b>'+i+"</b><span>"+e+"</span></div>",s.classList.add("on","talk"),ao=n||3}function f0(){ae("sub").classList.remove("on","talk"),ao=0}function qc(i,e,t=3.5,n){m.demo||m.intro||et.text(i,e,t,n)}function Ri(i,e=2.2){let t=ae("toast");t.textContent=i,t.style.opacity=1,kc=e}function Jd(i,e,t,n,s="#ffe3a3",r=1){m.texts.push({x:i,e,d:t,text:n,color:s,t:0,life:1.7,size:r})}function Jc(i){m.demo||m.quotes.push(i)}function jc(i=160){for(let e=0;e<i;e++){let t=wt([[1,.8,.2],[.3,.8,1],[1,.35,.4],[.4,1,.5],[1,1,1]]);m.fx.push({k:"conf",x:xe(-50,50),e:xe(40,75),d:xe(80,140),vx:xe(-5,5),ve:xe(-3,6),vd:xe(-3,3),t:0,life:xe(3,6),rgb:t})}}var PM={morning:{top:"#1f6fd6",hor:"#ffd9a6",mid:"#8cc4f2",sun:"#ffdfae",si:3.1,hi:1.5,sky:"#cfe6ff",gnd:"#8c8468",fog:"#e9d9c0",fn:260,ff:1e3,water:"#0f6f8c",sd:[-.55,.3,-.75],night:0,cloud:.5,sunSize:1,exp:1.05},midday:{top:"#0d63d0",hor:"#bfe6ff",mid:"#5fb2f5",sun:"#fff6e0",si:3.5,hi:1.6,sky:"#d6ecff",gnd:"#8d8a6c",fog:"#c4e4f8",fn:320,ff:1200,water:"#0a7d9c",sd:[.45,.85,.35],night:0,cloud:.55,sunSize:.8,exp:1.02},evening:{top:"#3b2f9a",hor:"#ff8a3d",mid:"#d9628a",sun:"#ffa566",si:3,hi:1.25,sky:"#e0b8e0",gnd:"#6d5550",fog:"#f59a6e",fn:260,ff:950,water:"#3b3f86",sd:[-.62,.17,-.76],night:.35,cloud:.62,sunSize:1.5,exp:1.08},fog:{top:"#1a2b44",hor:"#6e8f9c",mid:"#46667c",sun:"#b9d6e6",si:1.1,hi:1.25,sky:"#8fb0c4",gnd:"#2e3f48",fog:"#58747f",fn:60,ff:340,water:"#1c4552",sd:[-.4,.5,-.6],night:.8,cloud:.7,sunSize:1.2,exp:1.12},festival:{top:"#0f68de",hor:"#ffe2a0",mid:"#74bdf5",sun:"#fff0c4",si:3.5,hi:1.55,sky:"#d8ebff",gnd:"#928a62",fog:"#f0e4c6",fn:300,ff:1100,water:"#0c83a0",sd:[.6,.55,.45],night:0,cloud:.42,sunSize:1,exp:1.04},night:{top:"#040a26",hor:"#3a3f86",mid:"#1c2560",sun:"#a9c0ff",si:1.9,hi:1.75,sky:"#7d93e6",gnd:"#3a3f6c",fog:"#222a58",fn:200,ff:900,water:"#0c2152",sd:[-.45,.42,-.7],night:1,cloud:.35,sunSize:.9,exp:1.2},storm:{top:"#16212e",hor:"#66787f",mid:"#36454f",sun:"#a9bfcb",si:1,hi:1.35,sky:"#839aa8",gnd:"#30393f",fog:"#53646c",fn:90,ff:500,water:"#1f424a",sd:[.3,.7,.4],night:.65,cloud:.95,sunSize:0,exp:1.08},dawn:{top:"#2f6fd8",hor:"#ffb98a",mid:"#f0a8b8",sun:"#ffd8a8",si:3.3,hi:1.5,sky:"#e6d8ff",gnd:"#8a8270",fog:"#ffcfae",fn:280,ff:1050,water:"#1f7c96",sd:[-.5,.22,-.8],night:0,cloud:.42,sunSize:1.5,exp:1.06}},Fc=i=>new ze(i),Ge=(i,e,t)=>new P(i,e,-t);var ai=class{constructor(){this.g=new Map}add(e,t){this.g.has(e)||this.g.set(e,[]);let n=t.index?t.toNonIndexed():t;n.deleteAttribute("uv"),this.g.get(e).push(n)}box(e,t,n,s,r,a,o){let l=new Cn(Math.abs(n-t),Math.abs(r-s),Math.abs(o-a));l.translate((t+n)/2,(s+r)/2,-(a+o)/2),this.add(e,l)}beam(e,t,n,s,r=s){let a=n.clone().sub(t),o=a.length(),l=new Cn(s,r,o),c=new $e().lookAt(new P,a,Math.abs(a.y)>o*.99?new P(1,0,0):new P(0,1,0));c.setPosition(t.clone().add(n).multiplyScalar(.5)),l.applyMatrix4(c),this.add(e,l)}cyl(e,t,n,s,r,a,o=a,l=14){let c=new ti(o,a,s-n,l);c.translate(t,(n+s)/2,-r),this.add(e,c)}build(e=!0,t=!0){let n=new Dt;for(let[s,r]of this.g){let a=new lt(Dm(r),s);a.castShadow=e,a.receiveShadow=t,n.add(a)}return n}},oo={};function yt(i,e){return oo[i]||(oo[i]=new fn(Object.assign({roughness:.75,metalness:0},e)))}function LM(){let i=document.createElement("canvas");i.width=i.height=64;let e=i.getContext("2d"),t=e.createRadialGradient(32,32,0,32,32,32);return t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.18,"rgba(255,255,255,.75)"),t.addColorStop(.5,"rgba(255,255,255,.18)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,64,64),new Bi(i)}var Xc=class{constructor(e,t){this.n=e,this.i=0;let n=this.geo=new Ft;this.pos=new Float32Array(e*3),this.col=new Float32Array(e*4),this.siz=new Float32Array(e),n.setAttribute("position",new Ut(this.pos,3)),n.setAttribute("aCol",new Ut(this.col,4)),n.setAttribute("aSize",new Ut(this.siz,1)),this.m=new Tn({transparent:!0,depthWrite:!1,blending:t?za:rs,uniforms:{map:{value:Lt.glow},sc:{value:800}},vertexShader:"attribute vec4 aCol;attribute float aSize;varying vec4 vC;uniform float sc;void main(){vC=aCol;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(aSize*sc/-p.z,0.,420.);gl_Position=projectionMatrix*p;}",fragmentShader:"uniform sampler2D map;varying vec4 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vC.rgb,vC.a*t.a);}"}),this.o=new Is(n,this.m),this.o.frustumCulled=!1,this.o.renderOrder=5}reset(){this.i=0}put(e,t,n,s,r,a,o,l){let c=this.i;c>=this.n||(this.pos[c*3]=e,this.pos[c*3+1]=t,this.pos[c*3+2]=-n,this.col[c*4]=r,this.col[c*4+1]=a,this.col[c*4+2]=o,this.col[c*4+3]=l,this.siz[c]=s,this.i++)}flush(){this.geo.setDrawRange(0,this.i);for(let e in this.geo.attributes)this.geo.attributes[e].needsUpdate=!0;this.m.uniforms.sc.value=Lt.ptScale}},NM={white:[1,.95,.85],warm:[1,.72,.36],red:[1,.16,.1],green:[.2,1,.4],blue:[.4,.6,1],amber:[1,.62,.15],ghost:[.3,1,.6]};function Mt(i,e,t,n,s,r=1){let a=NM[s]||s;Lt.lights.put(i,e,t,n,a[0],a[1],a[2],r)}var Lt={ready:!1,p:null,q:xt.get("q","auto"),cam:null,camT:{p:new P(62,42,-30),l:new P(-4,14,-120),fov:42},cp:new P(80,30,-20),cl:new P(0,16,-120),cf:42,flash:0,wave:0,async init(i){let e=this.r=new Ac({canvas:i,antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!!window.DD_TEST});e.toneMapping=Ha,e.shadowMap.enabled=!0,e.shadowMap.type=Dl,this.glow=LM(),this.s=new pa,this.s.fog=new fa(16777215,200,900),this.cam=new qt(42,1,1,2600),this.hemi=new Da(16777215,8947848,1),this.s.add(this.hemi);let t=this.sun=new Fs(16777215,2);t.castShadow=!0;let n=Si?1024:2048;t.shadow.mapSize.set(n,n);let s=t.shadow.camera;s.left=-115,s.right=95,s.top=75,s.bottom=-75,s.near=20,s.far=520,t.shadow.bias=-6e-4,t.shadow.normalBias=.6,this.s.add(t,t.target),t.target.position.set(-6,6,-120),this.lights=new Xc(2400,!0),this.smoke=new Xc(700,!1),this.s.add(this.lights.o,this.smoke.o),this.makeSky(),await this.makeWater();let r=await new Ic().parseAsync(await zc("models.glb"),"");this.models={};for(let a of[...r.scene.children])this.models[a.name]=a,a.traverse(o=>{o.isMesh&&(o.castShadow=o.receiveShadow=!0,o.material.metalness=0,o.material.roughness=.7,o.material.map&&(o.material.map.anisotropy=4))}),/^(tree|grass)/.test(a.name)&&a.traverse(o=>{if(o.isMesh&&!o.material.userData.t){let l={};o.material.color.getHSL(l),o.material.userData.t=1,l.h>.3&&l.h<.6&&o.material.color.setHSL(.27+(l.h-.45)*.5,.52,l.l*.78)}}),a.updateMatrixWorld(!0),a.userData.bb=new wn().setFromObject(a);this.makeLand(),this.spans3=[this.makeBridge(Hc,0),this.makeBridge(r0,1)],this.makeRain(),this.makeGulls(),this.makeDebris(),this.carPool={},this.live=new Map,this.shipLive=new Map,this.resize(),this.ready=!0},makeSky(){let i=this.skyM=new Tn({side:rn,depthWrite:!1,fog:!1,uniforms:{top:{value:Fc("#48f")},hor:{value:Fc("#fff")},mid:{value:Fc("#fff")},sc:{value:Fc("#fff")},sd:{value:new P(0,1,0)},night:{value:0},cloud:{value:.5},t:{value:0},ss:{value:1},fl:{value:0}},vertexShader:"varying vec3 vD;void main(){vD=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}",fragmentShader:`varying vec3 vD;uniform vec3 top,hor,mid,sc,sd;uniform float night,cloud,t,ss,fl;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
      void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(mix(hor,mid,smoothstep(0.,.17,y)),top,smoothstep(.12,.75,y));
      float s=max(dot(d,normalize(sd)),0.);c+=sc*(pow(s,9.)*.28*ss+pow(s,60.)*.35*ss)*(1.-night*.55);
      float disc=smoothstep(.99925-.0008*ss,.9995-.0006*ss,s)*step(.01,ss);
      c=mix(c,sc*1.7,disc*(1.-.15*night));
      if(night>.5){vec2 q=d.xz/(d.y+.25)*60.;float st=step(.986,h(floor(q)))*smoothstep(.35,.0,length(fract(q)-.5));c+=st*(night-.5)*1.7*smoothstep(.05,.3,d.y)*(.6+.4*sin(t*2.+h(floor(q))*40.));}
      vec2 u=d.xz/(d.y+.16)*1.25+vec2(t*.006,t*.002);float f=fb(u);float m=smoothstep(1.-cloud-.08,1.-cloud+.34,f+.12)*smoothstep(.015,.2,d.y);
      float li=clamp(.55+.75*(f-fb(u+normalize(sd.xz+.001)*.14))*2.4,0.,1.25);
      vec3 cc=mix(mix(top,mid,.65)*.8,mix(mid,vec3(1.),.8)*1.05+sc*.1,li);cc=mix(cc,cc*vec3(.22,.26,.42),night*.86);if(ss<.05)cc=mix(vec3(.10,.13,.16),vec3(.42,.48,.52),li);
      c=mix(c,cc,m*.93);c+=fl*vec3(.65,.72,.95)*(.4+m);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`}),e=this.sky=new lt(new is(1500,32,20),i);e.renderOrder=-10,e.frustumCulled=!1,this.s.add(e)},async makeWater(){let i=new Blob([await zc("waternormals.jpg")],{type:"image/jpeg"}),e=URL.createObjectURL(i),t=await new Ns().loadAsync(e);t.wrapS=t.wrapT=di;let n=Si?384:768,s=this.water=new Nc(new ni(1800,1800),{textureWidth:n,textureHeight:n,waterNormals:t,sunDirection:new P(0,1,0),sunColor:16777215,waterColor:1858160,distortionScale:2.6,fog:!0,clipBias:.02});s.material.uniforms.size.value=1.7,s.rotation.x=-Math.PI/2,s.position.set(0,0,-300),s.receiveShadow=!1;let r=s.onBeforeRender,a=0;s.onBeforeRender=(...o)=>{if(a++,this.lowq?a%3:Si&&a%2)return;let l=[this.rain,this.lights.o,this.smoke.o].map(c=>{if(!c)return null;let h=c.visible;return c.visible=c===this.lights.o?h:!1,[c,h]});r.apply(s,o),l.forEach(c=>{c&&(c[0].visible=c[1])})},this.s.add(s)},get(i){return this.models[i].clone(!0)},fit(i,e){let t=new Dt,n=this.get(i),s=this.models[i].userData.bb,r=s.getSize(new P),a=s.getCenter(new P),o=e.s||(e.top?e.top/r.y:e.len/r.z);n.position.set(-a.x,-s.min.y,-a.z);let l=new Dt;return l.add(n),l.scale.set(e.beam?e.beam/r.x:o,e.h?e.h/r.y:o,e.len?e.len/r.z:o),t.add(l),t},inst(i,e){let t=/^(tree|building-type)/.test(i)&&!Si||/palm/.test(i);this.models[i].traverse(s=>{if(!s.isMesh)return;let r=new As(s.geometry,s.material,e.length),a=new $e,o=new Mn,l=new P(0,1,0);e.forEach((c,h)=>{a.compose(Ge(c[0],c[1],c[2]),o.setFromAxisAngle(l,c[4]||0),new P(c[3],c[3]*(c[5]||1),c[3])),a.multiply(s.matrixWorld),r.setMatrixAt(h,a)}),r.castShadow=t,r.receiveShadow=!Si,r.frustumCulled=!1,this.s.add(r)})},makeLand(){let i=DM(7),e=(v,I)=>v+i()*(I-v),t=new ai,n=yt("grass",{color:"#7fb04a",roughness:1}),s=yt("dirt",{color:"#8d7a58",roughness:1}),r=yt("stone",{color:"#a39a8a",roughness:.95}),a=yt("wood",{color:"#9b7048",roughness:.9}),o=yt("pave",{color:"#b9b2a4",roughness:.95});t.box(n,-900,-78,-4,1.9,-160,900),t.box(s,-79.5,-77,-4,1.1,-160,900),t.box(o,82,900,-4,2.2,-160,900),t.box(r,80,82.2,-4,2.5,-160,900),t.box(n,-900,900,-4,2.4,640,1e3);for(let v=20;v<520;v+=3)t.box(a,74,81,2.35,2.6,v,v+2.75);for(let v=20;v<520;v+=12)t.cyl(a,74.6,-3,3.9,v,.35),t.cyl(a,80.4,-3,2.5,v,.35);t.beam(a,Ge(74.6,3.7,20),Ge(74.6,3.7,512),.18),t.beam(a,Ge(74.6,3.1,20),Ge(74.6,3.1,512),.1),this.s.add(t.build(!1,!0));let l={tree_oak:[],tree_oak_dark:[],tree_default:[],tree_detailed:[],tree_fat:[],tree_pineRoundA:[],tree_pineTallA_detailed:[]},c=Object.keys(l),h=(v,I)=>Math.abs(I-127)>17;for(let v=0;v<(Si?190:330);v++){let I=-e(84,260),R=e(20,560);h(I,R)&&(I>-118&&R>70&&R<112||l[c[i()*c.length|0]].push([I,1.8,R,e(6,11),e(0,6.28),e(.9,1.25)]))}for(let v=0;v<(Si?60:120);v++){let I=e(-420,420),R=e(655,740);l[c[i()*c.length|0]].push([I,2,R,e(12,20),e(0,6.28)])}for(let v=30;v<520;v+=17)h(0,v)&&l[c[v*7%4]].push([86,2.2,v,e(4.5,6),e(0,6)]);for(let v in l)this.inst(v,l[v]);let u=[];for(let v=0;v<9;v++)u.push([-e(82,100),1.8,60+v*5.5,e(6,9),e(0,6)]);for(let v=60;v<330;v+=34)h(0,v)&&u.push([90,2.2,v,8,v]);this.inst("tree_palmDetailedTall",u);let d=[],f=[],p=[];for(let v=0;v<260;v++){let I=e(-10,420);(v%2?d:f).push([-e(74.5,79.5),e(-.4,.8),I,e(6,11),e(0,6),e(1,1.9)])}for(let v=0;v<90;v++)p.push([e(0,1)<.5?-e(75,78.5):e(80,82),-.3,e(20,430),e(2.5,5),e(0,6)]);this.inst("grass_large",d),this.inst("grass_leafsLarge",f),this.inst("rock_smallA",p),["building-type-a","building-type-c","building-type-e","building-type-h","building-type-j"].forEach((v,I)=>this.inst(v,[[-98-I%2*14,1.9,74+I*8,7.5,Math.PI/2+e(-.2,.2)],[-112-e(0,60),1.9,150+I*42,8,e(0,6)]])),this.win=[];let y=Object.keys(this.models).filter(v=>v.startsWith("c-")),x={},g=(v,I,R,D)=>{let O=y[i()*y.length|0];(x[O]=x[O]||[]).push([v,2.2,I,R,D]);let N=this.models[O].userData.bb.max,B=D===0,k=Math.max(N.x,N.z)*R;for(let X=0;X<(B?12:13);X++)i()<.8&&this.win.push(B?[v+k*e(-.8,.8),5+i()*N.y*R*.88,I-k-1.5,e(6,9)]:i()<.55?[v-k-.7,5+i()*N.y*R*.86,I+k*e(-.8,.8),e(2.6,4)]:[v+k*e(-.8,.8),5+i()*N.y*R*.86,I-k-.7,e(2.6,4)])};for(let v=40;v<560;v+=15.5)Math.abs(v-127)<20||(g(104+e(-1,1),v,e(8.5,11),-Math.PI/2),g(130+e(-3,3),v+5,e(10,14),-Math.PI/2),Si||g(162+e(-4,4),v,e(12,17),-Math.PI/2));for(let v=-330;v<330;v+=25)g(v+e(-6,6),760+e(0,50),e(18,30),0);for(let v in x)this.inst(v,x[v]);this.inst("water-tower",[[-150,1.9,250,14,0]]),this.inst("chimney-large",[[-205,1.9,360,18,0],[-225,1.9,372,18,0]]);let b=this.models["boat-fishing-small"];this.inst("boat-fishing-small",[[69,0,210,2.6,.1],[69,0,252,2.4,3.2]]),this.inst("boat-house-c",[[68,0,170,2.3,0]]),this.inst("boat-sail-b",[[70,0,290,2.6,0]]),this.inst("boat-speed-c",[[70,0,190,2.2,3.1]]),this.buoys=[[-23,58,"buoy"],[23,78,"buoy-flag"],[-23,172,"buoy"],[23,200,"buoy-flag"]].map(([v,I,R])=>{let D=this.fit(R,{s:2});return D.position.copy(Ge(v,-.4,I)),this.s.add(D),{o:D,x:v,d:I}}),this.makeBattleship(),this.lamps=[];let E=new ai,w=yt("dark",{color:"#26303a",roughness:.6,metalness:.3});for(let v=34;v<420;v+=22)E.cyl(w,75.4,2.5,8.2,v,.14),E.box(w,74.9,75.9,8.1,8.9,v-.5,v+.5),this.lamps.push([75.4,8.3,v]);this.s.add(E.build(!1,!1));let A=new Dt,T=new ai;T.cyl(w,-7,-16,0,0,.45),T.cyl(w,7,-16,0,0,.45),T.box(w,-12.6,12.6,-.5,11.5,-.4,.2),A.add(T.build());let _=new lt(new ni(24.4,11),new fn({map:this.billboardTex(),roughness:.6,emissive:16777215,emissiveIntensity:.12}));_.material.emissiveMap=_.material.map,this.bbm=_.material,_.position.set(0,5.5,.5),A.add(_),A.position.copy(Ge(-92,19,146)),A.rotation.y=.7,this.s.add(A),this.bb=A},billboardTex(){let i=document.createElement("canvas");i.width=1024,i.height=460;let e=i.getContext("2d"),t=e.createLinearGradient(0,0,0,460);t.addColorStop(0,"#12305a"),t.addColorStop(1,"#071a36"),e.fillStyle=t,e.fillRect(0,0,1024,460),e.strokeStyle="#d9b25e",e.lineWidth=10,e.strokeRect(18,18,988,424),e.textAlign="center",e.fillStyle="#f3dca0",e.font="700 118px Georgia, serif",e.fillText("VONDERAU LAW",512,178,930),e.fillStyle="#fff",e.font="900 66px Nunito, Arial, sans-serif",e.fillText("DEBT RELIEF \xB7 FRESH START",512,276,900),e.fillStyle="#ffce6b",e.font="700 48px Nunito, Arial, sans-serif",e.fillText("Stuck in traffic? We get people moving again.",512,366,920);let n=new Bi(i);return n.colorSpace=Bt,n.anisotropy=8,n},makeBattleship(){let i=new ai,e=yt("navy",{color:"#7f8d99",roughness:.7}),t=yt("navy2",{color:"#5f6d7a",roughness:.7}),n=yt("deck",{color:"#8a7a62"}),s=new Rr;s.moveTo(-6,-52),s.lineTo(6,-52),s.quadraticCurveTo(9.5,-10,8.5,20),s.quadraticCurveTo(6,46,0,62),s.quadraticCurveTo(-6,46,-8.5,20),s.quadraticCurveTo(-9.5,-10,-6,-52);let r=new Pa(s,{depth:7.5,bevelEnabled:!1,curveSegments:10});r.rotateX(-Math.PI/2),r.translate(0,-1,0),i.add(e,r),i.box(n,-6.5,6.5,6.45,6.7,-40,38),i.box(e,-5,5,6.6,12,-14,12),i.box(t,-4,4,12,17,-8,8),i.box(e,-3,3,17,25,0,6),i.box(t,-3.6,3.6,25,27,-.6,6.6),i.cyl(e,0,12,24,-5,2.4,2),i.cyl(t,0,27,38,3,.35,.15);for(let[o,l]of[[24,7],[33,7],[-24,7]]){let c=o===24?2.6:0,h=o>0?1:-1;i.box(t,-3.8,3.8,l+c,l+c+3,o-3.4,o+3.4),i.cyl(e,0,6.5,l+c,o,3);for(let u of[-2,0,2])i.beam(t,Ge(u,l+c+1.8,o+h*3),Ge(u,l+c+3.4,o+h*14),.6)}let a=i.build();a.position.copy(Ge(-62,0,262)),this.s.add(a),this.bship=a},makeBridge(i,e){let t=new Dt,n=[-1,1],s=i-en,r=i+en,a=yt("steel",{color:"#5fb3a4",roughness:.55,metalness:.25}),o=yt("steel2",{color:"#3f8a80",roughness:.6,metalness:.25}),l=yt("road",{color:"#3f4348",roughness:.95}),c=yt("line",{color:"#f3c94b",roughness:.8}),h=yt("wline",{color:"#eef0ee",roughness:.8}),u=yt("conc",{color:"#b8b1a2",roughness:.95}),d=yt("rail",{color:"#d5dad8",roughness:.6,metalness:.2}),f=yt("dark",{}),p=yt("cw",{color:"#8c8c86",roughness:.95}),y=new ai,x=Vs,g=Vs+Oc;for(let $ of n){let K=j=>$*j;y.box(l,K(x+.15),K(420),Ue-.9,Ue,s+.5,r-.5),y.box(o,K(x+.15),K(420),Ue-1.8,Ue-.9,s+.2,r-.2),y.box(u,K(x+.15),K(420),Ue-.6,Ue+.35,s,s+.6),y.box(u,K(x+.15),K(420),Ue-.6,Ue+.35,r-.6,r);for(let j=g+1;j<240;j+=5){y.box(c,K(j),K(j+2.6),Ue,Ue+.03,i-.12,i+.12);for(let re of[s+.3,r-.3])y.cyl(d,K(j),Ue+.3,Ue+1.35,re,.09,.09,6)}for(let j of[s+.3,r-.3])for(let re of[Ue+.85,Ue+1.35])y.box(d,K(g),K(240),re-.05,re+.05,j-.06,j+.06);y.box(h,K(ri+2.2),K(ri+2.9),Ue,Ue+.03,$<0?i+.2:s+.7,$<0?r-.7:i-.2);for(let j of[44,66,92,120,150,185,220])y.cyl(u,K(j),-4,Ue-2.6,s+2,1.05),y.cyl(u,K(j),-4,Ue-2.6,r-2,1.05),y.box(u,K(j-1.3),K(j+1.3),Ue-2.9,Ue-1.8,s+.4,r-.4),j<80&&y.box(u,K(j-2),K(j+2),-4,1,s-.5,r+.5);let qe=g+1,Pe=74,We=6.2,tt=8,ie=(Pe-qe)/tt;for(let j of[r-.05]){y.beam(a,Ge(K(qe+ie),Ue+We,j),Ge(K(Pe-ie),Ue+We,j),.5);for(let re=0;re<tt;re++){let Se=qe+re*ie;re>0&&y.beam(a,Ge(K(Se),Ue,j),Ge(K(Se),Ue+We,j),.32),y.beam(a,Ge(K(Se),re%2?Ue+We:Ue,j),Ge(K(Se+ie),re%2?Ue:Ue+We,j),.4)}y.beam(a,Ge(K(qe),Ue+.1,j),Ge(K(Pe),Ue+.1,j),.5)}y.box(u,K(x-1.4),K(g+1.4),-4,3.4,s-2.2,r+2.2),y.box(u,K(x-.6),K(g+.6),3.4,5.4,s-1.4,r+1.4);for(let j of[x+.5,g-.5])for(let re of[s-.5,r+.5])y.box(a,K(j-.55),K(j+.55),5.4,an,re-.55,re+.55);for(let j=Ue+8;j<an-1;j+=7.6){let re=Math.min(an,j+7.6);for(let Se of[s-.5,r+.5])y.beam(o,Ge(K(x+.5),j,Se),Ge(K(g-.5),re,Se),.3),y.beam(o,Ge(K(g-.5),j,Se),Ge(K(x+.5),re,Se),.3),y.beam(a,Ge(K(x+.5),j,Se),Ge(K(g-.5),j,Se),.45);y.beam(o,Ge(K(g-.5),j,s-.5),Ge(K(g-.5),re,r+.5),.3),y.beam(o,Ge(K(g-.5),j,r+.5),Ge(K(g-.5),re,s-.5),.3),y.beam(a,Ge(K(g-.5),j,s-.5),Ge(K(g-.5),j,r+.5),.45)}y.box(a,K(x-.8),K(g+.8),an,an+.9,s-1.3,r+1.3),y.box(o,K(x+.2),K(g-.2),an+.9,an+4,s+1.6,r-1.6),y.box(u,K(x-.1),K(g+.1),an+4,an+4.5,s+1.2,r-1.2);for(let j of[s+.6,r-.6]){let re=new ti(1.9,1.9,.6,22);re.rotateX(Math.PI/2),re.translate(K((x+g)/2),an+2.2,-j),y.add(f,re)}y.cyl(f,K(ri+1),Ue,Ue+6.2,$<0?r+.2:s-.2,.14),y.box(f,K(ri+.55),K(ri+1.45),Ue+4,Ue+6.4,($<0?r+.2:s-.2)-.35,($<0?r+.2:s-.2)+.35)}t.add(y.build());let b=new ai,E=7.4,w=6,A=(x*2-.6)/w,T=-x+.3;b.box(l,T,-T,-.7,0,s+.7,r-.7),b.box(o,T,-T,-1.75,-.7,s+.3,r-.3);for(let $=T+1;$<-T-2;$+=5)b.box(c,$,$+2.6,0,.03,i-.12,i+.12);for(let $ of[s+.15,r-.15]){b.beam(a,Ge(T,0,$),Ge(-T,0,$),.6),b.beam(a,Ge(T+A,E,$),Ge(-T-A,E,$),.6);for(let K=0;K<w;K++){let qe=T+K*A;K&&b.beam(a,Ge(qe,0,$),Ge(qe,E,$),.34),b.beam(a,Ge(qe,K%2?E:0,$),Ge(qe+A,K%2?0:E,$),.44)}}for(let $=1;$<w;$++){let K=T+$*A;b.beam(o,Ge(K,E,s+.15),Ge(K,E,r-.15),.32)}for(let $=1;$<w-1;$++){let K=T+$*A;b.beam(o,Ge(K,E,s+.15),Ge(K+A,E,r-.15),.2)}for(let $ of[s+.15])b.box(yt("red",{color:"#d5402f",roughness:.6}),T,-T,-1.95,-1.7,$-.45,$);let _=b.build();t.add(_);let v=n.map($=>{let K=new ai;K.box(p,$*(x+1.2),$*(g-1.2),0,6,s+.7,r-.7),K.box(c,$*(x+1.15),$*(g-1.15),2.4,3.2,s+.65,s+.7);let qe=K.build();return t.add(qe),qe}),I=new ti(.12,.12,1,6);I.translate(0,-.5,0);let R=[];for(let $ of n)for(let K of[s+.6,r-.6]){let qe=new lt(I,f),Pe=new lt(I,f);qe.position.copy(Ge($*(x-.1),an+2,K)),Pe.position.copy(Ge($*(x+Oc/2),an+2,K)),t.add(qe,Pe),R.push([qe,Pe])}let D=n.map($=>{let K=new Dt,qe=document.createElement("canvas");qe.width=128,qe.height=8;let Pe=qe.getContext("2d");for(let j=0;j<8;j++)Pe.fillStyle=j%2?"#fff":"#e23b2c",Pe.fillRect(j*16,0,16,8);let We=new Bi(qe);We.colorSpace=Bt;let tt=new lt(new Cn(.28,.42,9.4),new fn({map:We}));We.rotation=Math.PI/2,tt.position.z=4.7*($<0?1:-1),tt.castShadow=!0,K.add(tt),K.position.copy(Ge($*ri,Ue+1.5,$<0?r+.2:s-.2)),t.add(K);let ie=new lt(new Cn(1,2,1),f);return ie.position.copy(Ge($*ri,Ue+.9,$<0?r+.2:s-.2)),t.add(ie),{g:K,s:$}}),O=[];for(let $ of n){let K=$*(x+.5),qe=s-1.12,Pe=new lt(new Cn(.9,zn+1.4,.12),new dn({color:"#0b1016",fog:!1}));Pe.position.copy(Ge(K,qs+zn/2,qe));let We=new lt(new Cn(.62,1,.16),new dn({color:"#ffb347",fog:!1})),tt=new lt(new Cn(1.7,.42,.3),new dn({color:"#fff",fog:!1}));We.position.copy(Ge(K,0,qe-.06)),tt.position.copy(Ge(K,0,qe-.12)),t.add(Pe,We,tt),O.push({fill:We,mark:tt})}let N=new lt(new ni(x*2,.55),new dn({color:"#ffcc55",transparent:!0,opacity:.6,depthWrite:!1,fog:!1,side:pn}));t.add(N),N.renderOrder=4;let B=new ai,k=yt("wall",{color:"#f0e6cf",roughness:.8}),X=yt("roof",{color:"#b8452f",roughness:.7}),W=yt("glass",{color:"#8fc6dd",roughness:.15,metalness:.3,transparent:!0,opacity:.35}),J=g+.2,G=g+10,Z=Ue+7,he=s-6.5,Te=s+.4;B.box(o,J-4,G+1.4,Z-.7,Z,he-2,Te),B.box(k,J+4.2,G,Z,Z+6,he+2.4,Te),B.box(X,J+3.4,G+.8,Z+6,Z+6.8,he+1.5,Te+.6),B.box(X,J+4.4,G-.4,Z+6.8,Z+7.4,he+2.6,Te-.5),B.box(yt("winlit",{color:"#ffe2a0",emissive:"#ffb84d",emissiveIntensity:.25}),J+5,G-.8,Z+2.3,Z+5,he+2.32,he+2.45),B.box(oo.winlit,G-.05,G+.08,Z+2.3,Z+5,he+3.2,Te-1);for(let $ of[J-3.8,J+.2,J+4.4,G+1.2])B.cyl(d,$,Z,Z+1.7,he-1.8,.08,.08,6);B.box(d,J-3.8,G+1.2,Z+1.6,Z+1.75,he-1.88,he-1.72),B.box(d,J-3.8,G+1.2,Z+.8,Z+.92,he-1.85,he-1.75),B.beam(a,Ge(J+6,Z-.7,he),Ge(J+2,Ue,s),.5),B.beam(a,Ge(G,Z-.7,he),Ge(J+5,Ue,s),.5),t.add(B.build());let Ye=Ge(J+.8,Z,he-.4),Q=document.createElement("canvas");Q.width=190,Q.height=100;let de=Q.getContext("2d");for(let $=0;$<13;$++)de.fillStyle=$%2?"#fff":"#b22234",de.fillRect(0,$*100/13,190,8);de.fillStyle="#3c3b6e",de.fillRect(0,0,76,54),de.fillStyle="#fff";for(let $=0;$<5;$++)for(let K=0;K<6;K++)de.fillRect(6+K*12,6+$*10,3,3);let Ce=new Bi(Q);Ce.colorSpace=Bt;let Be=new lt(new ni(7,3.7,14,1),new fn({map:Ce,side:pn,roughness:.9}));if(Be.geometry.translate(3.5,0,0),Be.position.copy(Ge((x+g)/2,an+11.2,i)),e===0){t.add(Be);let $=new lt(new ti(.12,.12,9),d);$.position.copy(Ge((x+g)/2,an+8.8,i)),t.add($)}return this.s.add(t),{o:t,span:_,cws:v,cables:R,gates:D,gs:O,bar:N,opPos:Ye,flag:Be,d:i,op:null,opId:null}},makeOp(i){let e=Nn[i].fig,t=new Dt,n=o=>new fn({color:o,roughness:.8}),s=(o,l,c,h,u,d=1,f=1,p=1)=>{let y=new lt(o,n(l));return y.position.set(c,h,u),y.scale.set(d,f,p),y.castShadow=!0,t.add(y),y},r=new is(1,18,14),a=new Ma(1,1,5,12);if(i==="patches"){s(r,"#f1efe9",0,1.5,0,.95,1.05,1.1),s(r,"#f1efe9",0,3,.45,.9,.85,.9),s(r,"#6b5a4c",.42,3.25,.75,.5,.5,.5),s(r,"#f7f4ee",0,2.75,1.25,.42,.36,.5),s(r,"#1b1b1b",0,2.9,1.72,.16,.13,.12);for(let l of[-1,1])s(r,"#6b5a4c",l*.85,3.2,.3,.26,.62,.4),s(r,"#151515",l*.34,3.2,1.22,.11,.14,.1),s(a,"#f1efe9",l*.5,.6,.7,.26,.42,.26);s(new ti(.9,.8,.35,18),"#fff",0,3.95,.35),s(new ti(.95,.95,.12,18),"#16325c",0,3.74,.42),s(new Ls(.72,.13,8,18),"#d8352b",0,2.3,.3).rotation.x=1.3,t.arm=new Dt;let o=new lt(a,n("#f1efe9"));o.scale.set(.24,.42,.24),o.position.y=.5,t.arm.add(o),t.arm.position.set(-.75,1.7,.6),t.add(t.arm)}else{let o=e.wide||1;for(let c of[-1,1])s(a,e.pants,c*.38*o,.8,0,.36,.55,.36),s(r,"#2b2b2b",c*.38*o,.15,.15,.36,.2,.52);s(a,e.shirt,0,2.15,0,.82*o,.62,.6*o),e.apron&&s(r,"#fff",0,2,.42*o,.62*o,.85,.35),s(r,e.skin,0,3.95,0,.82,.92,.8);for(let c of[-1,1])s(r,"#1a1a1a",c*.28,4.02,.72,.09,.13,.08),s(r,e.skin,c*.82,3.92,0,.14,.2,.14);if(s(r,e.skin,0,3.82,.82,.13,.13,.14),e.hair==="short")s(r,e.hc,0,4.3,-.12,.88,.7,.84);else if(e.hair==="long")s(r,e.hc,0,4.3,-.14,.94,.78,.86),s(r,e.hc,0,3.55,-.42,.98,.98,.52);else if(e.hair==="curl"){for(let c=0;c<9;c++){let h=c/9*6.28;s(r,e.hc,Math.cos(h)*.72,4.35+Math.sin(c*2)*.12,Math.sin(h)*.6-.2,.36,.36,.36)}s(r,e.hc,0,4.62,-.1,.72,.42,.7),s(new Ls(.24,.09,8,14),"#333",-.28,4.5,.66),s(new Ls(.24,.09,8,14),"#333",.28,4.5,.66)}else e.hair==="chef"&&(s(new ti(.74,.7,.7,18),"#fff",0,4.85,0),s(r,"#fff",0,5.35,0,.98,.5,.98));e.beard&&s(r,e.hc,0,3.55,.3,.68,.46,.6);let l=c=>{let h=new Dt,u=new lt(a,n(e.shirt)),d=new lt(r,n(e.skin));return u.scale.set(.24,.5,.24),u.position.y=-.55,d.scale.setScalar(.26),d.position.y=-1.35,h.add(u,d),h.position.set(c*.95*o,2.85,0),t.add(h),h};t.arm2=l(1),t.arm2.rotation.z=.22,t.arm=l(-1)}return t.scale.setScalar(i==="patches"?1.15:1.12),t.rotation.y=.55,t},makeShip(i){let e=new Dt,t=Xs(i.req),n=new ai,s=yt("dark",{}),r=yt("red",{}),a=yt("white",{color:"#f6f4ee",roughness:.6});e.userData.mast=null;let o=(u,d,f,p=a,y=.16)=>{n.cyl(p,0,d,f,-u,y*1.6,y),e.userData.mast=[u,f]};if(i.type==="kayak")e.add(this.fit("boat-row-small",{len:4.6}));else if(i.type==="runabout")e.add(this.fit(["boat-speed-a","boat-speed-c","boat-speed-e","boat-speed-h","boat-fan"][i.id%5],{len:8.5}));else if(i.type==="sail")e.add(this.fit(i.id%2?"boat-sail-a":"boat-sail-b",{top:t})),e.userData.mast=[.6,t];else if(i.type==="tug"){let u=this.fit(i.id%2?"boat-tow-a":"boat-tow-b",{len:16,beam:7.2,h:10});u.position.z=-10,e.add(u);let d=yt("barge",{color:"#a5552e",roughness:.9}),f=yt("crane",{color:"#f2b52a",roughness:.6});n.box(d,-4.4,4.4,-.5,2.4,2,-18),n.box(s,-4.6,4.6,1.7,2.1,2.2,-18.2),n.box(f,-2,2,2.4,6.2,-5,-10),n.box(yt("glass2",{color:"#9fd4ea",roughness:.2}),-1.5,1.5,4.4,5.9,-9.98,-10.06);let p=new P(0,5,9.5),y=new P(0,t-.2,14.5);for(let[g,b]of[[-.6,0],[.6,0],[0,.9]])n.beam(f,p.clone().add(new P(g,b,0)),y.clone().add(new P(g*.4,b*.2-.2,0)),.24);for(let g=0;g<9;g++){let b=p.clone().lerp(y,g/9),E=p.clone().lerp(y,(g+1)/9);n.beam(f,b.clone().add(new P(-.5,0,0)),E.clone().add(new P(.5,0,0)),.14)}n.beam(s,y,y.clone().add(new P(0,-12,.2)),.08),n.box(r,-.6,.6,t-13.6,t-12.2,-14,-15.4);let x=this.fit("cargo-pile-a",{len:7,beam:7});x.position.set(0,2.3,-3),e.add(x),e.userData.mast=[14.5,t]}else if(i.type==="cargo"||i.type==="runaway"){e.add(this.fit(i.type==="runaway"||i.id%2?"ship-cargo-b":"ship-cargo-a",{len:i.len,beam:i.beam+1,h:17})),o(9,12,t,a,.35),n.box(a,-2.4,2.4,t-6,t-5.5,-8.6,-9.4),n.box(a,-1.5,1.5,t-9,t-8.5,-8.6,-9.4);let u=["cargo-container-a","cargo-container-b","cargo-container-c"];for(let d=0;d<3;d++)for(let f=0;f<2;f++)for(let p=0;p<(d===0?1:2);p++){let y=this.fit(u[(i.id+d+f*2+p)%3],{len:7,beam:4.2,h:3});y.position.set(f?2.4:-2.4,12+p*3,-5-d*6.2),e.add(y)}i.type==="runaway"&&(e.userData.alarm=!0)}else if(i.type==="cruise"){let u=this.fit("ship-ocean-liner-small",{len:i.len,beam:i.beam+1.4,h:t});u.rotation.y=Math.PI,e.add(u),e.userData.mast=[18,t]}else if(i.type==="pirate")e.add(this.fit("ship-large",{len:i.len,top:t,h:t,beam:13})),e.userData.mast=[0,t];else if(i.type==="ghost"){let u=this.fit("ship-small-ghost",{len:i.len,h:t,beam:14}),d=new fn({color:"#7dffc0",emissive:"#1fae74",emissiveIntensity:1.1,transparent:!0,opacity:.62,roughness:1,depthWrite:!0});u.traverse(f=>{f.isMesh&&(f.material=d,f.castShadow=!1)}),e.userData.ghost=d,e.add(u)}else if(i.type==="duck"){let u=yt("duck",{color:"#ffd21f",roughness:.35}),d=yt("beak",{color:"#ff8a1f",roughness:.4}),f=new is(1,28,20),p=new Dt,y=(b,E,w,A,T,_,v,I=0)=>{let R=new lt(f,b),D=w>11;R.position.set(E,w,D?A-2.6:A),R.scale.set(T,_,v),R.rotation.x=I,R.castShadow=!0,(D?p:e).add(R)};p.position.z=2.6,p.rotation.y=i.dir>0?-2.35:.5,e.add(p),e.userData.head=p,e.userData.hr=p.rotation.y;let x=t-5.2;y(u,0,4.6,-1,6.4,6,7.6),y(u,0,9.4,1.8,4,3.4,4),y(u,0,7.6,-6.6,3,2.6,3.2,.7),y(u,0,x,2.6,5,5.2,5),y(d,0,x-.9,7.7,2.6,.75,1.9),y(d,0,x-1.7,7.3,2.1,.6,1.5);for(let b of[-1,1])y(yt("eyew",{color:"#fff",roughness:.2}),b*2.1,x+1.2,6.5,1,1.2,.7),y(yt("eyeb",{color:"#111",roughness:.1}),b*2.1,x+1.2,7.08,.5,.65,.35),y(u,b*5.6,5.4,-1.6,1.4,2.8,4.2,.25);let g=this.fit("boat-speed-c",{len:7});g.position.z=17,e.add(g),n.beam(s,new P(0,1.6,13.6),new P(0,3,6),.09),e.userData.mast=[2.6,t]}n.g.size&&e.add(n.build()),i.req||(e.userData.mast=null);let l=new lt(this.wakeGeo||(this.wakeGeo=(()=>{let u=new ni(1,1,1,1);return u.rotateX(-Math.PI/2),u})()),new dn({map:this.wakeTex(),transparent:!0,depthWrite:!1,opacity:.6})),c=i.len*1.5+14,h=i.beam*2.4+5;return l.scale.set(h,1,c),l.position.set(0,.16,i.len/2-c/2+2),l.renderOrder=2,e.add(l),e.userData.wake=l,this.s.add(e),e},wakeTex(){if(this._wt)return this._wt;let i=document.createElement("canvas");i.width=128,i.height=256;let e=i.getContext("2d");for(let n=0;n<900;n++){let s=Math.random(),r=s*256,a=12+s*50,o=Math.random()<.5?-1:1,l=64+o*a*(.8+Math.random()*.25);e.fillStyle=`rgba(255,255,255,${(1-s)*.5*Math.random()})`,e.beginPath(),e.ellipse(l,r,2+Math.random()*4,1.5+Math.random()*3,0,0,7),e.fill()}for(let n=0;n<500;n++){let s=.25+Math.random()*.6;e.fillStyle=`rgba(255,255,255,${(1-s)*.3*Math.random()})`,e.beginPath(),e.ellipse(64+(Math.random()-.5)*40,s*256,3+Math.random()*5,2,0,0,7),e.fill()}let t=new Bi(i);return this._wt=t},makeRain(){let i=Si?900:1800,e=new Float32Array(i*6);this.rp=[];for(let n=0;n<i;n++)this.rp.push([xe(-70,70),xe(-10,60),xe(5,110),xe(.8,1.2)]);let t=new Ft;t.setAttribute("position",new Ut(e,3)),this.rain=new Cs(t,new ns({color:"#bcd3e4",transparent:!0,opacity:.32,fog:!1})),this.rain.frustumCulled=!1,this.s.add(this.rain)},makeGulls(){let i=new fn({color:"#fdfdfa",side:pn,roughness:.8}),e=new fn({color:"#e9ebea"}),t=n=>{let s=new Ft;return s.setAttribute("position",new Ut(new Float32Array([0,0,.45,n*1.5,.1,.2,0,0,-.45,n*1.5,.1,.2,n*2.8,0,-.45,0,0,-.45]),3)),s.computeVertexNormals(),new lt(s,i)};this.gulls=Array.from({length:9},(n,s)=>{let r=new Dt,a=new lt(new is(.4,10,8),e);a.scale.set(.7,.7,2);let o=t(-1),l=t(1);return r.add(a,o,l),r.scale.setScalar(1.15),this.s.add(r),{g:r,l:o,r:l,a:s*.9,R:22+s*7,e:24+s*7%26,v:.16+.05*(s%3),cx:xe(-40,20),cd:xe(95,170),ph:s}})},makeDebris(){this.debris=["box","cone","grass_leafsLarge","box","grass_large","buoy-flag"].map((i,e)=>{let t=this.fit(i,{s:i[0]==="g"?5:2.4});return t.visible=!1,this.s.add(t),{o:t,x:xe(-140,140),e:xe(12,40),d:xe(80,150),v:xe(38,60),r:xe(2,5)}})},setPal(i){if(this.pk===i)return;let e=!this.pk;this.pk=i;let t=PM[i];this.p=t;let n=this.skyM.uniforms;n.top.value.set(t.top),n.hor.value.set(t.hor),n.mid.value.set(t.mid),n.sc.value.set(t.sun),n.sd.value.set(...t.sd).normalize(),n.night.value=t.night,n.cloud.value=t.cloud,n.ss.value=t.sunSize,this.s.fog.color.set(t.fog),this.s.fog.near=t.fn,this.s.fog.far=t.ff,this.sun.color.set(t.sun),this.hemi.color.set(t.sky),this.hemi.groundColor.set(t.gnd),this.r.toneMappingExposure=t.exp;let s=new P(...t.sd).normalize(),r=new P(s.x<0?-.35:.62,.62+s.y*.25,.72).normalize();this.sun.position.copy(this.sun.target.position).addScaledVector(r,260);let a=this.water.material.uniforms;a.sunDirection.value.copy(s),a.sunColor.value.set(t.sun).multiplyScalar(t.sunSize?.8:.1),a.waterColor.value.set(t.water).multiplyScalar(1.5),a.distortionScale.value=i==="storm"?7:2.2,oo.winlit&&(oo.winlit.emissiveIntensity=.2+t.night*1.6),this.bbm&&(this.bbm.emissiveIntensity=.1+t.night*.55)},resize(){if(!this.r)return;let i=innerWidth,e=innerHeight;this.lowq=this.q==="low"||this.q==="auto"&&this.slow;let t=Math.min(devicePixelRatio||1,this.lowq?1:Si?1.6:1.75);this.r.setPixelRatio(t),this.r.setSize(i,e,!1),this.cam.aspect=i/e,this.ptScale=e*t*1.25,this.r.shadowMap.enabled=!0},project(i,e,t){let n=this._v||(this._v=new P);return n.set(i,e,-t).project(this.cam),{X:(n.x*.5+.5)*innerWidth,Y:(-n.y*.5+.5)*innerHeight,ok:n.z<1&&n.z>-1}},frame(i){let e=m.time;this.setPal(m.pal),this.skyM.uniforms.t.value=e;let t=m.pal==="storm"?1:0;this.wave+=(t-this.wave)*Math.min(1,i*.7),this.flash=Math.max(0,this.flash-i*3.2);let n=this.flash*(.6+.4*Math.sin(e*70));this.skyM.uniforms.fl.value=n,this.hemi.intensity=this.p.hi+n*3.2,this.sun.intensity=this.p.si,this.water.material.uniforms.time.value+=i*(.55+this.wave*1.1),this.lights.reset(),this.smoke.reset();let s=this.p.night,r=Math.sin(e*9)>0;this.spans3.forEach((a,o)=>{let l=m.spans[o];if(a.o.visible=!!l,!l)return;let c=a.d-en,h=l.jolt?Math.sin(e*60)*.12:0,u=l.h*zn;a.span.position.y=Ue+u+h,a.span.rotation.z=l.stuck>0?.008*Math.sin(e*30):0,a.cws.forEach(g=>g.position.y=an-9.5-u),a.cables.forEach(([g,b])=>{g.scale.y=an+2-(Ue+u+7),b.scale.y=Math.max(.1,2+9.5+u-6)}),a.gates.forEach(g=>{g.g.rotation.x=(g.s<0?-1:1)*(1-Ym(l.gateA))*1.35});let d=l.nextReq||0,f=d>0&&l.h>=d-.004;a.gs.forEach(g=>{let b=Math.max(.01,u);g.fill.scale.y=b,g.fill.position.y=qs+b/2,g.fill.material.color.set(f?"#4dff88":"#ffb347"),g.mark.visible=d>0,g.mark.position.y=qs+d*zn,g.mark.material.color.set(f?"#4dff88":r?"#ffffff":"#ff6a4a")}),a.bar.visible=d>0&&m.state==="play"&&!m.intro,a.bar.visible&&(a.bar.position.copy(Ge(0,qs+d*zn,c-.7)),a.bar.material.color.set(f?"#5dffa0":"#ffcf5a"),a.bar.material.opacity=f?.5:.42+.25*Math.sin(e*5));let p=ht()&&o?m.char2:m.char;a.opId!==p&&(a.op&&a.o.remove(a.op),a.op=this.makeOp(p),a.op.position.copy(a.opPos),a.o.add(a.op),a.opId=p);let y=m.waveCd[o]>(m.upg.mega?2.8:6.2);if(a.op.arm&&(a.op.arm.rotation.z=y?-2.7+Math.sin(e*13)*.35:-.2-Math.max(0,l.vel)*1.2),a.op.position.y=a.opPos.y+(y?Math.abs(Math.sin(e*9))*.35:0)+Math.sin(e*2)*.03,o===0){let g=a.flag.geometry.attributes.position;for(let b=0;b<g.count;b++){let E=g.getX(b);g.setZ(b,Math.sin(E*1.1-e*(5+t*7))*E*.09)}g.needsUpdate=!0,a.flag.rotation.y=.4+t*.3}let x=l.raiseReq||l.h>0;for(let g of[-1,1]){Mt(g*(Vs+2.2),an+5.2,a.d,7,"red",(.25+s*.6)*(Math.sin(e*2.5)>0?1:.25));let b=g<0?a.d+en+.2:c-.2,E=g*(ri+1);if(x){if(Mt(E,Ue+5.9,b-.5,4.2,"red",r?1:.1),Mt(E,Ue+4.6,b-.5,4.2,"red",r?.1:1),l.gateA>.5)for(let w=0;w<3;w++)Mt(g*ri,Ue+1.9,b+(g<0?-1:1)*(2+w*3),1.8,"red",r===w%2>0?1:.25)}else Mt(E,Ue+4.4,b-.5,4,"green",.9);Mt(g*13,Ue+u-2.2,c,3.6,f||l.h>=.99?"green":"red",.55+s*.4)}if(s>.25){for(let g=-12;g<=12;g+=6)Mt(g,Ue+u+7.8,c,3.2,"warm",s*.8);for(let g=0;g<5;g++)for(let b of[-1,1])Mt(b*(Vs+Oc/2),Ue+10+g*7.6,c-1,4.5,"warm",s*.32);for(let g=32;g<130;g+=16)for(let b of[-1,1])Mt(b*g,Ue+7,a.d+en,5,"warm",s*.55);Mt(a.opPos.x+7,a.opPos.y+3.6,c-5,12,"warm",s*.45)}}),this.syncCars(e,s,r),this.syncShips(i,e,s,r),this.syncFx(i,e,s,t),this.camera(i,e),this.sky.position.copy(this.cam.position),this.lights.flush(),this.smoke.flush(),this.r.render(this.s,this.cam)},syncCars(i,e,t){let n=new Set;for(let s of m.lanes){let r=m.spans[s.span];for(let a of s.cars){n.add(a);let o=this.live.get(a);if(!o){let g=a.model||(a.model=UM(a));o=(this.carPool[g]=this.carPool[g]||[]).pop()||this.fit(g,{s:a.type==="truck"||a.type==="ambulance"?2.3:1.98}),o.userData.n=g,o.visible=!0,this.s.add(o),this.live.set(a,o)}let l=Math.abs(a.p)<Vs,c=Ue+(l?r.h*zn:0),h=a.p*s.dir,u=r.d+s.dOff,d=a.aside>0?Math.min(1,(4-a.aside)*2,a.aside*2):0,f=a.v<.5?Math.sin(i*22+a.wob)*.02:Math.sin(i*14+a.wob)*.03,p=a.state==="angry";o.position.set(h,c+f+0,-(u+s.dir*d*-1.3)),o.rotation.y=(s.dir>0?Math.PI/2:-Math.PI/2)+(p?(1-a.a)*Math.PI*(s.dir>0,1):d*.12*s.dir),o.rotation.x=a.brake&&a.v>2?.03:0;let y=p?Ht(a.a*1.6,.01,1):1;o.scale.setScalar(y),a.bubble&&a.v<1&&(o.position.y+=Math.abs(Math.sin(i*8))*.12);let x=a.len*.5+.4;if(e>.2||m.rain){for(let g of[-.75,.75])Mt(h+s.dir*x,c+.95,u+g,2.6,"white",.25+e*.75),Mt(h-s.dir*x,c+1,u+g,a.brake?2.6:1.5,"red",.35+e*.5);e>.4&&Mt(h+s.dir*(x+3.5),c+.4,u,7,"white",e*.16)}else if(a.brake)for(let g of[-.75,.75])Mt(h-s.dir*x,c+1,u+g,1.7,"red",.8);a.type==="ambulance"&&(Mt(h+.5,c+4,u,7,t?"red":"blue",1),Mt(h-1,c+4,u,7,t?"blue":"red",.8))}}for(let[s,r]of this.live)n.has(s)||(this.s.remove(r),r.scale.setScalar(1),r.rotation.set(0,0,0),this.carPool[r.userData.n].push(r),this.live.delete(s))},syncShips(i,e,t,n){let s=new Set;for(let r of m.ships){s.add(r);let a=this.shipLive.get(r);a||(a=this.makeShip(r),this.shipLive.set(r,a));let o=Ht(r.len/50,.15,1),l=(.22+this.wave*1.5)*(1-o*.55),c=Math.sin(r.bob*1.3)*l;r.bobY=c,a.position.set(r.x,c-.15+(r.type==="ghost"?.8+Math.sin(e)*.5:0),-r.d),a.rotation.set(Math.sin(r.bob*1.1+1)*.018*(1+this.wave*2.6)*(1.3-o),r.dir>0?Math.PI:0,Math.sin(r.bob*.9)*.03*(1+this.wave*2)*(1.25-o));let h=a.userData;h.wake.material.opacity=Ht(r.v/4,0,1)*(.55+this.wave*.2)*(1-t*.45),h.wake.position.y=.16-c;let u=r.dir>0?Ht((r.d-20-r.len/2)/14,0,1):Ht((r.d-24)/16,0,1);a.visible=r.d+r.len/2>14;let d=r.dir>0?1:-1,f=p=>r.d+p*d;if(h.mast&&!Ai(r)){let p=m.spans.every(y=>r.passed[y.i]||y.h>=r.req-.004);Mt(r.x,h.mast[1]+c,f(h.mast[0]),5+(n?1.5:0),p?"green":"amber",.95)}if(t>.25&&r.type!=="ghost")if(Mt(r.x+r.beam/2*d,2.5,f(r.len/2-2),4,"green",t),Mt(r.x-r.beam/2*d,2.5,f(r.len/2-2),4,"red",t),Mt(r.x,3,f(-r.len/2),4,"white",t),r.type==="cruise")for(let p=0;p<26;p++){let y=-r.len/2+6+p%13*4.2,x=p<13?7:11.5;Mt(r.x+r.beam/2+.4,x,f(y),2.4,"warm",t*.9),Mt(r.x-r.beam/2-.4,x,f(y),2.4,"warm",t*.9)}else r.len>20&&Mt(r.x,10,f(-r.len/3),16,"warm",t*.3);if(r.type==="ghost"){h.ghost.opacity=.5+Math.sin(e*2.2)*.14-(r.fade||0)*.5,Mt(r.x,14,r.d,46,"ghost",.32*(1-(r.fade||0)));for(let p=0;p<4;p++)Mt(r.x+Math.sin(e*.8+p*2)*8,6+(e*2+p*6)%24,r.d+Math.cos(e+p)*10,3,"ghost",.5*(1-(r.fade||0)))}h.head&&(h.head.rotation.y=h.hr+Math.sin(e*.9)*.3),h.alarm&&(Mt(r.x,20,r.d,26,"red",n?.7:.1),Math.random()<.5&&m.fx.push({k:"smoke",x:r.x+xe(-2,2),e:17,d:f(9)+xe(-2,2),vx:xe(-3,0),ve:xe(3,6),vd:0,t:0,life:xe(1.2,2.4),r:xe(3,6)})),(r.type==="tug"||r.type==="cargo")&&r.v>.5&&Math.random()<.12&&m.fx.push({k:"smoke",x:r.x,e:r.type==="tug"?10:17,d:f(r.type==="tug"?-12:12),vx:xe(-1,1),ve:xe(2,3.5),vd:0,t:0,life:xe(1.4,2.6),r:xe(1.4,2.6),pale:1})}for(let[r,a]of this.shipLive)s.has(r)||(this.s.remove(a),a.userData.wake.material.dispose(),this.shipLive.delete(r))},syncFx(i,e,t,n){for(let s of m.fx){let r=1-s.t/s.life;if(s.k==="spark")Mt(s.x,s.e,s.d,1.8,[1,.7,.25],r);else if(s.k==="fw"){let a=s.rgb||(s.rgb=oM(s.col).map(o=>o/255));{let o=.35+r*.65;Mt(s.x,s.e,s.d,7.5*(.45+r*.7),[a[0]*o,a[1]*o,a[2]*o],r*.9)}}else if(s.k==="smoke"){let a=s.pale?.82:.22;this.smoke.put(s.x,s.e,s.d,(s.r||3)*(1.6+2.4*(1-r)),a,a,a,r*.42)}else if(s.k==="splash")this.smoke.put(s.x,s.e,s.d,1.8,.92,.97,1,r*.8);else if(s.k==="conf"){let a=s.rgb;this.smoke.put(s.x,s.e,s.d,3.4,a[0],a[1],a[2],Math.min(1,r*3))}}if(t>.3){for(let s of this.win)Mt(s[0],s[1],s[2],s[3],"warm",t*.95);for(let s of this.lamps)Mt(s[0],s[1],s[2],6,"warm",t*.8)}for(let s of this.buoys)s.o.position.y=-.5+Math.sin(e*1.4+s.x)*(.2+this.wave),s.o.rotation.z=Math.sin(e*1.1+s.d)*(.07+this.wave*.2),t>.2&&Math.sin(e*2+s.d)>.3&&Mt(s.x,4,s.d,6,s.x<0?"green":"red",t);if(this.rain.visible=!!m.rain,m.rain){let s=this.rain.geometry.attributes.position,r=s.array,a=this.cam.position,o=n?26:5;this.rp.forEach((l,c)=>{l[1]-=i*70*l[3],l[0]-=i*o,l[1]<-30&&(l[1]+=80,l[0]=xe(-70,90));let h=c*6,u=a.x+l[0],d=a.y+l[1],f=a.z-l[2];r[h]=u,r[h+1]=d,r[h+2]=f,r[h+3]=u+o*.028,r[h+4]=d+2.2*l[3],r[h+5]=f}),s.needsUpdate=!0}for(let s of this.gulls){s.a+=s.v*i;let r=!n;s.g.visible=r;let a=s.cx+Math.cos(s.a)*s.R,o=s.e+Math.sin(s.a*2.3)*3,l=s.cd+Math.sin(s.a)*s.R*.7,c=Math.atan2(-Math.sin(s.a),-Math.cos(s.a)*.7);if(s===this.gulls[0]&&m.gull){let u=m.gull.c,d=u.lane,f=u.p*d.dir,p=m.spans[d.span].d+d.dOff,y=m.gull.t,x=y<.9?y/.9:Math.max(0,1-(y-.9)/2.5);a=Gs(a,f,x),o=Gs(o,Ue+4,x),l=Gs(l,p,x)}s.g.position.set(a,o,-l),s.g.rotation.y=c;let h=Math.sin(e*7+s.ph)*(Math.sin(e*.7+s.ph)>-.2?.55:.1);s.l.rotation.z=-h,s.r.rotation.z=h}for(let s of this.debris)s.o.visible=!!n&&m.state!=="title",n&&(s.x-=s.v*i,s.x<-150&&(s.x=150,s.e=xe(12,42),s.d=xe(75,150)),s.o.position.set(s.x,s.e+Math.sin(e*3+s.r)*4,-s.d),s.o.rotation.set(e*s.r,e*1.7,e*s.r*.6));if(n)for(let s=0;s<2;s++)Math.random()<.6&&m.fx.push({k:"splash",x:xe(-60,60),e:.4,d:xe(50,180),vx:-9,ve:xe(4,9),vd:0,t:0,life:xe(.4,.9)})},camera(i,e){let t=innerWidth/innerHeight,n=this.camT,s=ht(),r,a,o=42;if(m.state==="title"){let h=e*.05;r=[Math.cos(h)*74+6,26+Math.sin(h*1.7)*9,38+Math.sin(h)*26],a=[t>1.1?-20:0,21,120],o=46}else if(m.intro){let h=Ym(Ht(m.introT/14,0,1)),u=Ti().fly||0,d=[[-95,12,60],[40,70,20],[-30,8,40],[10,14,26],[-110,40,90],[70,60,200],[-60,16,50]][u%7],f=[[0,20,125],[0,10,130],[16,22,120],[-6,16,130],[-20,10,122],[-10,18,122],[4,24,124]][u%7];r=[Gs(d[0],40,h),Gs(d[1],30,h),Gs(d[2],40,h)],a=f,o=46}else{r=[62,s?48:41,30],a=[-3,13,121];let h=m.spans[0];h&&(a[1]+=h.h*3.5)}if(t<1.5){let h=Ht((1.5-t)/.9,0,1);o=Gs(o,66,h),m.state!=="title"&&!m.intro&&(r[0]-=h*14,r[2]-=h*8)}if(m.crashCam){let h=m.crashCam.s;r=[h.x+34,24,h.d-34],a=[h.x,16,h.d+6],o=40}if(m.finale){let h=e*.12;r=[Math.cos(h)*88,34,120+Math.sin(h)*88],a=[0,20,120],o=44}n.p.set(r[0],r[1],-r[2]),n.l.set(a[0],a[1],-a[2]);let l=this.snap?1:1-Math.exp(-i*(m.crashCam?4:m.intro||m.state==="title"?1.6:1.9));this.snap=!1,this.cp.lerp(n.p,l),this.cl.lerp(n.l,l),this.cf+=(o-this.cf)*l;let c=this.cam;c.position.copy(this.cp),c.position.x+=Math.sin(e*.4)*.35,c.position.y+=Math.sin(e*.53)*.25,m.shake>0&&(c.position.x+=(Math.random()-.5)*m.shake*1.7,c.position.y+=(Math.random()-.5)*m.shake*1.7),c.fov=this.cf,c.lookAt(this.cl),c.updateProjectionMatrix(),c.updateMatrixWorld()}},Ym=i=>i<.5?2*i*i:1-Math.pow(-2*i+2,2)/2;function DM(i){return function(){i|=0,i=i+1831565813|0;let e=Math.imul(i^i>>>15,1|i);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function UM(i){return i.type==="ambulance"?"ambulance":i.type==="truck"?wt(["delivery","garbage-truck","delivery"]):i.type==="pickup"?wt(["truck","truck-flat"]):i.type==="van"?wt(["van","suv-luxury"]):wt(["sedan","sedan-sports","hatchback-sports","suv","taxi","sedan","hatchback-sports","police"])}var Hd=ae("ov"),Ie=Hd.getContext("2d"),sn=0,wi=0,lo=1,co="Nunito, -apple-system, sans-serif";function $s(i,e,t,n,s){Ie.beginPath(),s=Math.min(s,t/2,n/2),Ie.moveTo(i+s,e),Ie.arcTo(i+t,e,i+t,e+n,s),Ie.arcTo(i+t,e+n,i,e+n,s),Ie.arcTo(i,e+n,i,e,s),Ie.arcTo(i,e,i+t,e,s),Ie.closePath()}function ds(){lo=Math.min(devicePixelRatio||1,2),sn=innerWidth,wi=innerHeight,Hd.width=sn*lo,Hd.height=wi*lo,Lt.resize();let i=eh&&wi>sn&&m.state==="play";Nt("rotate",i),clearTimeout(ds.t),i&&(ds.t=setTimeout(()=>Nt("rotate",!1),4500))}function FM(i,e,t,n){Ie.font="800 "+Ht(sn/88,11,15)+"px "+co;let s=Math.min(Ie.measureText(t).width+18,270),r=26,a=Ht(i-s/2,4,sn-s-4),o=e-r-12;Ie.fillStyle=n?"#ffe3dc":"#fffdf6",Ie.shadowColor="rgba(0,0,0,.35)",Ie.shadowBlur=8,$s(a,o,s,r,12),Ie.fill(),Ie.shadowBlur=0;let l=Ht(i,a+12,a+s-12);Ie.beginPath(),Ie.moveTo(l-6,o+r-1),Ie.lineTo(l+1,o+r+9),Ie.lineTo(l+7,o+r-1),Ie.fill(),Ie.fillStyle=n?"#b3261e":"#1d2433",Ie.textAlign="center",Ie.fillText(t,a+s/2,o+18,s-12)}function Rd(i,e,t,n){Ie.fillStyle="rgba(8,14,26,.75)",$s(i-40/2-3,e-10,46,10,5),Ie.fill(),Ie.fillStyle=t>.5?"#6fe07a":t>.25?"#ffd24a":"#ff5a4a",$s(i-40/2,e-7.5,Math.max(4,40*Ht(t,0,1)),5,2.5),Ie.fill(),Ie.font="18px sans-serif",Ie.textAlign="right";let r=n||(t<.3?"\u{1F621}":t<.55?"\u{1F615}":"");r&&Ie.fillText(r,i-40/2-6,e+2)}function Km(i,e,t,n,s){Ie.font="900 14px "+co;let r=Ie.measureText(t).width+20,a=Ht(i,r/2+(e<340&&sn>700?250:6),sn-r/2-6);Ie.fillStyle=s||"rgba(8,16,30,.82)",$s(a-r/2,e-13,r,25,12),Ie.fill(),Ie.strokeStyle=n,Ie.lineWidth=2,Ie.stroke(),Ie.fillStyle=n,Ie.textAlign="center",Ie.fillText(t,a,e+5)}function p0(){if(Ie.setTransform(lo,0,0,lo,0,0),Ie.clearRect(0,0,sn,wi),m.state!=="play"||m.intro)return;for(let e of m.lanes){let t=m.spans[e.span],n=t.d+e.dOff,s=null,r=0;for(let a of e.cars){let o=Ue+4.4+(Math.abs(a.p)<Vs?t.h*zn:0),l=Lt.project(a.p*e.dir,o,n),c=l.ok&&l.X>0&&l.X<sn;a.bubble&&c&&FM(l.X,l.Y,a.bubble.text,a.bubble.angry),a.type==="ambulance"&&a.state==="go"&&!a.scored&&c&&Rd(l.X,l.Y-6,a.deadline/Ei[m.diff].amb,"\u{1F691}"),!a.committed&&a.state==="go"&&a.type!=="ambulance"&&a.v<1.5&&(c?(!s||a.pat/a.patMax<s.r)&&(s={c:a,r:a.pat/a.patMax,P:l}):r++)}if(s&&s.r<.85&&!s.c.bubble&&Rd(s.P.X,s.P.Y,s.r),r>0){let a=e.dir>0,o=Ht(Lt.project(a?-90:60,Ue+8,n).Y,150,wi-170);Km(a?60:sn-128,o,(a?"\u25C0 ":"")+"+"+r+" waiting"+(a?"":" \u25B6"),"#ffb3a0","rgba(50,14,14,.8)")}}let i=xo(ht()?0:void 0);for(let e of m.ships){if(e.req<=0||Ai(e))continue;let t=Lt.project(e.x,Xs(e.req)+3.4,e.dir>0?Math.max(e.d,48):e.d);if(!t.ok||t.X<-80||t.X>sn+80)continue;let n=m.spans.every(r=>e.passed[r.i]||r.h>=e.req-.004),s=Ht(t.Y-10,86,wi-60);if(Km(t.X,s,e.T.icon+" "+(e.type==="ghost"?"???":Math.round(e.req*100)+"%")+(e.hold?" \xB7 HOLDING":e.defiant&&!e.noradio?" \xB7 NOT WAITING":n?" \u2713":""),n?"#6dffa6":e.hold?"#9fd8ff":e.defiant?"#ff8a7a":"#ffd27a"),e.hold){let r=e.pat/e.patMax;Rd(Ht(t.X,60,sn-60),s+27,r,r<.3?"\u{1F621}":"\u23F3")}}for(let e of m.texts){let t=Lt.project(e.x,e.e,e.d);if(!t.ok)continue;let n=e.t/e.life,s=(e.size>1?27:20)*Ht(sn/1100,.72,1.25)*(n<.12?.6+n*4.5:1.12-Math.min(.12,n*.4));Ie.globalAlpha=n>.7?(1-n)/.3:1,Ie.font="400 "+s+"px Bungee, "+co,Ie.textAlign="center",Ie.lineWidth=5,Ie.lineJoin="round",Ie.strokeStyle="rgba(10,16,30,.85)",Ie.strokeText(e.text,t.X,t.Y),Ie.fillStyle=e.color,Ie.fillText(e.text,t.X,t.Y),Ie.globalAlpha=1}if(m.robot){let e=m.robot.hold/m.robot.need,t=Math.min(420,sn*.6),n=sn/2-t/2,s=wi*.5;Ie.fillStyle="rgba(8,16,30,.85)",$s(n-10,s-40,t+20,72,16),Ie.fill(),Ie.font="400 17px Bungee, "+co,Ie.textAlign="center",Ie.fillStyle="#7ff0ff",Ie.fillText("\u{1F916} HOLD LIFT TO OVERRIDE",sn/2,s-14),Ie.fillStyle="#1c3346",$s(n,s,t,18,9),Ie.fill(),Ie.fillStyle="#5df2ff",$s(n,s,Math.max(12,t*e),18,9),Ie.fill()}m.crank&&m.spans[0].h<1&&(m.spans[0].raiseReq||m.spans[0].waiting)&&(Ie.font="400 "+(22+Math.sin(m.time*16)*3)+"px Bungee, "+co,Ie.textAlign="center",Ie.lineWidth=6,Ie.strokeStyle="#0a1020",Ie.strokeText("TAP LIFT! TAP TAP TAP!",sn/2,wi*.47),Ie.fillStyle="#ffd24a",Ie.fillText("TAP LIFT! TAP TAP TAP!",sn/2,wi*.47))}var xn=[],$m={},jd={},ho=new Set,oi={lift:!1,hits:new Set},Qc=!1,Kn=null,Cd=0,Gd=0,eh="ontouchstart"in window||navigator.maxTouchPoints>0,m0=["sTitle","sSetup","sChar","sHow","sPause","sSummary","sOver"];function Nt(i,e){ae(i).classList.toggle("hidden",!e)}function _n(i){m0.forEach(e=>Nt(e,e===i)),g0(),i&&Qc&&uo(nf(i))}function Qd(){return m0.find(i=>!ae(i).classList.contains("hidden"))}function ef(i){return i=Math.max(0,Math.ceil(i)),Math.floor(i/60)+":"+String(i%60).padStart(2,"0")}eh&&document.body.classList.add("touch");function Dn(){q.init()}function Wr(){m.spans.forEach(i=>{i.ai=m.demo||m.mode==="vsai"&&i.i===1})}var OM={Space:"lift",KeyS:"lower",KeyR:"radio",KeyW:"wave",KeyE:"clear"},BM={ArrowUp:"lift",ArrowDown:"lower",KeyL:"radio",KeyK:"wave",KeyJ:"clear"};addEventListener("keydown",i=>{Dn(),Qc=!0;let e=i.code;if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e)&&i.preventDefault(),!i.repeat){if(jd[e]=!0,m.state==="play"){if(e==="KeyP"||e==="Escape")return Xr();if(m.intro&&(e==="Enter"||e==="Space"))return _o();if(e==="KeyM")return qd();if(e==="KeyF")return po();ho.add(e);return}if(e==="KeyM")return qd();if(e==="KeyF")return po();e==="ArrowUp"?us(0,-1):e==="ArrowDown"?us(0,1):e==="ArrowLeft"?us(-1,0):e==="ArrowRight"?us(1,0):e==="Enter"||e==="Space"||e==="NumpadEnter"?Vd():(e==="Escape"||e==="KeyP"||e==="Backspace")&&x0()}});addEventListener("keyup",i=>{jd[i.code]=!1});function Zm(i){let e={lift:0,liftPress:!1,lowerPress:!1,radio:!1,wave:!1,clear:!1};for(let t in i){let n=i[t];n==="lift"?(jd[t]&&(e.lift=1),ho.has(t)&&(e.liftPress=!0)):ho.has(t)&&(n==="lower"?e.lowerPress=!0:e[n]=!0)}return e}function yo(i,e){let t=ae(i);t.addEventListener("pointerdown",s=>{s.preventDefault(),Dn();try{t.setPointerCapture(s.pointerId)}catch{}e(!0)});let n=s=>{e(!1)};t.addEventListener("pointerup",n),t.addEventListener("pointercancel",n),t.addEventListener("lostpointercapture",n),t.addEventListener("contextmenu",s=>s.preventDefault())}yo("tLift",i=>{oi.lift=i,i&&oi.hits.add("liftPress")});yo("tLower",i=>{i&&oi.hits.add("lowerPress")});yo("tRadio",i=>{i&&oi.hits.add("radio")});yo("tWave",i=>{i&&oi.hits.add("wave")});yo("tClear",i=>{i&&oi.hits.add("clear")});function kM(){let i=oi.hits;return{lift:oi.lift?1:0,liftPress:i.has("liftPress"),lowerPress:i.has("lowerPress"),radio:i.has("radio"),wave:i.has("wave"),clear:i.has("clear")}}document.addEventListener("gesturestart",i=>i.preventDefault());document.addEventListener("dblclick",i=>i.preventDefault());function zM(){return xn=(navigator.getGamepads?Array.from(navigator.getGamepads()):[]).filter(e=>e&&e.connected).sort((e,t)=>e.index-t.index).slice(0,2),xn.map((e,t)=>{let n=$m[e.index]||{b:[],up:!1,down:!1,left:!1,right:!1},s=e.buttons.map(d=>d.pressed||d.value>.5),r=d=>e.buttons[d]?e.buttons[d].value:0,a=e.axes[1]||0,o=e.axes[0]||0,l={up:s[12]||a<-.55,down:s[13]||a>.6,left:s[14]||o<-.6,right:s[15]||o>.6},c=d=>s[d]&&!n.b[d],h=d=>l[d]&&!n[d];$m[e.index]=Object.assign({b:s},l),s.some(d=>d)&&(Qc=!0,Dn());let u=Math.max(s[0]?1:0,r(7)>.08?Ht(r(7)*1.15,.3,1):0,a<-.3?Ht(-a*1.2,.3,1):0,s[12]?1:0);return{pad:e,slot:t,src:{lift:u,liftPress:c(0)||c(7)||h("up"),lowerPress:c(1)||h("down"),radio:c(2),wave:c(3),clear:c(4)||c(5)},menu:{up:h("up"),down:h("down"),left:h("left"),right:h("right"),a:c(0),b:c(1),start:c(9),view:c(8)}}})}addEventListener("gamepadconnected",i=>{Dn();let e=(navigator.getGamepads?Array.from(navigator.getGamepads()):[]).filter(t=>t&&t.connected).length;Ri("\u{1F3AE} Controller connected: Player "+Math.min(e,2)),q.select(),th()});addEventListener("gamepaddisconnected",()=>{Ri("\u{1F3AE} Controller disconnected"),th(),m.state==="play"&&Xr()});function so(i){let e={lift:0,liftPress:!1,lowerPress:!1,radio:!1,wave:!1,clear:!1};for(let t of i)if(t){e.lift=Math.max(e.lift,t.lift);for(let n of["liftPress","lowerPress","radio","wave","clear"])e[n]=e[n]||t[n]}return e}function tf(i){return Array.from(ae(i).querySelectorAll(".btn")).filter(e=>e.offsetParent!==null&&!e.disabled)}function g0(){Kn&&Kn.classList.remove("focus"),Kn=null}function uo(i){if(i){g0(),Kn=i,i.classList.add("focus");try{i.scrollIntoView({block:"nearest"})}catch{}}}function us(i,e){let t=Qd();if(!t)return;let n=tf(t);if(!n.length)return;if(!Kn||!n.includes(Kn)){uo(nf(t)||n[0]),q.click();return}let s=Kn.getBoundingClientRect(),r=s.left+s.width/2,a=s.top+s.height/2,o=null,l=1/0;for(let c of n){if(c===Kn)continue;let h=c.getBoundingClientRect(),u=h.left+h.width/2-r,d=h.top+h.height/2-a,f=u*i+d*e;if(f<=6)continue;let p=f+Math.abs(u*e-d*i)*2.5;p<l&&(l=p,o=c)}o&&(uo(o),q.click())}function Vd(){let i=Qd();i&&((!Kn||!tf(i).includes(Kn))&&uo(nf(i)),Kn&&Kn.click())}function nf(i){let e={sTitle:"bStory",sSetup:"bSetupGo",sHow:"bHowBack",sPause:"bResume",sOver:"bAgain"};if(i==="sChar")return ae("charRow").querySelector(".sel")||ae("bCharGo");if(i==="sSummary"){let t=ae("upgList").querySelector(".btn");return t&&t.offsetParent!==null?t:ae("bNext")}return e[i]?ae(e[i]):tf(i)[0]}function x0(){let i=Qd();i==="sHow"?ae("bHowBack").click():i==="sPause"?sf():i==="sSetup"?ae("bSetupBack").click():i==="sChar"&&ae("bCharBack").click()}ae("credits2").textContent=ae("credits").textContent;function th(){let i=xn.length;ae("padLine").textContent=i>=2?"\u{1F3AE} Two controllers ready":i===1?"\u{1F3AE} Controller ready. Add a second one for two players.":"\u{1F3AE} Xbox controllers work. Connect one and press any button."}var Wd={story:[["solo","Solo","You run the whole bridge."],["coopai","Computer teammate","You lift. Your partner handles radio, waving and ambulances."],["coop","Two players","Player 1 lifts. Player 2 runs the radio, waving and ambulances."]],versus:[["vsai","Against the computer","Two bridges side by side. Most points after four rounds wins."],["vs","Player against player","Two bridges side by side. Player 1 near, Player 2 far."]]},Jm=(i,e,t)=>ae(i).querySelectorAll("[data-"+e+"]").forEach(n=>n.classList.toggle("sel",n.dataset[e]===String(t))),HM={easy:"Relaxed. A scrape costs points, never the game. You can finish the whole week.",normal:"Three scrapes in a shift and you are done.",hard:"One scrape. That is it."},fs=0,fo=()=>xt.get("maxday",0),_0=()=>xt.get("stars",{});function nh(i){m.kind=i,xt.set("kind",i);let e=Wd[i==="versus"?"versus":"story"];e.some(t=>t[0]===m.mode)||(m.mode=e[0][0]),fs=Math.min(fo(),6),ae("setupTitle").textContent=i==="story"?"STORY":i==="endless"?"ENDLESS":"VERSUS",ae("modeRow").innerHTML=e.map(t=>`<button class="btn" data-mode="${t[0]}">${t[1]}</button>`).join(""),ih(),_n("sSetup")}function ih(){Jm("modeRow","mode",m.mode),Jm("diffRow","diff",m.diff);let i=[...Wd.story,...Wd.versus].find(n=>n[0]===m.mode);ae("modeHelp").textContent=i[2],ae("diffHelp").textContent=HM[m.diff],Nt("dayWrap",m.kind==="story");let e=_0();ae("dayRow").innerHTML=Vr.map((n,s)=>{let r=s>fo(),a=e[s]||0;return`<button class="btn day ${s===fs?"sel":""}" data-day="${s}" ${r?"disabled":""}><b>${n.day}</b><i>${r?"\u{1F512}":"\u2605".repeat(a)+"<u>"+"\u2605".repeat(3-a)+"</u>"}</i></button>`}).join(""),ae("dayName").textContent=Vr[fs].name;let t=xt.get("best_"+m.kind+"_"+m.diff,0);ae("bestLine").textContent=t?"Best on "+Ei[m.diff].label+": "+t.toLocaleString():""}var Yc=1;function sh(i){Yc=i,ae("charTitle").textContent=i===2?m.mode==="coopai"?"PICK YOUR TEAMMATE":"PLAYER 2, PICK":ht()||m.mode==="coop"?"PLAYER 1, PICK":"WHO IS ON THE BRIDGE?";let e=i===2?m.char2:m.char;ae("charRow").innerHTML=Object.keys(Nn).map(t=>{let n=Nn[t],s=i===2&&t===m.char;return`<button class="btn char ${t===e&&!s?"sel":""}" data-char="${t}" ${s?"disabled":""}>${s0(t)}<b>${n.name}</b><em>${n.perk}</em><small>${n.desc}</small></button>`}).join(""),ae("charNote").textContent=ht()?"Perks are off in Versus so it stays fair.":"",_n("sChar")}ae("charRow").addEventListener("click",i=>{let e=i.target.closest("[data-char]");if(!e||e.disabled)return;Dn(),q.select();let t=e.dataset.char;t==="patches"&&q.play("bark1",.8),Yc===2?(m.char2=t,xt.set("char2",t)):(m.char=t,xt.set("char",t),m.char2===t&&(m.char2=t==="susan"?"chris":"susan")),Yc===1&&m.mode!=="solo"?sh(2):ah()});ae("modeRow").addEventListener("click",i=>{let e=i.target.closest("[data-mode]");e&&(Dn(),q.select(),m.mode=e.dataset.mode,xt.set("mode",m.mode),ih())});ae("diffRow").addEventListener("click",i=>{let e=i.target.closest("[data-diff]");e&&(Dn(),q.select(),m.diff=e.dataset.diff,xt.set("diff",m.diff),ih())});ae("dayRow").addEventListener("click",i=>{let e=i.target.closest("[data-day]");!e||e.disabled||(Dn(),q.select(),fs=+e.dataset.day,ih(),Qc&&uo(ae("dayRow").children[fs]))});var Ot=(i,e)=>ae(i).onclick=()=>{Dn(),e()};Ot("bStory",()=>{q.select(),nh("story")});Ot("bEndless",()=>{q.select(),nh("endless")});Ot("bVersus",()=>{q.select(),nh("versus")});Ot("bHow",()=>{q.click(),_n("sHow")});Ot("bHowBack",()=>{q.click(),_n(m.state==="paused"?"sPause":"sTitle")});Ot("bSetupBack",()=>{q.click(),_n("sTitle")});Ot("bSetupGo",()=>{q.select(),sh(1)});Ot("bCharBack",()=>{q.click(),Yc===2?sh(1):_n("sSetup")});Ot("bResume",()=>sf());Ot("bQuit",()=>{q.click(),y0()});Ot("bVolDn",()=>{q.setVol(q.vol-.1),q.click(),qr()});Ot("bVolUp",()=>{q.setVol(q.vol+.1),q.click(),qr()});Ot("bMusic",()=>{q.setMusic(!q.musicOn),q.click(),qr()});Ot("bVoice",()=>{q.voiceOn=!q.voiceOn,xt.set("voice",q.voiceOn),q.click(),qr()});Ot("bGfx",()=>{let i=["auto","high","low"];Lt.q=i[(i.indexOf(Lt.q)+1)%3],xt.set("q",Lt.q),Lt.slow=!1,Lt.r.shadowMap.enabled=!0,ds(),q.click(),qr()});Ot("bPauseHow",()=>{q.click(),_n("sHow")});Ot("bRestart",()=>{q.select(),v0()});Ot("bAgain",()=>{q.select(),m.kind==="story"?v0():ah()});Ot("bTitle",()=>{q.click(),y0()});Ot("bPause",()=>Xr());Ot("bMute",()=>qd());Ot("bFS",()=>po());Ot("bFS2",()=>po());Ot("skip",()=>_o());function qr(){ae("bMusic").textContent="Music: "+(q.musicOn?"On":"Off"),ae("bVoice").textContent="Voices: "+(q.voiceOn?"On":"Off"),ae("volLbl").textContent="Volume "+Math.round(q.vol*100)+"%",ae("bGfx").textContent="Graphics: "+{auto:"Auto",high:"High",low:"Fast"}[Lt.q],Nt("bRestart",m.kind==="story")}document.addEventListener("pointerdown",()=>Dn(),{passive:!0});function qd(){q.setMute(!q.muted),ae("bMute").textContent=q.muted?"\u{1F507}":"\u{1F50A}",Ri(q.muted?"Sound off":"Sound on",1)}function po(){let i=document,e=i.documentElement;if(i.fullscreenElement||i.webkitFullscreenElement){(i.exitFullscreen||i.webkitExitFullscreen).call(i);return}let t=e.requestFullscreen||e.webkitRequestFullscreen;if(t)try{let n=t.call(e);n&&n.catch&&n.catch(Id)}catch{Id()}else Id()}function Id(){Ri(/iPhone|iPod/.test(navigator.userAgent)?"On iPhone: Share, then Add to Home Screen, plays full screen.":"Full screen is not available in this browser.",4)}function vo(i){Nt("hud",i),Nt("btns",i),Nt("touch",i&&eh)}function y0(){et.clear(),m.state="title",m.finale=!1,rh(),q.weather(0,0),q.music("theme"),vo(!1),Nt("skip",!1),Nt("rotate",!1),ae("dayCard").classList.remove("go"),m.mode="solo",Zd(!0,Math.random()*4|0),m.mode=xt.get("mode","solo"),ht()&&(m.mode="solo"),Wr(),ae("banner").style.opacity=0,_n("sTitle")}function rh(){q.setMotor(0,1),q.setSiren(!1),q.setBell(!1),oi.lift=!1}function GM(i){return xt.get("camp",{})[i]||{upg:{},score:0}}function ah(){Dn(),m.crashInfo=null,m.upg={};let i=0,e=0;if(m.kind==="story"&&(e=fs,e>0)){let t=GM(e);m.upg=Object.assign({},t.upg),i=t.score}Zd(!1,e,m.kind==="endless"),m.players[0].score=i,Wr(),Gd=0,m.state="play",_n(null),vo(!0),b0()}function v0(){let i=m.finale?0:m.shiftIdx;m.finale=!1,fs=i,ah()}function b0(){Nt("score2wrap",ht()),ae("p1lbl").textContent=ht()?Nn[m.char].name:"Score",ae("p2lbl").textContent=Nn[m.char2].name+(m.mode==="vsai"?" (computer)":""),ae("bMute").textContent=q.muted?"\u{1F507}":"\u{1F50A}",ae("waveIc").textContent=m.char==="patches"?"\u{1F436}":"\u{1F44B}",ae("waveLb").textContent=m.char==="patches"?"BARK":"WAVE",ds()}function Xr(){m.state!=="play"||m.over||(m.state="paused",rh(),q.ctx&&et.cur&&q.ctx.suspend(),q.mel&&(q.hold=!0,q.mel.pause()),et.pauseAt=performance.now(),qr(),_n("sPause"))}function sf(){m.state==="paused"&&(q.ctx&&q.ctx.resume(),q.hold=!1,q.mel&&q.musicOn&&q.mel.play().catch(()=>{}),et.until&&(et.until+=performance.now()-et.pauseAt),q.click(),m.state="play",_n(null))}addEventListener("blur",()=>{window.DD_TEST||Xr()});document.addEventListener("visibilitychange",()=>{document.hidden?(Xr(),q.mel&&q.mel.pause()):m.state!=="paused"&&q.mel&&q.musicOn&&q.want&&q.mel.play().catch(()=>{})});var Ln=(i,e)=>'<div class="stat"><b>'+i+"</b><small>"+e+"</small></div>";function M0(){m.state="summary",rh(),et.clear();let i=m.stats,e=Ti(),t=m.shiftIdx,n=t>=AM()-1,s=ht(),r=i.angry===0&&i.scrapes===0&&i.ambLost===0&&i.cars>0;r&&m.players.forEach((d,f)=>{(f===0||s)&&(d.score+=500,d.shiftScore+=500)});let a={easy:6,normal:4,hard:3}[m.diff],o=1+(i.angry<=a?1:0)+(i.scrapes===0?1:0);if(o===3?(q.chime(),jc(120)):q.bigPoints(),!s){let d=_0();d[t]=Math.max(d[t]||0,o),xt.set("stars",d),n||xt.set("maxday",Math.max(fo(),t+1))}ae("sumStars").innerHTML=s?"":[0,1,2].map(d=>`<i class="${d<o?"on":""}" style="animation-delay:${.25+d*.28}s">\u2605</i>`).join(""),ae("sumGoals").innerHTML=s?"":`<span class="ok">\u2713 Finish the shift</span><span class="${i.angry<=a?"ok":""}">${i.angry<=a?"\u2713":"\u2717"} ${a} or fewer angry drivers (${i.angry})</span><span class="${i.scrapes?"":"ok"}">${i.scrapes?"\u2717":"\u2713"} No scrapes${i.scrapes?" ("+i.scrapes+")":""}</span>`,ae("sumKicker").textContent=r?"PERFECT SHIFT \xB7 +500":s?"Round "+(t+1)+" of 4":e.day+" \xB7 shift "+(t+1)+" of 7",ae("sumTitle").textContent=s?"ROUND OVER":e.name.toUpperCase();let l=m.players;ae("sumStats").innerHTML=(s?Ln(l[0].shiftScore.toLocaleString(),Nn[m.char].name)+Ln(l[1].shiftScore.toLocaleString(),Nn[m.char2].name):Ln(l[0].shiftScore.toLocaleString(),"This shift")+Ln(l[0].score.toLocaleString(),"Total"))+Ln(i.cars,"Cars across")+Ln(i.ships,"Ships through")+Ln("\xD7"+Math.min(5,1+Math.floor(l[0].maxCombo/8)),"Best combo")+Ln(i.near,"Close calls")+(i.amb+i.ambLost?Ln(i.amb+"/"+(i.amb+i.ambLost),"Ambulances"):"");let c=o===3?"good":o===2?"meh":"bad";if(ae("sumQuote").innerHTML=m.quotes.length?wt(m.quotes):r?"\u201CNot one honk. Is the bridge even open?\u201D, a confused trucker":"",!s){let d=[];n?d.push("d7e"):(r?d.push("dperf"):e.outro&&d.push(e.outro),e.outro2?d.push(e.outro2):d.push(IM[c])),et.story(d)}let h=ae("upgList");h.innerHTML="",Nt("upgWrap",!s&&!n),Nt("sumNext",s||n);let u=ae("bNext");if(!s&&!n){let d=hM.filter(p=>(m.upg[p.id]||0)<p.max),f=[];for(;f.length<3&&d.length;)f.push(d.splice(Math.random()*d.length|0,1)[0]);for(let p of f){let y=document.createElement("button");y.className="btn",y.innerHTML='<span class="ui">'+p.icon+"</span><b>"+p.name+"</b><small>"+p.desc+"</small>",y.onclick=()=>{Dn(),m.upg[p.id]=(m.upg[p.id]||0)+1,q.select(),jm()},h.appendChild(y)}}u.textContent=n?s?"See who won":"Finish the week":"Next round",u.onclick=()=>{Dn(),q.select(),n?s?rf(!0):S0():jm()},vo(!1),Nt("rotate",!1),_n("sSummary"),xn[0]&&q.rumble(xn[0],.4,200)}function jm(){et.clear();let i=m.shiftIdx+1;if(!ht()){let e=xt.get("camp",{});e[i]={upg:Object.assign({},m.upg),score:m.players[0].score},xt.set("camp",e)}(m.diff==="normal"||m.diff==="hard")&&m.players.forEach(e=>e.strikes=0),_n(null),vo(!0),m.state="play",Zc(i),Wr(),b0()}function S0(){if(m.state!=="summary")return;_n(null),et.clear();let i=m.players,e=m.runStats;m.demo=!0,Zc(0),m.players=i,m.runStats=e,Wr(),m.pal="dawn",m.finale=!0,m.state="finale",m.noShips=!1,q.weather(0,0),q.music("finale"),jc(260),Nt("hud",!0),ae("hud").classList.add("quiet"),Nt("skip",!0),ae("skip").onclick=()=>{et.clear(),n()};let t=!1,n=()=>{t||(t=!0,ae("skip").onclick=()=>_o(),Nt("skip",!1),ae("hud").classList.remove("quiet"),xt.set("won",1),rf(!0))};et.story(["p7","p7b","je"],n),m.skipFin=n}var Qm=i=>{let e=Gm[0][1];for(let[t,n]of Gm)i>=t&&(e=n);return e};function rf(i){if(m.state==="over"||m.state==="title")return;let e=m.finale;m.state="over",m.over=!0,rh(),vo(!1),Nt("rotate",!1);let t=m.players,n=m.runStats,s=m.crashInfo,r="Shift over",a="GAME OVER",o="";if(ht()){let l=[Nn[m.char].name,Nn[m.char2].name],c;s&&!i?c=1-s.pi:c=t[0].score===t[1].score?-1:t[0].score>t[1].score?0:1,r=s&&!i?l[s.pi]+" hit a ship":"Four rounds done",a=c<0?"IT'S A TIE!":l[c].toUpperCase()+" WINS!",o=t[0].score.toLocaleString()+" to "+t[1].score.toLocaleString(),(c===0||m.mode==="vs")&&q.chime(),jc(160)}else e?(r="Seven days. One bridge. Still employed.",a="YOU SAVED THE WEEK!",o=Qm(t[0].score)):m.endless?(r="You lasted "+ef(m.endT),a="SHIFT OVER",o=Qm(t[0].score)):(r=s?"The "+s.ship.toLowerCase()+" hit the span":"Clocked out early",a="CRUNCH!",o="Pruitt is already on his way.");if(ae("overKicker").textContent=r,ae("overTitle").textContent=a,ae("overRank").textContent=o,ae("overStats").innerHTML=(ht()?"":Ln(t[0].score.toLocaleString(),"Final score"))+Ln(n.cars,"Cars across")+Ln(n.ships,"Ships through")+Ln(n.angry,"Angry drivers")+Ln(n.scrapes,"Scrapes"),ae("overQuote").textContent=e?"Endless mode is waiting, and three stars on every day is harder than it looks.":m.quotes.length?wt(m.quotes):"\u201CSame time tomorrow?\u201D, the bridge, probably",ae("bAgain").textContent=m.kind==="story"?e?"Play Monday again":"Retry "+Ti().day:"Play again",Nt("overCredits",e),!ht()&&(e||m.endless||s)){let l="best_"+m.kind+"_"+m.diff,c=xt.get(l,0);t[0].score>c?(xt.set(l,t[0].score),ae("overBest").textContent="\u{1F3C6} New high score on "+Ei[m.diff].label+"!"):ae("overBest").textContent="Best on "+Ei[m.diff].label+": "+c.toLocaleString()}else ae("overBest").textContent="";_n("sOver")}function VM(i,e){let t=Zm(OM),n=Zm(BM),s=kM(),r=e[0]?e[0].src:null,a=e[1]?e[1].src:null;ho.clear(),oi.hits.clear();let o={lift:0,liftPress:!1,lowerPress:!1};if(window.DD_BOT){let h=window.DD_BOT();Yi(m.spans[0],h,i),h.clear&&Gc(0),h.wave&&Vc(0),h.radio&&Wc(0);return}let l=(h,u)=>{u.radio&&Wc(h),u.wave&&Vc(h),u.clear&&Gc(h)};if(m.over){m.spans.forEach(h=>Yi(h,o,i));return}let c=m.mode;if(c==="coop"){let h=so([t,s,r]),u=so([n,a]);Yi(m.spans[0],h,i),l(0,h),l(0,u)}else if(c==="vs"){let h=so([t,s,r]),u=so([n,a]);Yi(m.spans[0],h,i),Yi(m.spans[1],u,i),l(0,h),l(1,u)}else{let h=so([t,n,s,r,a]);Yi(m.spans[0],h,i),l(0,h),c==="coopai"&&u0(i,0),c==="vsai"&&(Yi(m.spans[1],$d(m.spans[1],$c[m.diff==="easy"?"relaxed":m.diff==="hard"?"ruthless":"steady"]),i),WM(i))}}var Pd=0;function WM(i){if(Pd-=i,Pd>0)return;Pd=m.diff==="easy"?1.2:.5,Gr(1)&&(m.diff!=="easy"||Math.random()<.5)&&Gc(1);let e=1;for(let t of m.lanes)if(t.owner===1)for(let n of t.cars)!n.committed&&n.state==="go"&&n.type!=="ambulance"&&n.p>-100&&(e=Math.min(e,n.pat/n.patMax));m.waveCd[1]<=0&&e<(m.diff==="hard"?.4:.25)&&Vc(1)}function qM(i,e){if(m.time+=i,m.intro){m.introT+=i,ho.clear(),oi.hits.clear(),m.spans.forEach(t=>Yi(t,{lift:0},i)),Wm(i),kd(i),e0(i);return}if(m.t+=i,m.waveCd[0]=Math.max(0,m.waveCd[0]-i),m.waveCd[1]=Math.max(0,m.waveCd[1]-i),m.demo)m.spans.forEach(t=>Yi(t,$d(t,$c.steady),i)),u0(i,0),m.shiftLeft-=i,m.shiftLeft<=0&&!m.finale&&(Zc((m.shiftIdx+1)%4),Wr()),m.finale&&Math.random()<i*.5&&jc(40);else{for(;m.beats.length&&m.t>=m.beats[0][0]&&!m.over;)m.beats.shift()[1]();if(VM(i,e),!m.over)if(m.endless){let t=Math.floor(m.endT/75)%Ad.length;m.pal!==Ad[t]&&(m.pal=Ad[t],m.rain=m.pal==="storm",q.weather(m.rain?.6:0,m.rain?.5:0)),m.endT>=(Gd+1)*75&&(Gd++,m.players[0].score+=250,tn("STILL STANDING!",ef(m.endT)+" \xB7 +250",2.2),q.bigPoints())}else m.shiftLeft-=i}if(Wm(i),yM(i),SM(i),kd(i),e0(i),!m.demo&&q.ctx){let t=0,n=1,s=!1;for(let r of m.spans){let a=Math.abs(r.vel)*Yd()*(r.ai?.3:1);a>t&&(t=a,n=r.vel<0?-1:1),r.moving&&!r.ai&&(s=!0)}q.setMotor(Ht(t,0,1),n),q.setBell(s),xn[0]&&t>.3&&q.gap("mr",.22)&&q.rumble(xn[0],.12,200)}if(!m.demo&&!m.over&&!m.endless&&m.shiftLeft<=0&&m.state==="play"){if(m.ships.some(t=>t.entered[0]&&!Ai(t)&&t.req)&&m.shiftLeft>-14)return;M0()}}function e0(i){!m.wind&&m.pal!=="storm"||(m.boltT=(m.boltT||3)-i,m.boltT<=0&&(m.boltT=xe(4,11),Lt.flash=1,m.demo||setTimeout(()=>{q.thunder(),xn[0]&&q.rumble(xn[0],.5,350)},xe(150,900))))}function XM(i){et.tick(),Bc>0&&(Bc-=i,Bc<=0&&(ae("banner").style.opacity=0)),ao>0&&m.state!=="paused"&&(ao-=i,ao<=0&&f0()),kc>0&&(kc-=i,kc<=0&&(ae("toast").style.opacity=0)),m.shake>0&&(m.shake=Math.max(0,m.shake-i*2.2))}function t0(i){let e=m.state==="play"&&!m.over&&!m.demo&&!m.intro;if(Nt("liftWindows",e),!e)return null;let t=null;for(let n=0;n<2;n++){let s=m.spans[n],r=ae("liftCue"+n),a=!!s&&!s.ai;if(Nt("liftCue"+n,a),!a)continue;let o=MM(s,i);n||(t=o),r.dataset.tone=o.tone,r.dataset.timed=String(o.seconds!==void 0),ae("liftLabel"+n).textContent=(m.mode==="vs"?"P"+(n+1)+" \xB7 ":"")+(o.seconds!==void 0?"Start lifting within":"Now"),ae("liftAction"+n).textContent=o.seconds!==void 0?"":o.action,ae("liftTime"+n).textContent=o.seconds===void 0?"":o.seconds+"s",ae("liftShip"+n).textContent=o.detail,r.style.setProperty("--lift-window",(100*(o.fraction||0)).toFixed(0)+"%")}return t}var YM={.4:"\u26F5",.55:"\u{1F986}",.7:"\u{1F3D7}\uFE0F",.85:"\u{1F3F4}\u200D\u2620\uFE0F",1:"\u{1F6A2}"};function w0(i){if(m.state!=="play"){t0(0);return}let e=m.players;ae("score").textContent=e[0].score.toLocaleString(),ht()&&(ae("score2").textContent=e[1].score.toLocaleString());let t=Od(e[0]);ae("combo").textContent=e[0].combo>=2?"\xD7"+t+"  "+e[0].combo+" in a row":"",ae("comboBar").style.width=(t>=5?100:e[0].combo%8/8*100)+"%";let n=a0(),s=p=>n===1/0?e[p].strikes?"Scrapes: "+e[p].strikes:"":"\u{1F6DF}".repeat(Math.max(0,n-e[p].strikes))+"<s>"+"\u{1F6DF}".repeat(Math.min(n,e[p].strikes))+"</s>";ae("strikes").innerHTML=ht()&&n!==1/0?s(0)+" | "+s(1):s(0),ae("shiftName").textContent=m.endless?"Endless":ht()?"Round "+(m.shiftIdx+1)+" of 4":Ti().day+" \xB7 "+Ti().name,ae("timer").textContent=m.shiftLeft<=0&&!m.endless?"LAST SHIP":ef(m.endless?m.endT:m.shiftLeft),ae("timer").style.color=!m.endless&&m.shiftLeft<10?"#ff8a7a":"";let r=xM(m.spans[0]);ae("spanState").textContent=m.robot?"ROBOT HAS CONTROL":r[0],ae("spanState").style.color=m.robot?"#5df2ff":r[1];let a=m.spans[0],o=a.nextReq||0,l=o>0&&a.h>=o-.004;if(ae("gFill").style.height=a.h*100+"%",ae("gFill").style.background=l?"#55f08c":"#ffb347",ae("gNeed").style.bottom=o*100+"%",ae("gNeed").textContent=YM[o]||"\u{1F6A2}",ae("gNeed").style.opacity=o?1:0,ae("gauge").classList.toggle("ok",l),Cd-=i,Cd>0)return;Cd=.2;{let p=ae("scoreBox");ae("radar").style.top=p.offsetTop+p.offsetHeight+8+"px"}let c=Ti(),h=c.warn*2.1*(m.upg.radar?1.5:1)*(m.fog&&!m.upg.radar?.8:1),u=t0(h),d=xo(ht()?0:void 0),f=m.ships.filter(p=>p.req>0&&!Ai(p)).map(p=>({s:p,eta:p.hold?c0(p):Js(p)})).filter(p=>p.eta<h||p.s.hold).sort((p,y)=>p.eta-y.eta).slice(0,wi<520?2:4);if(ae("shipList").innerHTML=f.map(({s:p,eta:y})=>{let x=p.entered.some((b,E)=>b&&!p.passed[E]&&E<m.spans.length),g=x?'<em style="color:#6dffa6">PASSING</em>':p.hold?'<em style="color:#8fd3ff">HOLD</em>':p.defiant&&!p.noradio?'<em style="color:#ff8a7a">COMING</em>':Math.ceil(y)+"s";return'<div class="ship'+(p===d?" tgt":"")+'"><div class="ic">'+p.T.icon+'</div><div class="nm"><b>'+p.name+"</b><small>"+(p.type==="ghost"?"???":Math.round(p.req*100)+"% \xB7 "+p.T.name)+'</small></div><div class="eta">'+g+"</div></div>"}).join(""),eh){let p=Gr(0);ae("tClear").classList.toggle("dim",!p),ae("tClear").classList.toggle("pulse",!!p),ae("waveCd").style.setProperty("--p",Math.round(100*m.waveCd[0]/8)+"%"),ae("radioLb").textContent=d&&d.hold?"GO":"RADIO",ae("tLift").classList.toggle("pulse",!!u&&(u.tone==="now"||u.seconds!==void 0&&u.seconds<=3))}else{let p=Gr(0);Nt("ambHint",!!p)}}var n0=performance.now(),Ld=0,Nd=0;function Kc(i){let e=zM();xn.length!==Kc.n&&(Kc.n=xn.length,th());for(let s of e){let r=s.menu;m.state==="play"?(m.intro&&(r.a||r.b)?_o():r.start&&Xr(),r.view&&po()):m.state==="finale"?(r.a||r.start)&&(et.clear(),m.skipFin()):(r.up&&us(0,-1),r.down&&us(0,1),r.left&&us(-1,0),r.right&&us(1,0),r.a&&Vd(),r.b&&x0(),r.start&&(m.state==="paused"?sf():Vd()))}let t=m.slow>0?.35:1;m.slow>0&&(m.slow-=i);let n=i*t;m.state==="play"||m.state==="title"||m.state==="finale"?qM(n,e):(m.state==="over"||m.state==="summary")&&(m.time+=n,kd(n)),XM(i)}function T0(i){let e=(i-n0)/1e3;n0=i;let t=Ht(e,0,.05);if(!window.DD_TEST&&(Kc(t),Lt.frame(m.state==="paused"?0:t),p0(),w0(t),Lt.q==="auto"&&e<.2&&m.state==="play"&&(Ld+=e,++Nd>=100))){let n=Ld/Nd;Ld=Nd=0,n>.027&&(Lt.slow?n>.034&&Lt.sun.castShadow&&(Lt.sun.castShadow=!1):(Lt.slow=!0,ds()))}requestAnimationFrame(T0)}(async()=>{try{await Promise.all([document.fonts?document.fonts.load("20px Bungee").catch(()=>{}):0,Lt.init(ae("game"))])}catch(i){console.error(i),ae("loadMsg").textContent="The 3D view could not start: "+i.message;return}Zd(!0,0),Wr(),m.state="title",ds(),addEventListener("resize",ds),addEventListener("orientationchange",()=>setTimeout(ds,250)),q.want="theme",th(),Lt.snap=!0,xt.get("won")?ae("bStory").querySelector("small").textContent="You saved the week. Go for three stars.":fo()&&(ae("bStory").querySelector("small").textContent="Continue from "+Vr[Math.min(6,fo())].day),_n("sTitle"),ae("load").classList.add("done"),setTimeout(()=>Nt("load",!1),700),window.DD={G:m,W3:Lt,VO:et,Snd:q,tickFrame:Kc,overlay:p0,hud:w0,startGame:ah,SHIFTS:Vr,store:xt,aiSpanInput:$d,AISK:$c,ambulanceWaiting:Gr,openSetup:nh,openChar:sh,spawnShip:on,endShift:M0,finale:S0,shipDone:Ai,set day(i){fs=i}},requestAnimationFrame(T0)})();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
