import fs from 'fs';
import * as topo from 'topojson-client';
import * as simp from 'topojson-simplify';
import {geoMercator,geoPath} from 'd3-geo';
const W=1000;
const proj=geoMercator().scale(W/2/Math.PI).translate([W/2,W/2]).precision(0.05);
function pathStr(geo,dec){const p=geoPath(proj);let d=p(geo)||'';return d.replace(/-?\d+\.\d+/g,m=>(+m).toFixed(dec).replace(/\.?0+$/,''))}
const minW=+process.argv[2]||0, minWus=+process.argv[3]||0, dec=+process.argv[4]||2;
let world=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
world=simp.simplify(simp.presimplify(world),minW);
let us=JSON.parse(fs.readFileSync('node_modules/us-atlas/states-10m.json'));
us=simp.simplify(simp.presimplify(us),minWus);
const FIPS={"01":"AL","02":"AK","04":"AZ","05":"AR","06":"CA","08":"CO","09":"CT","10":"DE","11":"DC","12":"FL","13":"GA","15":"HI","16":"ID","17":"IL","18":"IN","19":"IA","20":"KS","21":"KY","22":"LA","23":"ME","24":"MD","25":"MA","26":"MI","27":"MN","28":"MS","29":"MO","30":"MT","31":"NE","32":"NV","33":"NH","34":"NJ","35":"NM","36":"NY","37":"NC","38":"ND","39":"OH","40":"OK","41":"OR","42":"PA","44":"RI","45":"SC","46":"SD","47":"TN","48":"TX","49":"UT","50":"VT","51":"VA","53":"WA","54":"WV","55":"WI","56":"WY","60":"AS","66":"GU","69":"MP","72":"PR","78":"VI"};
const countries=topo.feature(world,world.objects.countries).features.filter(f=>f.id!=='840'&&f.id!=='010'&&f.properties.name!=='Antarctica');
const states=topo.feature(us,us.objects.states).features;
const out={W,c:countries.map(f=>[f.properties.name,pathStr(f,dec)]).filter(x=>x[1]),
 s:states.map(f=>[FIPS[f.id]||f.id,pathStr(f,dec)]),
 cb:pathStr(topo.mesh(world,world.objects.countries,(a,b)=>a!==b&&a.id!=='840'&&b.id!=='840'),dec),
 sb:pathStr(topo.mesh(us,us.objects.states,(a,b)=>a!==b),dec)
};
fs.writeFileSync('map.json',JSON.stringify(out));
console.log('bytes',fs.statSync('map.json').size,'countries',out.c.length,'states',out.s.length);
