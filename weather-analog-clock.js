// Weather Analog Clock · Home Assistant dashboard card
const TAG = "weather-analog-clock";
const defaults = {
  layout: "auto", clock_size: 190, temperature_size: 30, padding: 18,
  show_seconds: true, show_date: true, show_forecast: true, animate: true,
  outdoor_colour: "#ef695c", indoor_colour: "#ffac61", seconds_colour: "#ff923e"
};
const fields = [
  ["layout","Layout",["auto","stacked","horizontal"]],
  ["clock_size","Clock diameter (px)",[90,320]],
  ["temperature_size","Temperature size (px)",[16,54]],
  ["padding","Card padding (px)",[4,40]],
  ["outdoor_colour","Outdoor icon colour","color"],["indoor_colour","Indoor icon colour","color"],
  ["seconds_colour","Seconds hand colour","color"],["show_seconds","Show seconds","checkbox"],
  ["show_date","Show date","checkbox"],["show_forecast","Show daily forecast","checkbox"],
  ["animate","Animate weather background","checkbox"]
];
function inputFor(parent, [key,label,kind], value, change) {
  const row = document.createElement("label");
  row.textContent = label;
  const select = Array.isArray(kind) && typeof kind[0] === "string";
  const input = document.createElement(select ? "select" : "input");
  if (select) for (const item of kind) input.add(new Option(item,item));
  else if (Array.isArray(kind)) {
    input.type = "number"; [input.min,input.max] = kind;
  } else input.type = kind;
  input.name = key;
  if (kind === "checkbox") input.checked = value;
  else input.value = value ?? "";
  input.onchange = () => {
    if (!input.reportValidity() || (input.type === "number" && !input.value)) return;
    change(key,kind === "checkbox" ? input.checked : input.type === "number" ? input.valueAsNumber : input.value);
  };
  row.append(input); parent.append(row);
  return input;
}
const formStyle = 'label{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:10px 0;font:400 15px/1.35 sans-serif}input,select,button{font:inherit;max-width:55%}input[type=number]{width:5em}button{cursor:pointer}';
class ClockEditor extends HTMLElement {
  constructor(){super(); this.attachShadow({mode:"open"});}
  setConfig(config){this.config={...config};this.draw();}
  set hass(hass){const first=!this._hass;this._hass=hass;if(first)this.draw();}
  draw(){
    if(!this.config || !this._hass)return;
    const root=this.shadowRoot;
    root.innerHTML='<style>'+formStyle+'</style>';
    const update=(key,value)=>{
      this.config={...this.config,[key]:value};
      this.dispatchEvent(new CustomEvent("config-changed",{bubbles:true,composed:true,detail:{config:this.config}}));
    };
    for(const [key,label,filter] of [
      ["entity","Weather entity",s=>s.entity_id.startsWith("weather.")],
      ["indoor_entity","Indoor temperature",s=>s.attributes.device_class==="temperature" || s.entity_id.startsWith("climate.") || ["°C","°F","K"].includes(s.attributes.unit_of_measurement)]]) {
      const ids=Object.values(this._hass.states).filter(filter).map(s=>s.entity_id).sort();
      if(this.config[key] && !ids.includes(this.config[key]))ids.push(this.config[key]);
      const select=inputFor(root,[key,label,["",...ids]],this.config[key],update);
      select.options[0].text=key==="entity"?"Choose weather entity":"Hide indoor reading";
    }
    inputFor(root,["profile","Device settings profile","text"],this.config.profile || "",update);
    for(const field of fields)inputFor(root,field,this.config[field[0]]??defaults[field[0]],update);
  }
}
const styles = `
:host{display:block;container-type:inline-size}ha-card{display:block;position:relative;isolation:isolate;overflow:hidden;padding:var(--pad);box-sizing:border-box}
.scene{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.scene.cloud:before,.scene.wet:before,.scene.snow:before{content:"";position:absolute;top:12%;left:0;width:160px;height:52px;border-radius:65px;background:currentColor;color:#97a9bc;opacity:.19;box-shadow:38px -19px 0 -6px,67px -8px 0 -8px;animation:drift 32s ease-in-out infinite alternate}
.scene.sun{background:radial-gradient(circle at 15% 14%,#ffaa393d,transparent 44%)}.scene.night{background:radial-gradient(circle at 85% 10%,#8294cc44,transparent 42%)}
.scene.wet:after,.scene.snow:after{content:"";position:absolute;inset:-32px;background-image:linear-gradient(115deg,transparent 48%,#85bade66 49% 51%,transparent 52%);background-size:17px 29px;opacity:.35;animation:fall 1s linear infinite}
.scene.snow:after{background-image:radial-gradient(circle,#a9bdca 2px,transparent 3px);animation-duration:4s}
@keyframes drift{to{transform:translateX(85%)}}@keyframes fall{to{transform:translateY(29px)}}
.still *, .still:before,.still:after{animation-play-state:paused!important}
@media(prefers-reduced-motion:reduce){.scene:before,.scene:after{animation:none!important}}
.body{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px}
.body.horizontal{flex-direction:row-reverse;flex-wrap:wrap}
@container(min-width:460px){.body.auto{flex-direction:row-reverse}}
.readings{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 18px}
.reading{display:inline-flex;align-items:center;gap:.22em;white-space:nowrap;font-size:var(--temp);font-weight:400;font-variant-numeric:tabular-nums}
.reading span{font-weight:400}.reading ha-icon{--mdc-icon-size:1em;display:inline-flex}
.clock{width:min(var(--dial),100%);text-align:center;flex-shrink:1}
svg{display:block;width:100%;color:var(--primary-text-color,currentColor)}svg text{fill:currentColor;font:500 9px system-ui}svg line{stroke:currentColor;stroke-linecap:round}
.date{margin-top:4px;font:400 15px system-ui}
.settings{display:block;margin:8px 0 0 auto;border:0;background:transparent;color:var(--secondary-text-color,currentColor);padding:6px;cursor:pointer}
[hidden]{display:none!important}.forecast{margin-top:8px}
dialog{box-sizing:border-box;max-height:82vh;width:min(360px,90vw);border:0;border-radius:12px;padding:20px;background:var(--card-background-color,white);color:var(--primary-text-color,black)}
dialog::backdrop{background:#0006}dialog h3{margin-top:0}dialog footer{display:flex;justify-content:space-between}
`+formStyle;
function dial(){
  const marks=Array.from({length:60},(_,i)=>'<line x1="50" x2="50" y1="3" y2="'+(i%5?5:8)+'" stroke-width="'+(i%5?.45:1.2)+'" transform="rotate('+i*6+' 50 50)"/>').join("");
  const numbers=Array.from({length:12},(_,i)=>{
    const angle=i*Math.PI/6;
    return '<text text-anchor="middle" dominant-baseline="central" x="'+(50+36*Math.sin(angle))+'" y="'+(50-36*Math.cos(angle))+'">'+(i||12)+'</text>';
  }).join("");
  return '<svg viewBox="0 0 100 100" role="img">'+marks+numbers+'<line id="hour" x1="50" y1="50" x2="50" y2="28" stroke-width="3"/><line id="minute" x1="50" y1="50" x2="50" y2="17" stroke-width="2"/><line id="second" x1="50" y1="56" x2="50" y2="9" stroke-width="1"/><circle cx="50" cy="50" r="2" fill="currentColor"/></svg>';
}
class WeatherAnalogClock extends HTMLElement {
  static getConfigElement(){return document.createElement(TAG+"-editor");}
  static getStubConfig(hass){return {entity:Object.keys(hass.states).find(id=>id.startsWith("weather."))||"",profile:globalThis.crypto?.randomUUID?.() || String(Date.now())};}
  constructor(){
    super();this.attachShadow({mode:"open"});
    this.shadowRoot.innerHTML='<style>'+styles+'</style><ha-card><div class="scene"></div><div class="body"><div class="readings"><div class="reading" title="Outdoor temperature"><ha-icon icon="mdi:thermometer"></ha-icon><span></span></div><div class="reading" title="Indoor temperature"><ha-icon icon="mdi:home-thermometer-outline"></ha-icon><span></span></div></div><div class="clock">'+dial()+'<div class="date"></div></div></div><div class="forecast"></div><button class="settings" aria-label="Device settings" title="Device settings"><ha-icon icon="mdi:tune-variant"></ha-icon></button><dialog><h3>Settings for this device</h3><div class="controls"></div><footer><button class="reset">Use dashboard defaults</button><button class="done">Done</button></footer></dialog></ha-card>';
    this.q=s=>this.shadowRoot.querySelector(s);
    this.q(".settings").onclick=()=>{this.controls();this.q("dialog").showModal();};
    this.q(".done").onclick=()=>this.q("dialog").close();
    this.q(".reset").onclick=()=>{this.save({});this.controls();};
  }
  getCardSize(){return 6;}
  getGridOptions(){return {columns:12,rows:"auto",min_columns:3};}
  setConfig(config){this.config={...config};this.refresh(true);}
  set hass(hass){this._hass=hass;this.refresh(false);}
  connectedCallback(){this.refresh(true);}
  disconnectedCallback(){clearTimeout(this.timer);}
  save(overrides){
    this.overrides=overrides;
    try{localStorage.setItem(this.key,JSON.stringify(overrides));}catch{}
    this.refresh(false);
  }
  controls(){
    const panel=this.q(".controls");panel.replaceChildren();
    for(const field of fields)inputFor(panel,field,this.options[field[0]],(k,v)=>this.save({...this.overrides,[k]:v}));
  }
  refresh(force){
    if(!this.config || !this._hass || !this.isConnected)return;
    const c=this.config,h=this._hass;
    const key=JSON.stringify([TAG,h.user?.id||"",location.pathname,c.profile||c.entity||""]);
    if(key!==this.key || force){
      this.key=key;
      try{this.overrides=JSON.parse(localStorage.getItem(key))||{};}catch{this.overrides={};}
    }
    const o=this.options={...defaults,...c,...this.overrides};
    const outdoor=h.states[c.entity],indoor=h.states[c.indoor_entity];
    const unit=h.config?.unit_system?.temperature||"";
    const temperature=(v,u)=> v==null || v==="" || !Number.isFinite(Number(v))?"—":Number(v).toLocaleString(h.locale?.language)+u;
    const climate=c.indoor_entity?.startsWith("climate.");
    const readings=this.shadowRoot.querySelectorAll(".reading");
    readings[0].lastChild.textContent=temperature(outdoor?.attributes.temperature,outdoor?.attributes.temperature_unit||unit);
    readings[1].lastChild.textContent=temperature(climate?indoor?.attributes.current_temperature:indoor?.state,indoor?.attributes.unit_of_measurement||unit);
    readings[1].hidden=!c.indoor_entity;
    readings[0].firstChild.style.color=o.outdoor_colour;readings[1].firstChild.style.color=o.indoor_colour;
    for(const [css,key] of [["--pad","padding"],["--temp","temperature_size"],["--dial","clock_size"]])this.style.setProperty(css,Number(o[key])+"px");
    this.q(".body").className="body "+o.layout;
    const condition=outdoor?.state||"";
    const scene=/rain|pouring|lightning|hail/.test(condition)?"wet":/snow/.test(condition)?"snow":/cloud|fog|wind/.test(condition)?"cloud":condition==="sunny"?"sun":condition==="clear-night"?"night":"";
    this.q(".scene").className="scene "+scene+(o.animate?"":" still");
    this.q("#second").style.stroke=o.seconds_colour;
    this.q("#second").style.display=o.show_seconds?"":"none";
    this.q(".date").hidden=!o.show_date;
    const zone=h.locale?.time_zone==="local"?undefined:h.config?.time_zone;
    const sig=JSON.stringify([zone,h.locale?.language,o.show_seconds,o.show_date]);
    if(force || sig!==this.tickKey){
      this.tickKey=sig;
      this.timeFormat=new Intl.DateTimeFormat("en-GB",{timeZone:zone,hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
      this.dateFormat=new Intl.DateTimeFormat(h.locale?.language||"en-GB",{timeZone:zone,weekday:"short",day:"numeric",month:"short"});
      this.tick();
    }
    this.forecast(c.entity,o.show_forecast);
  }
  tick(){
    clearTimeout(this.timer);
    if(!this.isConnected)return;
    const now=new Date();
    const [h,m,s]=this.timeFormat.format(now).split(":").map(Number);
    const angle=(id,a)=>this.q(id).setAttribute("transform","rotate("+a+" 50 50)");
    angle("#hour",30*h+m/2);angle("#minute",6*m+s/10);
    angle("#second",6*s);
    const hand=this.q("#second");
    if(this.options.show_seconds && !matchMedia("(prefers-reduced-motion: reduce)").matches){
      hand.style.transformOrigin="50px 50px";
      hand.getAnimations().forEach(a=>a.cancel());
      hand.animate([{transform:"rotate("+6*s+"deg)"},{transform:"rotate("+6*(s+1)+"deg)"}],{duration:1000,delay:-now.getMilliseconds(),fill:"both"});
    }else hand.getAnimations().forEach(a=>a.cancel());
    this.q("svg").setAttribute("aria-label",this.timeFormat.format(now));
    this.q(".date").textContent=this.dateFormat.format(now).replace(/,/g,"");
    this.timer=setTimeout(()=>this.tick(),(this.options.show_seconds?1000:60000-s*1000)-now.getMilliseconds()+5);
  }
  async forecast(entity,visible){
    const box=this.q(".forecast");
    const key=visible && entity?entity:"";
    if(this.forecastKey===key){if(box.firstChild)box.firstChild.hass=this._hass;return;}
    this.forecastKey=key;box.replaceChildren();box.hidden=!key;
    if(!key)return;
    try{
      const helpers=await window.loadCardHelpers();
      if(this.forecastKey!==key)return;
      const card=helpers.createCardElement({type:"weather-forecast",entity,forecast_type:"daily",show_current:false,show_forecast:true,forecast_slots:5});
      card.hass=this._hass;box.replaceChildren(card);
    }catch{if(this.forecastKey===key)box.textContent="Daily forecast unavailable";}
  }
}
if(!customElements.get(TAG)){
  customElements.define(TAG+"-editor",ClockEditor);
  customElements.define(TAG,WeatherAnalogClock);
  (window.customCards??=[]).push({type:TAG,name:"Weather Analog Clock",description:"Analog clock with indoor and outdoor readings, daily forecast and device settings."});
}
