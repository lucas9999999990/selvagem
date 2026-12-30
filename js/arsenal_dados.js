/* Gerado pelo ateliê (gera/so_armas.py): as seis armas e os seis amuletos novos. */
const ARSENAL={"heroi":{},"ui":{"i_chumbo":[396,0,64,64,0,0],"i_centelha":[0,66,64,64,0,0],"i_a_pataca":[66,66,64,64,0,0],"i_a_velha":[132,66,64,64,0,0],"i_a_guizo":[198,66,64,64,0,0],"i_a_fita":[264,66,64,64,0,0],"i_a_corisco":[330,66,64,64,0,0],"i_a_sino":[396,66,64,64,0,0]}};
Object.assign(ARTE.heroi, ARSENAL.heroi); for (const n in ARSENAL.ui) { ARSENAL.ui[n].fl = 'icones3'; ARTE.ui[n] = ARSENAL.ui[n]; }
