const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8');
fs.writeFileSync('profile.js','const profile='+read('profile.json')+';');let html=read('index.html').replace(/<script src="(.*?)"><\/script>/g,(_,f)=>'<script>'+read(f)+'</script>');
html=html.replaceAll("location.protocol==='file:'?",'true?');
if(fs.existsSync('../Compare.gif'))html=html.replace('href="../Compare.gif" target="_blank"','href="data:image/gif;base64,'+fs.readFileSync('../Compare.gif').toString('base64')+'" download="Compare.gif"');
fs.writeFileSync('../PET-Preview.html',html);

