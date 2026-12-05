import numpy as np, sys
from PIL import Image
from scipy import ndimage as ndi
src=sys.argv[1]
im=Image.open(src).convert('RGBA'); a=np.array(im)
rgb=a[...,:3].astype(int)
white=(rgb.min(axis=2)>232)|(a[...,3]<20)
# background = white connected to border
lab,n=ndi.label(white)
border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
bg=np.isin(lab,list(border))
fg=~bg
# remove thin outlines fringe: erode small
fg=ndi.binary_opening(fg,iterations=1)
d=ndi.binary_dilation(fg,iterations=7)
l2,n2=ndi.label(d)
objs=ndi.find_objects(l2)
out=[]
for i,s in enumerate(objs):
    h=s[0].stop-s[0].start; w=s[1].stop-s[1].start
    area=(fg[s]&(l2[s]==i+1)).sum()
    out.append((s[0].start,s[1].start,h,w,area))
out.sort(key=lambda t:(round(t[0]/120),t[1]))
for o in out: print(o)
print(len(out))
