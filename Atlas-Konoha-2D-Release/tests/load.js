global.window=global;
const J=require('path').join(__dirname,'..','app','js')+'/';
for(const f of ['util','lore','data','lore2','clans_konoha','clans_extra','perks','author','engine','combat','missions','events','story','world','world_wild','world_jobs','world_social','rules','social','places','life','life_pc','demog','power','progress','progress_data','ux','m2_data','m2_art','m2_war','m2_battle','m2_duty','m2_eco','m2_hub','m2_ux','m2_sim','parser'].filter(f=>!(process.env.NOM2&&/^m2_/.test(f)))) require(J+f+'.js');
module.exports=global.ATLAS;
