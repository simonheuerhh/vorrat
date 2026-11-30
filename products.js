// Produktliste: Name, Suchbegriffe und Standard-Lagerort.
// (Die Tageswerte stammen aus einer früheren Version mit Haltbarkeit und werden derzeit nicht angezeigt.)
// Format pro Zeile:  Name | Suchbegriffe (Komma) | Standard-Lagerort | Kühlschrank,Gefrierfach,Regal,Schrank
// Lagerorte: k = Kühlschrank (Keller), f = Kühlfach/Gefrierfach (Keller), r = Regal (Keller), s = Aufbewahrungsschrank
// "-" = für diesen Ort nicht geeignet. Werte sind Faustregeln, keine Garantie.
window.VORRAT_PRODUCTS = `Äpfel|apfel,äpfel,aepfel|r|30,240,60,14
Birnen|birne,birnen|k|14,240,21,5
Bananen|banane,bananen|s|-,90,5,5
Orangen|orange,orangen,apfelsine|r|21,-,21,10
Mandarinen|mandarine,mandarinen,clementine,clementinen|r|14,-,14,7
Zitronen|zitrone,zitronen,limette,limetten|k|28,-,21,10
Weintrauben|traube,trauben,weintrauben|k|7,240,3,2
Erdbeeren|erdbeere,erdbeeren|k|3,240,1,1
Himbeeren|himbeere,himbeeren|k|3,240,1,1
Heidelbeeren|heidelbeere,heidelbeeren,blaubeeren|k|7,240,2,2
Kiwis|kiwi,kiwis|k|28,-,10,7
Mango|mango,mangos|s|5,240,5,4
Ananas|ananas|s|5,180,4,3
Pfirsiche|pfirsich,pfirsiche,nektarine,nektarinen|k|5,240,3,3
Pflaumen|pflaume,pflaumen,zwetschgen|k|5,240,3,3
Kirschen|kirsche,kirschen|k|5,240,2,2
Melone|melone,wassermelone,honigmelone|r|7,-,10,7
Avocados|avocado,avocados|s|5,-,4,4
Kartoffeln|kartoffel,kartoffeln|r|-,-,60,14
Süßkartoffeln|süßkartoffel,süßkartoffeln,suesskartoffel|r|-,-,21,14
Zwiebeln|zwiebel,zwiebeln|r|30,240,60,30
Knoblauch|knoblauch|r|30,-,90,60
Möhren|möhre,möhren,karotte,karotten,moehren|k|21,300,14,5
Tomaten|tomate,tomaten,cherrytomaten|r|7,-,7,5
Gurke|gurke,gurken,salatgurke|k|7,-,5,3
Paprika|paprika|k|10,240,5,4
Zucchini|zucchini,zucchinis|k|7,240,5,3
Aubergine|aubergine,auberginen|k|7,-,5,3
Brokkoli|brokkoli,broccoli|k|5,300,2,2
Blumenkohl|blumenkohl|k|7,300,3,3
Salat|salat,kopfsalat,eisbergsalat,eisberg,rucola,feldsalat|k|5,-,2,1
Spinat|spinat,blattspinat|k|3,300,1,1
Champignons|champignon,champignons,pilze,pilz|k|5,240,2,1
Lauch|lauch,porree|k|10,240,7,3
Sellerie|sellerie,staudensellerie,knollensellerie|k|21,240,14,5
Kohlrabi|kohlrabi|k|10,240,7,3
Kohl|weißkohl,rotkohl,wirsing,spitzkohl,kohl|k|30,240,30,7
Radieschen|radieschen|k|7,-,3,2
Frühlingszwiebeln|frühlingszwiebel,frühlingszwiebeln,lauchzwiebeln|k|7,240,3,2
Ingwer|ingwer|k|21,180,14,14
Kräuter|kräuter,petersilie,schnittlauch,dill,koriander,minze|k|5,180,2,2
Basilikum|basilikum|s|-,180,5,5
Milch|milch,frischmilch,vollmilch|k|7,90,-,-
H-Milch|h-milch,haltbare milch,hafermilch,mandelmilch,sojamilch|s|90,-,90,90
Joghurt|joghurt,jogurt,naturjoghurt|k|21,-,-,-
Quark|quark,magerquark,skyr|k|14,-,-,-
Sahne|sahne,schlagsahne,schmand,saure sahne,creme fraiche|k|10,90,-,-
Butter|butter|k|30,180,-,-
Käse|käse,gouda,emmentaler,bergkäse,parmesan,cheddar|k|28,120,-,-
Frischkäse|frischkäse|k|21,-,-,-
Mozzarella|mozzarella,feta,burrata|k|14,-,-,-
Eier|ei,eier|k|28,-,21,14
Hackfleisch|hack,hackfleisch,gehacktes|k|1,90,-,-
Hähnchen|hähnchen,hühnchen,hähnchenbrust,chicken,huhn|k|2,270,-,-
Fleisch|fleisch,schnitzel,steak,braten,gulasch,kotelett|k|3,180,-,-
Würstchen|würstchen,bratwurst,wiener|k|10,90,-,-
Aufschnitt|aufschnitt,wurst,salami,schinken|k|7,60,-,-
Fisch|fisch,lachs,forelle,kabeljau|k|1,180,-,-
Tofu|tofu|k|14,90,-,-
Brot|brot,vollkornbrot,laib|s|7,90,4,4
Brötchen|brötchen,semmeln,baguette|s|-,90,1,1
Toast|toast,toastbrot|s|10,90,7,7
Nudeln|nudeln,pasta,spaghetti,penne,fusilli|s|-,-,365,365
Reis|reis,basmati|s|-,-,540,540
Mehl|mehl|s|-,-,270,270
Zucker|zucker|s|-,-,1000,1000
Haferflocken|haferflocken|s|-,-,270,270
Müsli|müsli,cornflakes,cerealien|s|-,-,180,180
Konserven|konserve,konserven,dose,dosen,mais,erbsen,bohnen,kichererbsen,thunfisch|s|-,-,730,730
Dosentomaten|dosentomaten,passierte tomaten,tomatenmark,passata|s|-,-,540,540
Linsen|linsen|s|-,-,540,540
Kaffee|kaffee,kaffeebohnen|s|-,-,180,180
Tee|tee|s|-,-,540,540
Öl|öl,olivenöl,rapsöl,sonnenblumenöl|s|-,-,365,365
Essig|essig,balsamico|s|-,-,1000,1000
Honig|honig|s|-,-,1000,1000
Marmelade|marmelade,konfitüre,nutella,aufstrich|s|-,-,365,365
Ketchup|ketchup,senf,mayo,mayonnaise,soße,sauce|s|-,-,270,270
Gewürze|gewürz,gewürze,salz,pfeffer,paprikapulver|s|-,-,730,730
Chips|chips,nüsse,erdnüsse,cracker|s|-,-,120,120
Süßigkeiten|kekse,schokolade,gummibärchen,süßigkeiten|s|-,-,270,270
Saft|saft,orangensaft,apfelsaft|s|-,-,270,270
Wasser|wasser,mineralwasser,sprudel|r|-,-,365,365
Getränke|cola,limo,limonade,bier,eistee|r|180,-,180,180
Wein|wein,rotwein,weißwein,sekt|r|-,-,1000,1000
TK-Pizza|pizza,tk-pizza,tiefkühlpizza|f|-,270,-,-
TK-Gemüse|tk-gemüse,tiefkühlgemüse,tk|f|-,365,-,-
Eis|eis,eiscreme|f|-,365,-,-
Pommes|pommes,kroketten|f|-,300,-,-`;

// Startauswahl für "Häufig gekauft", bis eigene Einkäufe vorliegen.
window.VORRAT_DEFAULT_FAVS = ["Milch","Eier","Brot","Äpfel","Bananen","Tomaten","Gurke","Käse","Joghurt","Butter","Nudeln","Kartoffeln","Zwiebeln","Paprika","Hackfleisch"];
