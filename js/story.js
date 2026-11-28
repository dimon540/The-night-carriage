export class Story {
 constructor(element,objective){this.element=element;this.objective=objective;this.timer=0;this.queue=[];this.element.textContent='';}
 say(text,duration=6){this.element.textContent=text;this.element.classList.add('visible');this.timer=duration;}
 update(dt){if(this.timer>0){this.timer-=dt;if(this.timer<=0)this.element.classList.remove('visible');}}
 setObjective(text){this.objective.textContent=text;}
}
