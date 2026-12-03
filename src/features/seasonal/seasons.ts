// Seasonal events. To add one: an entry here, a colour block in
// styles/seasons.scss, its copy under `seasons` in the locale files and its
// decorations in Season.tsx.
export const seasons = [
  // Tết Đinh Mùi: mùng 1 is 6/2/2027. From 23 tháng Chạp week to mùng 16.
  {
    id: 'tet',
    start: '2027-01-25T00:00:00+07:00',
    end: '2027-02-21T00:00:00+07:00',
  },
] as const;

export type SeasonId = (typeof seasons)[number]['id'];

// Runs in <head> before first paint, so the page never flashes the normal
// colours. Pages are prerendered, so the date can only be read here.
// `?season=<id>` previews a season for the tab, `?season=off` turns it off.
export const seasonScript = `(function(s){try{
var q=new URLSearchParams(location.search).get('season');
if(q!==null)sessionStorage.setItem('season',q);
var p=sessionStorage.getItem('season'),n=Date.now(),m=null;
s.forEach(function(e){if(p?e.id===p:n>=Date.parse(e.start)&&n<Date.parse(e.end))m=e.id;});
if(m)document.documentElement.dataset.season=m;
}catch(e){}})(${JSON.stringify(seasons)})`;
