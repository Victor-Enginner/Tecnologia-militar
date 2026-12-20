const examples=[
 [0,'Porto Alegre',-51.22,-30.03,'Guaíba · 4,2 m'],
 [1,'Pantanal',-56.6,-18.3,'Foco de calor'],
 [2,'Costa do Chile',-72,-33,'Magnitude 4,8'],
 [3,'Manaus',-60,-3.1,'Umidade · 87%'],
 [4,'Atlântico Sul',-30,-19,'Ondas · 2,1 m'],
 [0,'Rio Branco',-67.8,-9.98,'Rio Acre · 14,1 m'],
 [1,'Cerrado',-46,-10,'Foco de calor'],
 [3,'Recife',-34.9,-8,'Vento · 17 km/h'],
 [2,'Andes peruanos',-75,-13,'Magnitude 4,1'],
 [4,'Pacífico Sul',-94,-25,'Ondas · 1,8 m'],
 [3,'Belém',-48.49,-1.45,'Chuva · 8 mm'],
 [3,'Buenos Aires',-58.38,-34.6,'Pressão · 1012 hPa'],
 [4,'Atlântico Norte',-42,16,'Ondas · 1,4 m'],
 [3,'Lisboa',-9.14,38.72,'Umidade · 66%'],
 [2,'Japão',140,36,'Magnitude 4,5'],
 [3,'Cidade do Cabo',18.4,-34,'Vento · 20 km/h'],
 [1,'Austrália',135,-24,'Foco de calor']
].map(([type,name,x,y,value],i)=>({id:"demo:"+i,observedAt:null,type,name,x,y,value,source:'Simulado'}))

