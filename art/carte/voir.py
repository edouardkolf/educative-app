import sys; from PIL import Image
i=Image.open(sys.argv[1]).convert('RGB'); n=int(sys.argv[2]) if len(sys.argv)>2 else 3; h=i.height//n+1; s=Image.new('RGB',((i.width+10)*n-10,h),'white')
for k in range(n): s.paste(i.crop((0,(n-1-k)*h,i.width,min(i.height,(n-k)*h))),(k*(i.width+10),0))
s.save('/tmp/v.png'); print(s.size)
