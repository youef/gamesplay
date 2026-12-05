import numpy as np, json
from PIL import Image
from scipy import ndimage as ndi
src='/mnt/user-data/uploads/7CB29C60-2345-40CF-9E7C-95890B86E29A.png'
a=np.array(Image.open(src).convert('RGBA'))
rgb=a[...,:3].astype(int)
white=(rgb.min(axis=2)>225)|(a[...,3]<128)
lab,_=ndi.label(white)
bd=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
bg=np.isin(lab,list(bd))
a[...,3]=np.where(bg,0,255)
rgb0=a[...,:3]

bands=[(0,256),(256,488),(488,682),(682,905)]
centers=[[90,245,395,545,690,830,975,1110,1245,1370,1490],
 [80,245,395,545,695,850,1000,1135,1270,1385,1490],
 [85,250,450,690,880,1030,1180,1320,1450],
 [80,240,520,700,860,1030,1170,1310,1450]]
FW,FH,S=144,136,0.5
cols=11
sheet=Image.new('RGBA',(FW*cols,FH*4),(0,0,0,0))
img=Image.fromarray(a)
names=[]
for r,(y0,y1) in enumerate(bands):
    cs=centers[r]
    for c,cx in enumerate(cs):
        lo=0 if c==0 else (cs[c-1]+cx)//2
        hi=1536 if c==len(cs)-1 else (cx+cs[c+1])//2
        cell=img.crop((lo,y0,hi,y1))
        bb=cell.getchannel('A').point(lambda v:255 if v>0 else 0).getbbox()
        if not bb: continue
        sp=cell.crop(bb)
        sp=sp.resize((max(1,int(sp.width*S)),max(1,int(sp.height*S))),Image.NEAREST)
        sp=sp.crop((0,0,min(sp.width,FW),min(sp.height,FH)))
        x=c*FW+(FW-sp.width)//2; y=r*FH+FH-sp.height-2
        sheet.alpha_composite(sp,(x,y))
sheet.save('raw/azz.png')
bg=Image.new('RGBA',sheet.size,(120,190,230,255)); bg.alpha_composite(sheet); bg.save('raw/preview.png')
print(sheet.size)
