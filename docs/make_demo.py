"""Render the captioned tour after node browser-check.js --capture on Windows."""
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from functools import lru_cache

@lru_cache(None)
def font(size, bold=False):
    return ImageFont.truetype('C:/Windows/Fonts/segoeui'+('b' if bold else '')+'.ttf',size)

# Capture, crop, chapter, heading, narration
scenes=[
 ('workspace',(105,100,1320,410),'THE PROBLEM','Who tests the judge?',
  'A program passes every test. Can you prove it still gives a wrong answer?'),
 ('suite',(110,426,1318,933),'01   /   THE EXERCISE','Find a maximum. Any tied index counts.',
  'Four examples check the learner’s code. Two solvers establish the expected answers.'),
 ('workspace',(105,415,1320,907),'02   /   AUDIT','Three faulty solutions slip through.',
  'JudgeLens tries all 780 arrays of length 1–4 with integer values from −2 to 2.'),
 ('workspace',(558,450,1320,880),'03   /   EVIDENCE','The smallest failure fits in two numbers.',
  'On [0, 1], skipping the last entry returns index 0. Only index 1 is correct.'),
 ('negative',(558,450,1320,880),'04   /   SECOND WITNESS','Clamping negatives creates a false tie.',
  'On [−1, 0], replacing negatives with zero makes the wrong index look valid.'),
 ('tie',(558,450,1320,895),'05   /   FAIRNESS','The checker also rejects a valid answer.',
  'On [0, 0], either index is legal. A judge expecting exactly 0 rejects index 1.'),
 ('preview',(340,205,1084,750),'06   /   PREVIEW','Add three tests. Fix the tie rule.',
  'Preview the exact inputs and rerun the proposed checker before changing the suite.'),
 ('repaired',(110,165,1320,719),'07   /   VERIFY','Four out of four seeded faults caught.',
  'This is a result for this exercise and these candidates. What happens with fresh faults?'),
 ('benchmark',(112,93,1320,622),'08   /   BENCHMARK','50 exercises. 300 seeded faults.',
  'Detection rises from 120 to 200 on the repair set and from 73 to 85 on 100 held-out faults.'),
 ('holdout',(105,418,1320,920),'09   /   THE LIMIT','Fifteen held-out faults still escape.',
  'Here is one. Truncating [0, 0, 0] to two entries loses a duplicate. Inspect it and rerun.'),
 ('studio',(270,30,1160,921),'10   /   YOUR CODE','Bring your own JavaScript functions.',
  'Compare two solvers and up to eight candidates. A disagreement stops the audit.'),
 ('workspace',(102,0,1320,414),'JUDGELENS   /   BUILT WITH CODEX','Make the judge earn your trust.',
  'Open index.html, reproduce a failure and export the evidence. No server required.')]
fps=10
out=cv2.VideoWriter('JudgeLens-demo.webm',cv2.VideoWriter_fourcc(*'VP80'),fps,(1280,720))
assert out.isOpened()
prev=None
for k,(file,box,kicker,title,desc) in enumerate(scenes):
    base=Image.new('RGB',(1280,720),'#121329')
    draw=ImageDraw.Draw(base)
    draw.text((54,26),kicker,font=font(18,True),fill='#b4a5ff')
    draw.text((1224,26),f'{k+1:02}   /   12',font=font(18,True),anchor='ra',fill='#c8cbe0')
    draw.text((52,55),title,font=font(39,True),fill='white')
    draw.rounded_rectangle((52,134,1228,595),radius=18,fill='#f6f7fb')
    shot=Image.open(file+'.png').convert('RGB').crop(box)
    shot.thumbnail((1160,451),Image.Resampling.LANCZOS)
    base.paste(shot,(640-shot.width//2,365-shot.height//2))
    size=26
    while draw.textlength(desc,font=font(size))>1160:size-=1
    draw.text((640,648),desc,font=font(size),anchor='mm',fill='#f4f4ff')
    raw=cv2.cvtColor(np.asarray(base),cv2.COLOR_RGB2BGR)
    for i in range(75):
        frame=cv2.addWeighted(prev,1-i/5,raw,i/5,0) if prev is not None and i<5 else raw.copy()
        cv2.rectangle(frame,(0,713),(round((k*75+i+1)*1280/900),719),(212,230,96),-1)
        out.write(frame)
    prev=raw
out.release()
vid=cv2.VideoCapture('JudgeLens-demo.webm')
count=0
while vid.grab():count+=1
assert count==900
print('Verified',count,'frames at',vid.get(cv2.CAP_PROP_FPS),'fps')

