/* Fakes the phone's motion sensors in a desktop browser. __ori(beta, gamma) and __mot(alpha, beta, gamma) fire events;
   window.__tb and __tg are tilt offsets (degrees) applied every 30 ms. Used by the preview smoke tests. */
window.DeviceMotionEvent = window.DeviceMotionEvent || function(){}; window.DeviceOrientationEvent = window.DeviceOrientationEvent || function(){};
DeviceMotionEvent.requestPermission = () => Promise.resolve('granted'); DeviceOrientationEvent.requestPermission = () => Promise.resolve('granted');
window.__ori = (b,g) => { const e = new Event('deviceorientation'); e.beta=b; e.gamma=g; e.alpha=0; dispatchEvent(e); };
window.__mot = (a,b,g) => { const e = new Event('devicemotion'); e.rotationRate={alpha:a,beta:b,gamma:g}; e.accelerationIncludingGravity={x:0,y:-9.8,z:0}; e.acceleration={x:0,y:0,z:0}; e.interval=16; dispatchEvent(e); };
setInterval(()=>window.__ori(45 + (window.__tb||0), (window.__tg||0)), 30);
