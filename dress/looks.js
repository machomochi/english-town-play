/* EnglishTown: everything she can wear and how her look is saved (plans/dress-up-plan.md).
   Hairstyles and hair colours (the barber), clothes (Lumi and the tailor), shoes and socks (the shoe shop),
   make-up (Lumi), her face (free, hers from the start) and accessories (DATA.ITEMS, worn as before through S.worn).
   Names use the month's words where they can ("Pink dress", "Red coat", "Short hair"). Prices: plans/economy.md.

   Saves: S.look = {hair, hairCol, top, coat, bottom, shoes, socks, eyes, lips, cheeks, marks, tang} (item ids, null = none)
          S.looks = [ids she owns]. Both are added here when missing, so old saves keep working.
   Looks.get(id), Looks.ITEMS, Looks.SLOTS, Looks.TABS
   Looks.repair(S)        fixes S.look and S.looks (unknown ids, things she doesn't own)
   Looks.owns(S, id), Looks.wear(S, id), Looks.buy(S, id) → true when paid
   Looks.give(id)         the story or a surprise hands her something (owned, not worn)
   Looks.costume(S, slot, id)  another world's clothes: the sheet she walks in there (April's: LEVEL.closet = 'tang')
   Plain script, registers window.Looks. Accessory items are added to DATA.ITEMS here, before main.js reads saves. */
(function(){
'use strict';
const Looks={};window.Looks=Looks;
Looks.HAIR_BLACK=['#0e1213','#0e1213','#181e2e','#302321','#424532'];// her own hair, shade for shade
Looks.TIE_RED=['#3a0c10','#5a191c','#861f21','#9e3b34','#b2191b'];
// slot → what it is, in the order the wardrobe shows them
Looks.SLOTS=['hair','hairCol','top','coat','bottom','socks','shoes','eyes','lips','cheeks','marks'];
// The clothes of another world, one slot each: worn and sold only in that month (DATA.LEVEL.closet names the slot), so her own
// clothes wait in the save and come back with her.
Looks.WORLDS=['tang','sw'];
const NONE={coat:1,socks:1,lips:1,cheeks:1,marks:1};// slots that can be empty (tap the worn one again)
// The wardrobe's tabs: icon grid name, the slots in it.
Looks.TABS=[{id:'hair',name:'Hair',slots:['hair','hairCol']},{id:'clothes',name:'Clothes',slots:['top','coat']},
 {id:'legs',name:'Skirts',slots:['bottom','socks','shoes']},{id:'face',name:'Face',slots:['eyes','lips','cheeks','marks']},{id:'things',name:'Things',slots:['things']}];
// shop: where it is sold (building id). Price 0 = hers from the start.
const I=[
 // hairstyles (the barber, Mr Kwok)
 {id:'pony',slot:'hair',name:'Ponytail',price:0,style:'pony',shop:'barber'},
 {id:'hair-short',slot:'hair',name:'Short hair',price:60,style:'short',shop:'barber'},
 {id:'hair-bob',slot:'hair',name:'Bob',price:80,style:'bob',shop:'barber'},
 {id:'hair-long',slot:'hair',name:'Long hair',price:50,style:'loose',shop:'barber'},
 {id:'hair-bun',slot:'hair',name:'Bun',price:50,style:'bun',shop:'barber',tie:'#e88fb4'},
 {id:'hair-buns',slot:'hair',name:'Two buns',price:70,style:'buns',shop:'barber'},
 {id:'hair-twin',slot:'hair',name:'Pigtails',price:60,style:'twin',shop:'barber',tie:'#f2b632'},
 {id:'hair-braid',slot:'hair',name:'Braid',price:80,style:'braid',shop:'barber',tie:'#e88fb4'},
 // hair colours (the barber)
 {id:'black-hair',slot:'hairCol',name:'Black hair',price:0,col:Looks.HAIR_BLACK,shop:'barber'},
 {id:'brown-hair',slot:'hairCol',name:'Brown hair',price:90,col:'#7a4a30',shop:'barber'},
 {id:'red-hair',slot:'hairCol',name:'Red hair',price:150,col:'#b5452c',shop:'barber'},
 {id:'yellow-hair',slot:'hairCol',name:'Blonde hair',price:150,col:'#e0b45a',shop:'barber'},
 {id:'pink-hair',slot:'hairCol',name:'Pink hair',price:200,col:'#f08cb4',shop:'barber'},
 {id:'purple-hair',slot:'hairCol',name:'Purple hair',price:200,col:'#9a6ad8',shop:'barber'},
 {id:'blue-hair',slot:'hairCol',name:'Blue hair',price:200,col:'#4a86d8',shop:'barber'},
 // tops and dresses (Lumi)
 {id:'shirt',slot:'top',name:'White shirt',price:0,shop:'lumi'},
 {id:'shirt-pink',slot:'top',name:'Pink shirt',price:60,col:'#f6a8c6',collar:'#fbf6ee',shop:'lumi'},
 {id:'shirt-yellow',slot:'top',name:'Yellow shirt',price:60,col:'#f5d55a',collar:'#3c5687',shop:'lumi'},
 {id:'shirt-blue',slot:'top',name:'Blue shirt',price:70,col:'#7aa8e0',collar:'#fbf6ee',shop:'lumi'},
 {id:'shirt-black',slot:'top',name:'Black shirt',price:80,col:'#3a3a46',collar:'#d2483c',shop:'lumi'},
 {id:'shirt-green',slot:'top',name:'Green shirt',price:70,col:'#6cbf7c',collar:'#f5d55a',shop:'lumi',sleeves:true},
 {id:'dress-pink',slot:'top',kind:'dress',name:'Pink dress',price:180,col:'#f48fb1',collar:'#fbf6ee',skirt:'skirt',shop:'lumi'},
 {id:'dress-yellow',slot:'top',kind:'dress',name:'Yellow dress',price:160,col:'#f5d55a',collar:'#f6f2e6',skirt:'skirt',shop:'lumi'},
 {id:'dress-blue',slot:'top',kind:'dress',name:'Blue dress',price:180,col:'#5a8ee0',collar:'#fbf6ee',skirt:'skirt',shop:'lumi'},
 {id:'dress-purple',slot:'top',kind:'dress',name:'Purple dress',price:220,col:'#9a6ad8',collar:'#f2b632',skirt:'long-skirt',shop:'lumi'},
 {id:'dress-white',slot:'top',kind:'dress',name:'White dress',price:260,col:'#f6f2e6',collar:'#e88fb4',skirt:'long-skirt',shop:'lumi'},
 {id:'dress-black',slot:'top',kind:'dress',name:'Black dress',price:300,col:'#2e2a36',collar:'#2e2a36',skirt:'long-skirt',shop:'lumi'},
 // coats and jackets (the tailor, Mrs Yip): worn over the top
 {id:'coat-red',slot:'coat',name:'Red coat',price:220,col:'#c83a32',lapel:'#8f2a26',hem:true,shop:'tailor'},
 {id:'coat-grey',slot:'coat',name:'Grey coat',price:200,col:'#9a968e',lapel:'#5e5a54',hem:true,shop:'tailor'},
 {id:'coat-pink',slot:'coat',name:'Pink coat',price:240,col:'#f0a0bc',lapel:'#fbf6ee',hem:true,shop:'tailor'},
 {id:'coat-brown',slot:'coat',name:'Brown coat',price:230,col:'#a8744a',lapel:'#6b4428',hem:true,shop:'tailor'},
 {id:'jacket-blue',slot:'coat',name:'Blue jacket',price:150,col:'#3c64a8',lapel:'#fbf6ee',shop:'tailor'},
 {id:'jacket-green',slot:'coat',name:'Green jacket',price:150,col:'#3f8a5a',lapel:'#f5d55a',shop:'tailor'},
 // skirts, shorts and pants (the tailor)
 {id:'shorts',slot:'bottom',name:'Blue shorts',price:0,shop:'tailor'},
 {id:'shorts-white',slot:'bottom',name:'White shorts',price:40,col:'#ece6d8',shop:'tailor'},
 {id:'shorts-black',slot:'bottom',name:'Black shorts',price:40,col:'#34343e',shop:'tailor'},
 {id:'skirt-red',slot:'bottom',name:'Red skirt',price:90,col:'#c8423a',skirt:'skirt',shop:'tailor'},
 {id:'skirt-pink',slot:'bottom',name:'Pink skirt',price:90,col:'#f48fb1',skirt:'skirt',shop:'tailor'},
 {id:'skirt-black',slot:'bottom',name:'Black skirt',price:100,col:'#34343e',skirt:'skirt',shop:'tailor'},
 {id:'skirt-green',slot:'bottom',name:'Long green skirt',price:140,col:'#4f9a66',skirt:'long-skirt',shop:'tailor'},
 {id:'pants-blue',slot:'bottom',name:'Blue pants',price:100,col:'#4a6ea8',legs:true,shop:'tailor'},
 {id:'pants-black',slot:'bottom',name:'Black pants',price:100,col:'#34343e',legs:true,shop:'tailor'},
 {id:'pants-brown',slot:'bottom',name:'Brown pants',price:110,col:'#8a6040',legs:true,shop:'tailor'},
 // socks (the tailor) and shoes (the shoe shop, Uncle Ming)
 {id:'socks-white',slot:'socks',name:'White socks',price:20,col:'#f4f1ea',shop:'tailor'},
 {id:'socks-pink',slot:'socks',name:'Pink socks',price:20,col:'#f6a8c6',shop:'tailor'},
 {id:'socks-black',slot:'socks',name:'Black socks',price:20,col:'#3a3a46',shop:'tailor'},
 {id:'sneakers',slot:'shoes',name:'White shoes',price:0,shop:'shoes'},
 {id:'shoes-black',slot:'shoes',name:'Black shoes',price:50,col:'#3a3a46',shop:'shoes'},
 {id:'shoes-red',slot:'shoes',name:'Red shoes',price:60,col:'#d2483c',shop:'shoes'},
 {id:'shoes-pink',slot:'shoes',name:'Pink shoes',price:60,col:'#f48fb1',shop:'shoes'},
 {id:'shoes-brown',slot:'shoes',name:'Brown shoes',price:60,col:'#8a5a36',shop:'shoes'},
 {id:'boots-black',slot:'shoes',name:'Black boots',price:140,col:'#2e2e38',boots:true,shop:'shoes'},
 {id:'boots-brown',slot:'shoes',name:'Brown boots',price:140,col:'#7a4a2a',boots:true,shop:'shoes'},
 // her face: free, hers from the start
 {id:'eyes-dark',slot:'eyes',name:'Dark eyes',price:0},
 {id:'eyes-brown',slot:'eyes',name:'Brown eyes',price:0,col:'#8a5a36'},
 {id:'eyes-green',slot:'eyes',name:'Green eyes',price:0,col:'#3f9a62'},
 {id:'eyes-blue',slot:'eyes',name:'Blue eyes',price:0,col:'#4a86d8'},
 {id:'eyes-grey',slot:'eyes',name:'Grey eyes',price:0,col:'#8c8f96'},
 {id:'freckles',slot:'marks',name:'Freckles',price:0,layer:'freckles',col:'#a8603a',alpha:.7},
 {id:'mole',slot:'marks',name:'Beauty mark',price:0,layer:'mole',col:'#5a3020',alpha:.9},
 // make-up (Lumi)
 {id:'lips-pink',slot:'lips',name:'Pink lipstick',price:30,col:'#ea7aa0',shop:'lumi'},
 {id:'lips-red',slot:'lips',name:'Red lipstick',price:40,col:'#d2343a',shop:'lumi'},
 {id:'lips-purple',slot:'lips',name:'Purple lipstick',price:40,col:'#9a4a9a',shop:'lumi'},
 {id:'blush-pink',slot:'cheeks',name:'Pink blush',price:30,col:'#f07a9a',shop:'lumi'},
 {id:'blush-red',slot:'cheeks',name:'Red blush',price:30,col:'#e0504a',shop:'lumi'},
 // Chang'an, April: Coco's silk shop. sheet: the whole picture of her in it (tools/costume.py); pin: there is one with the hairpin too
 {id:'tang-work',slot:'tang',name:'Blue work clothes',price:0,sheet:'tang-her',pin:'hairpin',shop:'silkshop'},
 {id:'tang-pink',slot:'tang',name:'Pink dress',price:160,sheet:'tang-her-pink',pin:'hairpin',shop:'silkshop'},
 {id:'tang-yellow',slot:'tang',name:'Yellow dress',price:160,sheet:'tang-her-yellow',pin:'hairpin',shop:'silkshop'},
 {id:'tang-green',slot:'tang',name:'Green dress',price:180,sheet:'tang-her-green',pin:'hairpin',shop:'silkshop'},
 {id:'tang-riding',slot:'tang',name:'Riding coat and hat',price:220,sheet:'tang-her-riding',shop:'silkshop'},
 // Stillwater, August: her blue cotton dress, and what Auntie Fan has in the big box at the tea house (tools/costume_sw.py). Bought at her own wardrobe.
 {id:'sw-blue',slot:'sw',name:'Blue dress',price:0,sheet:'sw-her'},
 {id:'sw-boots',slot:'sw',name:'Brown boots and a bag',price:60,sheet:'sw-her-boots'},
 {id:'sw-hat',slot:'sw',name:'Straw hat',price:80,sheet:'sw-her-hat'},
 {id:'sw-shawl',slot:'sw',name:'Warm shawl',price:100,sheet:'sw-her-shawl'},
 {id:'sw-green',slot:'sw',name:'Green dress',price:140,sheet:'sw-her-green'},
 {id:'sw-cream',slot:'sw',name:'Cream dress',price:140,sheet:'sw-her-cream'}];
Looks.ITEMS=I;
const BY={};I.forEach(it=>BY[it.id]=it);
Looks.get=id=>BY[id]||null;
Looks.DEFAULT={hair:'pony',hairCol:'black-hair',top:'shirt',coat:null,bottom:'shorts',socks:null,shoes:'sneakers',eyes:'eyes-dark',lips:null,cheeks:null,marks:null,tang:'tang-work',sw:'sw-blue'};
Looks.isDefault=l=>!l||Looks.SLOTS.every(k=>(l[k]||null)===(Looks.DEFAULT[k]||null));
Looks.free=it=>!it.price;
Looks.owns=(S,id)=>{const it=BY[id];return!!it&&(Looks.free(it)||(S.looks||[]).includes(id))};
Looks.inSlot=slot=>I.filter(it=>it.slot===slot);
// Ying, October: Lady Jin's robes at the Silk Market (places/ying-cast.js says on which days she wears them). The cream court robe is hers.
// Kite Hill, September: her cream blouse and dark trousers, and what Granny Tao has in the cupboard on the stairs (tools/draft/september/closet.py). Bought at her own wardrobe.
[{id:'kh-blouse',name:'White blouse',price:0,sheet:'kh-her'},{id:'kh-yellow',name:'Yellow blouse',price:40,sheet:'kh-her-yellow'},{id:'kh-check',name:'Blue and white shirt',price:60,sheet:'kh-her-check'},
 {id:'kh-hat',name:'Straw hat',price:60,sheet:'kh-her-hat'},{id:'kh-dress',name:'Green dress',price:120,sheet:'kh-her-dress'}].forEach(it=>{it.slot='kh';I.push(it);BY[it.id]=it});
Looks.WORLDS.push('kh');Looks.DEFAULT.kh='kh-blouse';
Looks.WORLDS.push('chu');Looks.DEFAULT.chu='chu-cream';
[['cream','Cream court robe',0,'chu-her'],['red','Red robe',180,'chu-her-red'],['black','Black robe',180,'chu-her-black'],['gold','Robe with a gold border',220,'chu-her-gold'],
 ['blue','Blue robe',160,'chu-her-blue'],['jadepin','Jade hair pin',80,'chu-her-jadepin'],['bronzepin','Bronze hair pin',60,'chu-her-goldpin']]
 .forEach(q=>{const it={id:'chu-'+q[0],slot:'chu',name:q[1],price:q[2],sheet:q[3],shop:'silk'};I.push(it);BY[it.id]=it});
// the sheet of what she wears in that world (or of one thing, id), with the keepsake in her hair when she has it on
Looks.costume=(S,slot,id)=>{const it=BY[id||(S&&S.look&&S.look[slot])]||BY[Looks.DEFAULT[slot]];return it.sheet+(it.pin&&S&&Array.isArray(S.worn)&&S.worn.includes(it.pin)?'-pin':'')};

/* ---------- accessories: worn over her (js/core/actors.js and game/dress/wardrobe.js draw them) ---------- */
// Added to DATA.ITEMS so the save keeps them and the make-up desk, hat stand and Lumi's rack show them too.
Looks.THINGS=[{id:'cap',name:'Red cap',pic:'',price:60,furniture:'hat-stand',shop:'lumi'},
 {id:'hat',name:'Yellow hat',pic:'',price:90,furniture:'hat-stand',shop:'lumi'},
 {id:'bow',name:'Pink bow',pic:'',price:30,furniture:'makeup-desk',shop:'lumi'},
 {id:'glasses',name:'Black glasses',pic:'',price:70,furniture:'makeup-desk',shop:'lumi'},
 // February's prize (plans/story.md): she buys it at Mui's clothes stall on day 30 with her first pay; main.js prizeItem() finds it by prize.
 {id:'bagr',name:'Red bag',pic:'',icon:'assets/outfits/icon-red-bag.png',price:0,prize:'February',furniture:'bag-hooks',gift:"Here's your red bag! It looks lovely on you."},
 // March's prize: the gold name badge from Ms Grace at the Terrace, on day 29 (plans/03-march/story.md). old: not shown at her make-up desk before she has it.
 {id:'badge',name:'Gold name badge',pic:'',price:0,prize:'March',old:true,furniture:'makeup-desk',gift:"Stand still. There! Now the guests know your name."},
 // April's prize: Lady Wei's own hairpin, on day 27 (plans/04-april/story.md). old: not shown at her make-up desk before she has it.
 {id:'hairpin',world:'tang',name:"Lady Wei's hairpin",pic:'',icon:'assets/outfits/icon-hairpin.png',price:0,prize:'April',old:true,furniture:'makeup-desk',gift:"Don't move. There! It looks lovely on you, Chloe."},
 // May's prize: the blue ribbon Mistress Ye ties in her hair on day 24, like the one on his straw hat (plans/05-may/story.md). old: as above.
 {id:'blueribbon',name:'Blue ribbon',pic:'',icon:'assets/outfits/icon-blueribbon.png',price:0,prize:'May',old:true,furniture:'makeup-desk',gift:"One ribbon for his hat, and one for your hair!"},
 // June's prize: the small brass sun from her uniform, which Mr Ma leaves for her at the steamer office, day 30 (plans/06-june/story.md). old: as above.
 {id:'sunpin',name:'Little brass sun',pic:'',icon:'assets/outfits/icon-sunpin.png',price:0,prize:'June',old:true,furniture:'makeup-desk',gift:"Mr Ma left this for you, Chloe. It's your little sun!"},
 // July's prize: a small shell clip that Mimi sends to the pier with Captain Joe, day 30 (the shell with the poem is the keepsake in her bag, life/bag-things.js). old: as above.
 {id:'shellclip',name:'Little shell clip',pic:'',icon:'assets/outfits/icon-shellclip.png',price:0,prize:'July',old:true,furniture:'makeup-desk',gift:"Mimi sent this for you, miss. It's a little shell for your hair!"},
 // August's prize: the brass cog from the tower clock, from Mr Song on day 30 (plans/08-august/story.md; tools/draft/stillwater/prize.py). Nothing to wear: it stands on her shelf
 // (the same one is the keepsake in her bag, life/bag-things.js), so furniture is no wardrobe piece and it shows only on "My year".
 {id:'cog',name:'Brass cog',pic:'',icon:'assets/outfits/icon-cog.png',price:0,prize:'August',old:true,furniture:'shelf',gift:"This is from the big clock, my dear. A small wheel, but nothing moves without it."},
 // September's prize: her own diary, day 30 (plans/09-september/story.md: nothing leaves Yesterday except what she wrote; tools/draft/september/prize.py). It stands on her shelf and is the keepsake in her bag.
 {id:'kitediary',name:'My diary',pic:'',icon:'assets/outfits/icon-kitediary.png',price:0,prize:'September',old:true,furniture:'shelf',gift:"You left this on the bench, Miss. Nothing leaves Yesterday. Only what you wrote."},
 // October's prize: Lady Fan's small bronze bell, day 30 (plans/10-october/story.md; tools/draft/ying/prize.py). Like the cog it stands on her shelf and is the keepsake in her bag.
 {id:'bronzebell',name:'Bronze bell',pic:'',icon:'assets/outfits/icon-bronzebell.png',price:0,prize:'October',old:true,furniture:'shelf',gift:"Keep the bell by your door, and listen to it. Now run!"}];
(function addThings(){const D=window.DATA;if(!D||!D.ITEMS)return;Looks.THINGS.forEach(t=>{if(!D.ITEMS.some(x=>x.id===t.id))D.ITEMS.push(t)})})();
// The things that sit on her head: only one at a time.
Looks.HEAD=['beret','cap','hat'];

/* ---------- the save ---------- */
Looks.repair=function(S){if(!S||typeof S!=='object')return;
 const own=Array.isArray(S.looks)?S.looks.filter(id=>typeof id==='string'&&BY[id]&&!Looks.free(BY[id])):[];S.looks=[...new Set(own)];
 const l=S.look&&typeof S.look==='object'&&!Array.isArray(S.look)?S.look:{};const out={};
 for(const k of Looks.SLOTS.concat(Looks.WORLDS)){const id=l[k];out[k]=(typeof id==='string'&&BY[id]&&BY[id].slot===k&&Looks.owns(S,id))?id:(Looks.DEFAULT[k]||null)}
 S.look=out;return S};
Looks.wear=function(S,id){const it=BY[id];if(!it||!Looks.owns(S,id))return false;Looks.repair(S);
 if(S.look[it.slot]===id&&NONE[it.slot])S.look[it.slot]=null;else S.look[it.slot]=id;return true};
Looks.canTakeOff=slot=>!!NONE[slot];
Looks.buy=function(S,id){const it=BY[id];if(!it||Looks.owns(S,id))return false;const c=S.coins|0;if(c<it.price)return false;
 S.coins=c-it.price;Looks.repair(S);S.looks.push(id);return true};
Looks.give=function(id){const S=window.ET&&ET.S&&ET.S();if(!S||!BY[id])return false;Looks.repair(S);if(!Looks.owns(S,id))S.looks.push(id);if(ET.save)ET.save();return true};
// what a shop sells
Looks.atShop=shop=>I.filter(it=>it.shop===shop&&it.price>0);
})();
