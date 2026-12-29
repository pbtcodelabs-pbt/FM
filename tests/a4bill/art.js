const g=(x,y,s,b,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${b}</g>`;
const rep=(n,f)=>[...Array(n)].map((_,i)=>f(i)).join('');
const lf=(c)=>`<path d="M0 0C26-20 26-62 0-92C-26-62-26-20 0 0z" fill="${c}"/><path d="M0-4V-78" stroke="#ffffff66" stroke-width="3"/>`;
const A={g,rep,lf,
melon:(x,y,s,r)=>g(x,y,s,`<path d="M-120 0A120 120 0 0 0 120 0z" fill="#1f7a34"/><path d="M-110 0A110 110 0 0 0 110 0z" fill="#d9f2c4"/><path d="M-100 0A100 100 0 0 0 100 0z" fill="#f2495c"/>${[[-60,28],[-25,50],[15,36],[55,30],[-10,78],[35,70],[-45,62]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="5" ry="8" fill="#2a1216"/>`).join('')}`,r),
grape:(x,y,s,c1='#7a3fb0',c2='#9d63d1',r=0)=>g(x,y,s,`<path d="M0-60C10-90 30-100 50-104" stroke="#5a7d2a" stroke-width="8" fill="none"/>${g(18,-70,.9,lf('#5fa53a'),60)}${g(-6,-66,.8,lf('#7cc04c'),-70)}${[[-48,-40],[-16,-44],[16,-44],[48,-40],[-34,-12],[0,-14],[34,-12],[-20,16],[18,16],[0,44]].map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="20" fill="${i%2?c1:c2}"/><circle cx="${p[0]-6}" cy="${p[1]-7}" r="5" fill="#ffffff99"/>`).join('')}`,r),
apple:(x,y,s,c='#d92b2b',r=0)=>g(x,y,s,`<path d="M0-38C-20-62-78-58-78 0C-78 52-36 82-14 78Q0 72 14 78C36 82 78 52 78 0C78-58 20-62 0-38z" fill="${c}"/><path d="M-50-20Q-52-38-34-42" stroke="#ffffffaa" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0-38Q2-66 16-80" stroke="#6b3f1d" stroke-width="8" fill="none"/>${g(10,-58,.55,lf('#4d9e2f'),65)}`,r),
banana:(x,y,s,r=0)=>g(x,y,s,`<path d="M-100-60C-70 40 20 80 110 40L116 56C20 112-110 60-122-50z" fill="#f7c723" stroke="#d99b12" stroke-width="4"/><path d="M-80-62C-40 20 40 50 116 12L122 30C40 84-80 40-106-54z" fill="#ffdc4d" stroke="#d99b12" stroke-width="4"/><path d="M-126-48L-104-74L-84-60" fill="#6b4a12"/>`,r),
cloud:(x,y,s,o=1)=>g(x,y,s,`<g fill="#fff" opacity="${o}"><circle cx="-60" r="42"/><circle cx="-10" cy="-26" r="56"/><circle cx="52" cy="-6" r="46"/><rect x="-100" y="-6" width="200" height="48" rx="24"/></g>`),
jas:(x,y,s)=>g(x,y,s,rep(6,i=>`<path transform="rotate(${i*60})" d="M0 0C24-22 20-60 0-72C-20-60-24-22 0 0z" fill="#fff" stroke="#cfe3d3" stroke-width="3"/>`)+`<circle r="12" fill="#f5c53a"/>`),
fl:(x,y,s,c,c2,n=8)=>g(x,y,s,rep(n,i=>`<path transform="rotate(${i*360/n})" d="M0 0C26-20 24-62 0-72C-24-62-26-20 0 0z" fill="${i%2?c:c2}"/>`)+`<circle r="16" fill="#f9c846"/><circle r="8" fill="#c98412"/>`),
twig:(x,y,s,r,c1,c2)=>g(x,y,s,`<path d="M0 20C-6-60 6-140 20-220" stroke="${c1}" stroke-width="6" fill="none"/>${[[0,-10,-58],[4,-40,55],[2,-84,-48],[8,-112,46],[10,-150,-36],[16,-178,34],[20,-214,4]].map((l,i)=>g(l[0],l[1],.95,lf(i%2?c1:c2),l[2])).join('')}`,r),
maple:(x,y,s,c,r)=>g(x,y,s,`<path d="M0-90L16-54L44-66L38-34L78-30L52-4L62 24L20 20L6 34V80H-6V34L-20 20L-62 24L-52-4L-78-30L-38-34L-44-66L-16-54z" fill="${c}"/>`,r),
star5:(x,y,s,c,r=0)=>g(x,y,s,`<path d="M0-50L12-16H48L19 5L30 40L0 19L-30 40L-19 5L-48-16H-12z" fill="${c}"/>`,r)};
module.exports=A;
