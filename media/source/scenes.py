I="ion-exchange";C="copper-leaching"
SC={
"i_run":dict(page=I,id="run",pal="gold",d=7.2,cold=True,head="Move the control. Watch the machine answer.",head2=[4.55,"The resin is full. Hard water gets through."],var="v",keys=[[.5,4.3,0,97],[4.3,6.2,97,122]],read=1,x=740,y=70,w=1110,look=[0,3,6.9]),
"i_pick":dict(page=I,id="pick",pal="gold",d=4.8,head="Dilute water: calcium wins the beads. Salty water: it lets go.",fs=68,var="conc",keys=[[.7,4.0,2.7,5.3]],js={"map":"(p)=>+(10**p).toPrecision(3)"},read=1,x=780,y=90,w=1060,look=[1,4.5]),
"i_blend":dict(page=I,id="blend",pal="gold",d=4.8,head="Mix treated streams until they hit the target.",var="h",init={"by":8.6,"na":45.5,"h":0},keys=[[.7,3.8,0,45.9]],read=1,x=720,y=190,w=1130,look=[1,4.5]),
"i_plant":dict(page=I,id="plant",pal="gold",d=4.8,head="Ask for more water. See what you must build.",var="Q",keys=[[.7,3.9,40,400]],read=1,x=730,y=130,w=1120,look=[1,4.5]),
"i_lang":dict(page=I,id="run",pal="gold",d=7.2,langs=1,init={"v":60},x=790,y=90,w=1050,fs=80,look=[1,3,5,7]),
"c_heap":dict(page=C,id="p2",pal="pale",prev="gold",d=7.2,head="Stack 30 million tonnes of ore, day by day.",var="day",init={"ore":1,"seq":2},keys=[[.7,6.4,20,3000]],read="cum",x=740,y=150,w=1120,look=[.2,3,6.9]),
"c_cell":dict(page=C,id="p4",pal="pale",d=4.8,head="Push the current too hard and the copper turns to powder.",fs=76,var="i",keys=[[.7,3.7,200,440]],read="ratio",badge=[820,104],x=830,y=130,w=1000,look=[1,4.5]),
"c_bio":dict(page=C,id="bio",pal="pale",d=4.8,head="Heat the heap and different bacteria take over.",var="T",keys=[[.7,3.9,28,56]],read="act",badge=[820,104],x=780,y=150,w=1060,look=[1,4.5]),
"c_plant":dict(page=C,id="p6",pal="teal",prev="pale",d=7.2,head="Then run the whole plant. Five targets, all at once.",goals=1,js={"state":"(p)=>({ore:p<.12?1:0,cycle:Math.round((60+40*Math.min(1,p/.45))/5)*5,vo:10+8*Math.min(1,Math.max(0,(p-.3)/.4)),oa:1,i:250+50*Math.min(1,Math.max(0,(p-.45)/.3)),fe:2,anode:p>.88?1:0})"},keys=[[.9,5.6,0,1]],x=690,y=240,w=1200,look=[1,4,7]),
"c_lang":dict(page=C,id="p3",pal="teal",d=7.2,langs=1,x=770,y=160,w=1090,fs=76,look=[1,3,5,7]),
}
SC["c_heap0"]={**SC["c_heap"],"prev":None,"cold":True}
