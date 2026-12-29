from PIL import Image,ImageDraw,ImageFont
from concurrent.futures import ProcessPoolExecutor as P
import glob
F=[x for x in glob.glob('/usr/share/fonts/**/*Bold.ttf',recursive=True) if 'Sans' in x][0]
def one(k):
    i=Image.open(f'f{k:02d}.png').convert('RGB');w,h=i.size
    o=Image.new('RGB',(w,h+200),'#1f2937');o.paste(i,(0,200));d=ImageDraw.Draw(o);f=ImageFont.truetype(F,130)
    t=str(k);b=d.textbbox((0,0),t,font=f);x=(w-b[2])//2;d.rounded_rectangle((x-60,20,x+b[2]+60,180),30,fill='#facc15');d.text((x,100),t,font=f,fill='#111',anchor='lm')
    o.save(f'Bill-{k:02d}.jpg',quality=92,subsampling=0);o.resize((760,round((h+200)*760/w)),Image.LANCZOS).save(f'th{k}.png')
if __name__=='__main__':
    with P(4) as p:list(p.map(one,range(1,31)))
    t=Image.open('th1.png').size;c=Image.new('RGB',(5*780+20,6*(t[1]+20)+20),'#1f2937')
    for k in range(30): c.paste(Image.open(f'th{k+1}.png'),(20+(4-k%5)*780,20+(k//5)*(t[1]+20)))
    c.save('Sab-30.jpg',quality=90,subsampling=0);print(c.size)
    c.resize((c.width//2,c.height//2),Image.LANCZOS).save('chk.png')
    Image.open('f22.png').crop((1550,900,3050,2400)).save('z2.png')
