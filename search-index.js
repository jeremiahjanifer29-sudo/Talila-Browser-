(function (root) {
  const sites = [
    ['Coolmath Games','https://www.coolmathgames.com/','Browser games, puzzles and strategy','games math snow rider'],
    ['Snow Rider 3D','https://www.coolmathgames.com/0-snow-rider-3d','Snow Rider 3D on Coolmath Games','games browser sled snow rider'],
    ['Poki','https://poki.com/','Play browser games online','games arcade'],
    ['CrazyGames','https://www.crazygames.com/','Browser games and multiplayer games','games arcade'],
    ['itch.io','https://itch.io/games','Independent games and game downloads','games indie browser pc'],
    ['Newgrounds','https://www.newgrounds.com/games','Community-made games and animation','games browser'],
    ['Game Jolt','https://gamejolt.com/games','Community game platform','games indie'],
    ['Roblox','https://www.roblox.com/','Explore Roblox experiences','games roblox'],
    ['Minecraft','https://www.minecraft.net/','Minecraft games and information','games building mojang'],
    ['Minecraft Classic','https://classic.minecraft.net/','Play Minecraft Classic in a browser','games minecraft browser'],
    ['Steam','https://store.steampowered.com/','PC games and game store','games pc valve'],
    ['Epic Games Store','https://store.epicgames.com/','PC games and store','games pc fortnite'],
    ['GOG','https://www.gog.com/','PC game store','games pc'],
    ['Xbox Cloud Gaming','https://www.xbox.com/play','Stream supported Xbox games','games cloud xbox'],
    ['GeForce NOW','https://play.geforcenow.com/','Cloud game streaming','games cloud nvidia'],
    ['PlayStation','https://www.playstation.com/','PlayStation games and consoles','games console ps5'],
    ['Nintendo','https://www.nintendo.com/','Nintendo games and consoles','games console switch'],
    ['Xbox','https://www.xbox.com/','Xbox games and consoles','games console'],
    ['Fortnite','https://www.fortnite.com/','Fortnite information and supported platforms','games epic battle royale'],
    ['Geometry Dash','https://store.steampowered.com/app/322170/Geometry_Dash/','Geometry Dash on Steam','games rhythm pc'],
    ['Among Us','https://www.innersloth.com/games/among-us/','Among Us game information','games multiplayer'],
    ['YouTube','https://www.youtube.com/','Videos and channels','video music'],
    ['Netflix','https://www.netflix.com/','Movies and television','streaming films shows'],
    ['Disney+','https://www.disneyplus.com/','Disney movies and shows','streaming films television'],
    ['Hulu','https://www.hulu.com/','Movies and television','streaming shows'],
    ['Wikipedia','https://en.wikipedia.org/','Free encyclopedia','reference knowledge'],
    ['Khan Academy','https://www.khanacademy.org/','Free lessons and practice','education math science learning'],
    ['NASA','https://www.nasa.gov/','Space missions and science','space astronomy science'],
    ['Britannica','https://www.britannica.com/','Encyclopedia and reference','education knowledge'],
    ['BBC','https://www.bbc.com/','News and information','news world'],
    ['Reuters','https://www.reuters.com/','World news and reporting','news world'],
    ['GitHub','https://github.com/','Software projects and code','programming developers'],
    ['Microsoft','https://www.microsoft.com/','Microsoft products and services','windows software'],
    ['Apple','https://www.apple.com/','Apple products and services','iphone mac'],
    ['Google Maps','https://maps.google.com/','Maps and directions','travel directions places'],
    ['Weather.gov','https://www.weather.gov/','United States weather forecasts','weather forecast usa'],
    ['OpenStreetMap','https://www.openstreetmap.org/','Community maps','maps directions travel']
  ];
  function matches(query) {
    const normalize = s => s.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w => w.length > 1 && !['the','a','an','for','of','how','to','search','online'].includes(w));
    const words = normalize(query);
    if (!words.length) return [];
    return sites.map(site => {
      const name = site[0].toLowerCase();
      const text = site.join(' ').toLowerCase();
      const score = words.reduce((n, word) => n + (name.includes(word) ? 5 : text.includes(word) ? 1 : 0), 0);
      return {site,score};
    }).filter(item => item.score > 0).sort((a,b) => b.score-a.score).map(item => item.site);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {matches,sites};
  else root.TalilaIndex = {matches,sites};
})(typeof window === 'undefined' ? globalThis : window);
