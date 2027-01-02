/***************************************************************
 * INGENIEROS DEL ESTADO · Enlaces al artículo en el BOE
 *
 * Busca la cita del último párrafo de una explicación («Art. 122.1,
 * Ley 39/2015») y dice qué trozos se enlazan y a dónde. No importa
 * nada de Wix, así que también se prueba fuera (docs/mejoras-test.md).
 *
 * NORMAS: clave → [id del BOE, regla, último artículo, excepciones].
 * El BOE no numera igual sus anclas en todas las normas; la tabla sale
 * del índice de su API de datos abiertos (02/01/2027). Reglas:
 *   a   a24        art  art24       o  aveinticuatro
 *   s   del 10 en adelante, primera cifra y orden: 10 → a1-2, 11 → a1-3
 * Excepciones: «38-42=a3-10» (correlativas) y «20bis=a2-3». Vacía:
 * el artículo no está en el BOE con ancla propia y se enlaza la norma.
 * Si la norma no está en la tabla, la cita se queda sin enlace.
 * Normas de la UE: EUR-Lex, con su identificador europeo (ELI).
 ***************************************************************/

const NORMAS = {
  'L 1/2000': ['BOE-A-2000-323', 'a', 827, '226=a2-13 7bis=a7-2 11bis=a11bis 11ter=a1-3 11quater=a1-5 15bis=a15bis 15ter=a1-2 15quater=a1-4 43bis=a4-3 49bis=a49bis 129bis=a1-6 137bis=a1-7 141bis=a141bis 189bis=a189bis 192bis=a192bis 194bis=a194bis 213bis=a213bis 245bis=a2-15 268bis=a2-14 283bis=a2-2 438bis=a4-4 439bis=a4-5 447bis=a4-2 454bis=a454bis 655bis=a6-2 778bis=a778bis 778ter=a778ter 778quinquies=a778quinquies 778sexies=a778sexies 781bis=a781bis'],
  'L 10/2023': ['BOE-A-2023-8456', 's', 17, ''],
  'L 11/2013': ['BOE-A-2013-8187', 'a', 42, ''],
  'L 11/2022': ['BOE-A-2022-10757', 's', 114, ''],
  'L 12/2002': ['BOE-A-2002-9969', 'a', 68, '68=a6-2 20bis=a2-3 20ter=a2-4 23bis=a23bis 23ter=a23ter 23quinquies=a23quinquies 23sexies=a2-2 33bis=a3-4 34bis=a3-2 34ter=a3-3 34quater=a3-5 47bis=a4-2 47ter=a4-3 54bis=a5-2 54ter=a5-3'],
  'L 14/2013': ['BOE-A-2013-10074', 'a', 76, '71bis=a7-6 74bis=a7-2 74ter=a7-3 74quater=a7-4 74quinquies=a7-5'],
  'L 15/1980': ['BOE-A-1980-8650', 'a', 15, ''],
  'L 15/2007': ['BOE-A-2007-12946', 'a', 81, '19=as19a35 71-79=a7-2 80-81=a8-2 39bis=a3-2 45bis=a4-2'],
  'L 15/2009': ['BOE-A-2009-18004', 'a', 79, '10bis=a1-2'],
  'L 16/1985': ['BOE-A-1985-12534', 'o', 79, '10=adiez'],
  'L 16/1987': ['BOE-A-1987-17803', 'a', 188, '150=as150a165 152=a1-2 166=as166a188'],
  'L 18/1982': ['BOE-A-1982-13818', 'o', 23, '10=adiez'],
  'L 18/2015': ['BOE-A-2015-7731', 'a', 0, ''],
  'L 18/2022': ['BOE-A-2022-15818', 's', 17, ''],
  'L 19/1991': ['BOE-A-1991-14392', 'a', 40, ''],
  'L 19/2013': ['BOE-A-2013-12887', 'a', 40, '6bis=ab'],
  'L 2/1997': ['BOE-A-1997-5630', 'a', 4, ''],
  'L 2/2007': ['BOE-A-2007-5584', 'a', 18, ''],
  'L 2/2011': ['BOE-A-2011-4117', 'a', 114, ''],
  'L 2/2014': ['BOE-A-2014-3248', 'a', 60, ''],
  'L 2/2024': ['BOE-A-2024-15937', 's', 41, ''],
  'L 20/2007': ['BOE-A-2007-13409', 'a', 39, '11bis=a11bis 31bis=a3-3 32bis=a3-4 38bis=a3-2 38ter=a3-5 38quater=a3-6 38quinquies=a3-7'],
  'L 20/2013': ['BOE-A-2013-12888', 'a', 28, ''],
  'L 21/1992': ['BOE-A-1992-17363', 'a', 38, ''],
  'L 21/2011': ['BOE-A-2011-12909', 'a', 23, '16bis=a1-2'],
  'L 22/1973': ['BOE-A-1973-1018', 'o', 121, '10=adiez 35= 100='],
  'L 22/2009': ['BOE-A-2009-20375', 'a', 66, '44bis=a4-2 52bis=a5-2'],
  'L 22/2015': ['BOE-A-2015-8147', 'a', 89, ''],
  'L 23/1982': ['BOE-A-1982-15230', 'o', 12, '4=acuao 10=adiez 11=ao 12=ad'],
  'L 23/2015': ['BOE-A-2015-8168', 'a', 35, ''],
  'L 24/2013': ['BOE-A-2013-13645', 'a', 80, '4bis=a4-4 12bis=a1-2 12ter=a1-3 45bis=a4-2 49bis=a4-3'],
  'L 24/2015': ['BOE-A-2015-8328', 'a', 186, ''],
  'L 25/2014': ['BOE-A-2014-12326', 'a', 53, ''],
  'L 25/2015': ['BOE-A-2015-8469', 'a', 10, ''],
  'L 27/1999': ['BOE-A-1999-15681', 'a', 120, '3bis=a3-2 3ter=a3-3 12bis=a1-2 16bis=a1-3 24bis=a2-2 44bis=a4-2 83bis=a8-2'],
  'L 27/2013': ['BOE-A-2013-13756', 'o', 2, ''],
  'L 27/2014': ['BOE-A-2014-12328', 'a', 132, '15bis=a1-2 30bis=a3-3 38bis=a3-2 38ter=a3-4'],
  'L 27/2022': ['BOE-A-2022-21677', 's', 32, ''],
  'L 28/1990': ['BOE-A-1990-31117', 's', 67, '62-67=a6-7 27bis=a2-23 27ter=a2-24 30bis=a3-14 31bis=a3-16 31ter=a3-17 31quinquies=a3-27 35bis=a3-28 40bis=a4-23 40ter=a4-24 40quater=a4-25 46bis=a4-26'],
  'L 28/2022': ['BOE-A-2022-21739', 's', 26, ''],
  'L 29/1998': ['BOE-A-1998-16718', 'a', 139, '87bis=a87bis 87ter=a8-2 102bis=a102bis 122bis=a122bis 122ter=a1-2 122quater=a1-3 127bis=a127bis 127ter=a127ter 127quinquies=a127quinquies'],
  'L 29/2005': ['BOE-A-2005-21524', 'a', 15, ''],
  'L 3/1976': ['BOE-A-1976-5479', 'o', 9, '4=acuao'],
  'L 3/2013': ['BOE-A-2013-5940', 'a', 39, '9bis=a9-2'],
  'L 3/2015': ['BOE-A-2015-3444', 'a', 28, ''],
  'L 30/2003': ['BOE-A-2003-18920', 'a', 2, '1=ap 2=as'],
  'L 31/1995': ['BOE-A-1995-24292', 'a', 54, '32bis=a32bis'],
  'L 33/2003': ['BOE-A-2003-20254', 'a', 197, '20bis=a20bis 20ter=a20ter 190bis=a190bis'],
  'L 34/1988': ['BOE-A-1988-26156', 'a', 33, '6bis=a6bis'],
  'L 34/2002': ['BOE-A-2002-13758', 'a', 45, '12bis=a12bis 12ter=a1-2 35bis=a3-3 36bis=a3-2 39bis=a39bis 39ter=a3-4'],
  'L 35/2006': ['BOE-A-2006-20764', 'a', 108, '61bis=a61bis 80bis=a80bis 81bis=a81bis 95bis=a95bis 95ter=a9-2'],
  'L 36/2011': ['BOE-A-2011-15936', 'a', 305, '86bis=a8-2 138bis=a1-2 225bis=a2-2 247bis=a2-3 247ter=a2-4'],
  'L 37/1992': ['BOE-A-1992-28740', 'a', 171, '8bis=a8-2 9bis=a9-2 20bis=a2-2 117bis=a117bis 119bis=a119bis 134bis=a134bis 140bis=a140bis 140ter=a140ter 140sexies=a140sexies 163bis=as163bisa163quater 163ter=a163ter 163quinquies=a163quinquies 163sexies=a163sexies 166bis=a1-6 166ter=a1-8 166quater=a1-9 166quinquies=a1-10 167bis=a167bis 167ter=a1-7'],
  'L 37/2007': ['BOE-A-2007-19814', 'a', 11, '3bis=a3-2 3ter=a3-3 10bis=a1-2'],
  'L 38/1992': ['BOE-A-1992-28741', 'a', 104, '50bis=a50bis 50ter=a50ter 52bis=a52bis 52ter=a52ter 64bis=a64bis 64ter=a64ter 64quinquies=a6-2 64sexies=a6-3 70bis=a70bis'],
  'L 38/1999': ['BOE-A-1999-21567', 'a', 20, ''],
  'L 38/2003': ['BOE-A-2003-20977', 'a', 69, ''],
  'L 39/2006': ['BOE-A-2006-21990', 'a', 47, '4bis=a4-2 19bis=a1-2 21bis=a2-2 23bis=a2-3 24bis=a2-4 25bis=a25bis 32bis=a3-2 35bis=a3-3'],
  'L 39/2015': ['BOE-A-2015-10565', 'a', 133, ''],
  'L 4/2023': ['BOE-A-2023-5366', 's', 82, ''],
  'L 40/2015': ['BOE-A-2015-10566', 'a', 158, '46bis=a4-2 55bis=a5-2 84bis=a8-2 108bis=a1-2 108ter=a1-3 108quater=a1-4 108quinquies=a1-5 108sexies=a1-6'],
  'L 43/2003': ['BOE-A-2003-21339', 'a', 80, '12bis=a12bis 18bis=a18bis 24bis=a24bis 24ter=a24ter 27bis=a27bis 35bis=a35bis 48bis=a4-2 50bis=a5-2 54bis=a54bis'],
  'L 43/2015': ['BOE-A-2015-10922', 'a', 9, ''],
  'L 44/2015': ['BOE-A-2015-11071', 'a', 20, ''],
  'L 45/2015': ['BOE-A-2015-11072', 'a', 24, ''],
  'L 47/2003': ['BOE-A-2003-21614', 'a', 182, '47bis=a47bis 116bis=a116bis 139bis=a139bis 150bis=a150bis'],
  'L 48/1960': ['BOE-A-1960-10905', 'o', 159, '100='],
  'L 5/2015': ['BOE-A-2015-4607', 'a', 94, ''],
  'L 50/1981': ['BOE-A-1982-837', 'o', 72, '4=acuao 10=adiez'],
  'L 50/1997': ['BOE-A-1997-25336', 'a', 29, ''],
  'L 50/2002': ['BOE-A-2002-25180', 'a', 46, '32bis=a3-2'],
  'L 53/1984': ['BOE-A-1985-151', 'o', 20, '10=adiez'],
  'L 57/2003': ['BOE-A-2003-23103', 'o', 3, ''],
  'L 58/2003': ['BOE-A-2003-23186', 'a', 271, '29bis=a29bis 66bis=a66bis 80bis=a80bis 95bis=a95bis 177bis=a177bis 177ter=a177ter 177quinquies=a177quinquies 177sexies=a177sexies 201bis=a2-2 206bis=a206bis 241bis=a241bis 241ter=a241ter'],
  'L 7/1985': ['BOE-A-1985-5392', 'a', 141, '24bis=a24bis 32bis=a32bis 57bis=a57bis 70bis=a70bis 70ter=a70ter 70quater=a7-2 75bis=a75bis 75ter=a75ter 84bis=a84bis 84ter=a84ter 85bis=a85bis. 85ter=a85ter. 92bis=a92bis 103bis=a103bis 104bis=a104bis 116bis=a116bis 116ter=a116ter 120bis=a120bis'],
  'L 7/1991': ['BOE-A-1991-7354', 'a', 12, ''],
  'L 7/2020': ['BOE-A-2020-14205', 's', 26, ''],
  'L 7/2022': ['BOE-A-2022-5809', 's', 118, ''],
  'L 8/1989': ['BOE-A-1989-8508', 'a', 27, ''],
  'L 8/1994': ['BOE-A-1994-11418', 's', 10, '8=a8-2 9=a9-2'],
  'L 9/2017': ['BOE-A-2017-12902', 's', 347, ''],
  'L 20/2015': ['BOE-A-2015-7897', 'a', 213, '66bis=a6-2 79bis=a7-2 79ter=a7-3 117bis=ab'],
  'L 21/2013': ['BOE-A-2013-12913', 'a', 64, ''],
  'L 7/2021': ['BOE-A-2021-8447', 's', 40, '15bis=a1-12'],
  'L 30/1992': ['BOE-A-1992-26318', 'a', 146, '39bis=a39bis 71bis=a71bis'],
  'L 14/2011': ['BOE-A-2011-9617', 'a', 47, '4bis=a4-2 4ter=a4-3 11bis=a1-2 22bis=a2-3 23bis=a2-2 32bis=a3-2 35bis=a3-3 36bis=a3-4 36ter=a3-5 36quater=a3-6 36quinquies=a3-7 36sexies=a3-8'],
  'L 17/2022': ['BOE-A-2022-14581', 'a', 0, ''],
  'LO 1/1996': ['BOE-A-1996-1069', 'a', 35, '9bis=a9bis 9ter=a9ter 9quinquies=a9quinquies 14bis=a1-2 17bis=a1-3 19bis=a19bis 20bis=a20bis 20ter=a2-2 20quater=a2-3 20quinquies=a2-4 21bis=a21bis 21ter=a2-5 22bis=a22bis 22ter=a22ter 22quinquies=a22quinquies'],
  'LO 1/2004': ['BOE-A-2004-21760', 'a', 72, '19bis=a1-2 28bis=a2-2 28ter=a2-3'],
  'LO 13/1982': ['BOE-A-1982-20824', 'o', 71, '10=adiez'],
  'LO 2/1979': ['BOE-A-1979-23709', 'o', 102, '10=adiez 100='],
  'LO 2/1980': ['BOE-A-1980-1564', 'o', 19, '10=adiez'],
  'LO 2/1982': ['BOE-A-1982-11584', 'o', 49, '10=adiez'],
  'LO 2/2012': ['BOE-A-2012-5730', 'a', 32, ''],
  'LO 2/2023': ['BOE-A-2023-7500', 's', 100, ''],
  'LO 2/2024': ['BOE-A-2024-15936', 'a', 12, '1=ap 2=as 3=at 4=ac 5=aq 6-7=as-2 8=ao 9=an 10=ad 11= 12=ad-2'],
  'LO 3/1980': ['BOE-A-1980-8648', 'o', 27, '10=adiez'],
  'LO 3/1981': ['BOE-A-1981-10325', 'o', 37, '4=acuao 10=adiez'],
  'LO 3/2007': ['BOE-A-2007-6115', 'a', 78, ''],
  'LO 3/2018': ['BOE-A-2018-16673', 's', 97, '53bis=a5-12'],
  'LO 4/2023': ['BOE-A-2023-10213', 'a', 0, ''],
  'LO 5/1985': ['BOE-A-1985-11672', 'o', 199, '10=adiez 100='],
  'LO 6/1985': ['BOE-A-1985-12666', 'o', 199, '10=adiez'],
  'LO 6/2013': ['BOE-A-2013-11935', 'a', 27, ''],
  'LO 8/1980': ['BOE-A-1980-21166', 'o', 10, ''],
  'LO 8/2021': ['BOE-A-2021-9347', 's', 60, ''],
  'LO 9/1992': ['BOE-A-1992-28426', 's', 22, ''],
  'RD 1066/2007': ['BOE-A-2007-14483', 'a', 50, ''],
  'RD 1098/2001': ['BOE-A-2001-19995', 'a', 204, ''],
  'RD 1106/2020': ['BOE-A-2020-16350', 's', 48, ''],
  'RD 1118/2024': ['BOE-A-2024-22929', 's', 37, '18bis=a1-12'],
  'RD 1125/2024': ['BOE-A-2024-22935', 's', 14, ''],
  'RD 1217/2024': ['BOE-A-2024-25205', 's', 125, ''],
  'RD 1330/1997': ['BOE-A-1997-18548', 'a', 16, ''],
  'RD 1372/1986': ['BOE-A-1986-17958', 'art', 135, '1=a1'],
  'RD 1465/1999': ['BOE-A-1999-19277', 'a', 11, ''],
  'RD 1483/2012': ['BOE-A-2012-13419', 's', 53, '10-48=a10 49=a4-2'],
  'RD 1495/2011': ['BOE-A-2011-17560', 'a', 11, ''],
  'RD 1514/2007': ['BOE-A-2007-19884', 'a', 2, ''],
  'RD 1515/2007': ['BOE-A-2007-19966', 'a', 5, ''],
  'RD 1567/1985': ['BOE-A-1985-18958', 'a', 3, ''],
  'RD 1855/2009': ['BOE-A-2009-20890', 'a', 19, ''],
  'RD 1955/2000': ['BOE-A-2000-24019', 'a', 204, '176=as176a180 190=as190a193 194=as194a199 200=as200a204 59bis=a59bis 66bis=a66bis 84bis=a8-2 110bis=a110bis 110ter=a110ter 121bis=a121bis 132bis=a1-2 132ter=a1-3 132quater=a1-4'],
  'RD 2099/1983': ['BOE-A-1983-21534', 'art', 21, ''],
  'RD 210/2024': ['BOE-A-2024-3796', 's', 14, ''],
  'RD 221/2008': ['BOE-A-2008-3868', 's', 14, ''],
  'RD 253/2024': ['BOE-A-2024-4865', 's', 17, ''],
  'RD 260/1986': ['BOE-A-1986-3946', 'art', 5, ''],
  'RD 311/2022': ['BOE-A-2022-7191', 's', 41, ''],
  'RD 33/1986': ['BOE-A-1986-1216', 'a', 51, ''],
  'RD 4/2010': ['BOE-A-2010-1331', 'a', 29, ''],
  'RD 409/2024': ['BOE-A-2024-8193', 's', 10, ''],
  'RD 413/2014': ['BOE-A-2014-6123', 'a', 53, '26bis=a2-3 29bis=a2-2 33bis=a3-2 33ter=a3-3 33quater=a3-4'],
  'RD 43/2021': ['BOE-A-2021-1192', 's', 15, ''],
  'RD 503/2024': ['BOE-A-2024-10239', 's', 18, ''],
  'RD 524/2023': ['BOE-A-2023-14679', 's', 24, ''],
  'RD 56/2016': ['BOE-A-2016-1460', 's', 14, ''],
  'RD 634/2026': ['BOE-A-2026-16550', 's', 27, ''],
  'RD 67/2010': ['BOE-A-2010-2161', 's', 11, ''],
  'RD 799/2005': ['BOE-A-2005-12178', 's', 15, ''],
  'RD 887/2006': ['BOE-A-2006-13371', 'a', 103, '35=a3-2 22bis=a2-2'],
  'RD 931/2017': ['BOE-A-2017-13065', 'a', 3, ''],
  'RD 951/2005': ['BOE-A-2005-14836', 'a', 31, ''],
  'RD 97/2014': ['BOE-A-2014-2110', 'a', 49, ''],
  'RD 364/1995': ['BOE-A-1995-8729', 'a', 80, '66bis=a66bis 66ter=a66ter'],
  'RDL 12/2018': ['BOE-A-2018-12257', 's', 42, ''],
  'RDL 13/2010': ['BOE-A-2010-18651', 'a', 20, ''],
  'RDL 13/2022': ['BOE-A-2022-12482', 'a', 6, '1=ap 2=as 3=at 4=ac 5=aq 6=as-2'],
  'RDL 21/2012': ['BOE-A-2012-9365', 'a', 16, ''],
  'RDL 36/1978': ['BOE-A-1978-28739', 'o', 5, ''],
  'RDL 4/2012': ['BOE-A-2012-2722', 'a', 12, ''],
  'RDL 5/2023': ['BOE-A-2023-15135', 's', 226, ''],
  'RDL 6/2019': ['BOE-A-2019-3244', 'a', 7, ''],
  'RDL 6/2023': ['BOE-A-2023-25758', 's', 129, ''],
  'RDLeg 1/1993': ['BOE-A-1993-25359', 'a', 58, '57bis=a57bis'],
  'RDLeg 1/2001': ['BOE-A-2001-14276', 'a', 135, '16bis=a16bis 36bis=a36bis 36ter=a36ter 40bis=a40bis 77bis=a7-2 92bis=a92bis 92ter=a92ter 99bis=a99bis 108bis=a108bis 109bis=a1-2 109ter=a1-3 109quater=a1-4 109quinquies=a1-5 111bis=a111bis 112bis=a112bis 121bis=a121bis 123bis=a123bis'],
  'RDLeg 1/2007': ['BOE-A-2007-20555', 'a', 170, '166-170=a1-2 20bis=a2-2 20ter=a2-3 52bis=a5-2 52ter=a5-3 59bis=a59bis 60bis=a60bis 60ter=a60ter 66bis=a66bis 66ter=a66ter 76bis=a76bis 97bis=a9-2 106bis=a1-15 108bis=a1-16 108ter=a1-17 108quinquies=a1-19 108sexies=a1-20 115bis=a1-7 115ter=a1-8 115quater=a1-9 119bis=a1-10 119ter=a1-11 119quater=a1-12 126bis=a1-13 127bis=a1-14'],
  'RDLeg 1/2010': ['BOE-A-2010-10544', 'a', 541, '516=a516-2 517=a517-2 518=a518-2 519=a519-2 520=a520-2 521=a521-2 522=a522-2 523=a523-2 524=a524-2 525=a525-2 526=a526-2 527=a527-2 528=a528-2 535=a5-25 538=a538-2 4bis=a4bis 11bis=a11bis 11ter=a11ter 20bis=a2-3 22bis=a2-4 40bis=a4-3 40ter=a4-4 40quater=a4-5 40quinquies=a4-6 182bis=a1-2 197bis=a197bis 212bis=a212bis 231bis=a2-2 241bis=a241bis 249bis=a249bis 348bis=a348bis 424bis=a424bis 424ter=a424ter 497bis=a4-2 511bis=a511bis 520bis=a5-2 520ter=a5-3 521bis=a521bis 522bis=a5-4 524bis=a5-5 524ter=a5-6 527bis=a5-7 527ter=a5-8 527quater=a5-9 527quinquies=a5-10 527sexies=a5-11 529bis=a529bis 529ter=a529ter 529quinquies=a529quinquies 529sexies=a529sexies 535bis=a5-21 535ter=a5-22 535quater=a5-23 535quinquies=a5-24'],
  'RDLeg 1/2013': ['BOE-A-2013-12632', 'a', 105, '7bis=a7-2 7ter=a7-3 13bis=a1-2 29bis=a2-2'],
  'RDLeg 1/2020': ['BOE-A-2020-4859', 's', 755, '753-755=a7-68 37bis=a3-112 37ter=a3-113 37quater=a3-114 37quinquies=a3-115 224bis=a2-112 224ter=a2-113 224quater=a2-114 224quinquies=a2-115 224sexies=a2-116 296bis=a2-118 317bis=a3-116 399bis=a3-117 399ter=a3-118 401bis=a4-112 414bis=a4-113 415bis=a4-114 423bis=a4-115 445bis=a4-116 450bis=a4-117 450ter=a4-118 451bis=a4-119 492bis=a4-120 492ter=a4-121 493bis=a4-122 493ter=a4-123 496bis=a4-124 498bis=a4-125 498ter=a4-126 499bis=a4-127 499ter=a4-128 500bis=a5-112 508bis=a5-113 616bis=a6-112 624bis=a6-113 628bis=a6-114 691bis=a6-115 691ter=a6-116 691quater=a6-117 691quinquies=a6-118 692bis=a6-119 694bis=a6-120 694ter=a6-121 697bis=a6-122 697ter=a6-123 697quater=a6-124 697quinquies=a6-125 697sexies=a6-126 698bis=a6-127 698ter=a6-128 698quater=a6-129 698quinquies=a6-130 699bis=a6-131 699ter=a6-132 699quater=a6-133 707bis=a7-65 735bis=a7-66 745bis=a7-67'],
  'RDLeg 2/2004': ['BOE-A-2004-4214', 'a', 223, '48bis=a48bis 193bis=a193bis'],
  'RDLeg 2/2011': ['BOE-A-2011-16467', 'a', 322, '142=a142-2 143=a143-2 144=a144-2 145=a145-2 146=a146-2 147=a147-2 148=a148-2 149=a149-2 150=a150-2 151=a151-2 152=a152-2 153=a153-2 154=a154-2 155=a155-2 321-322=a3-2 159bis=a159bis 241bis=a241bis'],
  'RDLeg 2/2015': ['BOE-A-2015-11430', 'a', 92, '20bis=a2-2 21bis=a2-3 47bis=a4-2 48bis=a4-3'],
  'RDLeg 4/2000': ['BOE-A-2000-12140', 'a', 37, ''],
  'RDLeg 5/2015': ['BOE-A-2015-11719', 'a', 100, '47bis=a4-2'],
  'RDLeg 670/1987': ['BOE-A-1987-12636', 'a', 64, '37bis=a37bis 37ter=a37ter 52bis=a52bis'],
  'RDLeg 8/2015': ['BOE-A-2015-11724', 'a', 373, '154=a 19bis=a1-4 50bis=a5-2 74bis=a7-2 127bis=a1-5 153bis=a1-2 153ter=a1-3 206bis=a2-4 249bis=a2-3 249ter=a2-2 249quater=a2-5 310bis=a3-2 313bis=a3-3'],
  'LO 3/1984': ['BOE-A-1984-7249', 'o', 12, '11=aundecimo 12=aduodecimo'],
  'RDL 17/1977': ['BOE-A-1977-6061', 'o', 45, '1=auno 2=ados 3=atres 4=acuatro 5=acinco 6=aseis 7=asiete 8=aocho 9=anueve 10=adiez 43='],
  'L 10/2021': ['BOE-A-2021-11472', 's', 22, ''],
  'RD 203/2021': ['BOE-A-2021-5032', 's', 65, ''],
  'RDL 36/2020': ['BOE-A-2020-17340', 's', 69, '52bis=a5-12'],
  'L 2/2023': ['BOE-A-2023-4513', 's', 68, ''],
  'CE': ['BOE-A-1978-31229', 'a', 169, ''],
  'CC': ['BOE-A-1889-4763', 'art', 1976, '1=a1 127-130=a127 325-332=a325 1231=art.1231a1253 94bis=a9 172bis=a172bis 172ter=a172ter 173bis=art173bis 176bis=a176bis 237bis=art237bis 239bis=a239bis 299bis=art299bis 333bis=a3-3 914bis=a9-2 958bis=a 1863bis=art.1863bis 1864bis=art.1864bis 1865bis=art.1865bis 1866bis=art.1866bis 1867bis=art.1867bis 1868bis=art.1868bis 1869bis=art.1869bis 1870bis=art.1870bis 1871bis=art.1871bis 1872bis=art.1872bis 1873bis=art.1873bis'],
  'CCom': ['BOE-A-1885-6627', 'art', 955, '1-4=a1 64-80= 100-105= 151-157=a151 158=art158-159 159-168= 349-379=a349 380-438= 443-543= 573-941=a573 38bis=art38bis 43bis=art43bis'],
  'LEF': ['BOE-A-1954-15431', 'o', 128, '10=adiez 47= 100='],
  'RegCongreso': ['BOE-A-1982-5196', 'art', 207, '1=a1 169=art169-2'],
  'RRM': ['BOE-A-1996-17533', 'a', 428, '61bis=a61bis 94bis=a9-2 131bis=a131bis 160bis=a160bis 224bis=a224bis 226bis=a226bis 269bis=a269bis 308bis=a3-2 308ter=a3-3 308quater=a3-4 308quinquies=a3-5 309bis=a309bis']
};

const NOMBRES = [
  [/Constituci[oó]n(?: Española)?/, 'CE'],
  [/Ley de Expropiación Forzosa(?: de 1954)?/, 'LEF'],
  [/(?:[Tt]exto refundido de la )?Ley de Sociedades de Capital/, 'RDLeg 1/2010'],
  [/(?:[Tt]exto refundido de la )?Ley Concursal/, 'RDLeg 1/2020'],
  [/(?:[Tt]exto refundido de la )?Ley General de la Seguridad Social/, 'RDLeg 8/2015'],
  [/TREBEP|EBEP|(?:[Tt]exto refundido (?:de la Ley )?del )?Estatuto Básico del Empleado Público/, 'RDLeg 5/2015'],
  [/(?:[Tt]exto refundido (?:de la Ley )?del )?Estatuto de los Trabajadores/, 'RDLeg 2/2015'],
  [/Código Civil/, 'CC'],
  [/Código de Comercio/, 'CCom'],
  [/Reglamento del Congreso(?: de los Diputados)?/, 'RegCongreso'],
  [/Reglamento del Registro Mercantil/, 'RRM'],
  [/Tratado de Funcionamiento de la (?:UE|Unión Europea)|TFUE/, 'TFUE'],
  [/Tratado de la (?:UE|Unión Europea)|TUE/, 'TUE']
];
const RANGOS = [
  ['Real Decreto Legislativo|RDLeg', 'RDLeg'], ['Real Decreto-ley|RDL', 'RDL'], ['Real Decreto|RD', 'RD'],
  ['Ley Orgánica|LO', 'LO'], ['Ley', 'L']
];
const NORMA = new RegExp(
  '(?:' + RANGOS.map(([r]) => `(${r})`).join('|') + ') (\\d+/\\d{4})(?!\\d)' +
  '|(Reglamento|Directiva|Decisión) (?:\\((?:UE|CE|CEE)(?:, Euratom)?\\) )?(n\\.º )?(\\d+)/(\\d+)(?:/(?:UE|CE|CEE))?' +
  '|' + NOMBRES.map(([r]) => `(${r.source})`).join('|'), 'g');
const SUFIJO = '(?: (?:bis|ter|quater|quáter|quinquies|sexies|septies|octies|nonies|decies|terdecies)(?!\\w))?';

const UNI = ['', 'primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'septimo', 'octavo', 'noveno', 'decimo'];
const CARD = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'.split(' ');
const DEC = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
function enLetra(n) {
  if (n < 30) return CARD[n];
  if (n < 100) return DEC[Math.floor(n / 10)] + (n % 10 ? 'y' + CARD[n % 10] : '');
  return n === 100 ? 'cien' : 'ciento' + enLetra(n - 100);
}

const excepciones = {};
function excepcion(clave, art) {
  if (!excepciones[clave]) {
    const m = excepciones[clave] = new Map();
    NORMAS[clave][3].split(' ').filter(Boolean).forEach((e) => {
      const [que, id] = e.split('=');
      const [de, a] = que.split('-');
      if (!a) { m.set(de, id); return; }
      const [, base, n] = /^(.*?)(\d*)$/.exec(id);
      for (let k = Number(de); k <= Number(a); k++) m.set(String(k), id && base + (Number(n) + k - Number(de)));
    });
  }
  return excepciones[clave].get(art);
}

// Ancla del artículo dentro de la norma, o vacío si no se sabe con seguridad.
function ancla(clave, art) {
  const [, regla, ultimo] = NORMAS[clave];
  const x = excepcion(clave, art);
  if (x != null) return x;
  const n = Number(art);
  if (!Number.isInteger(n) || n < 1 || n > ultimo) return '';
  if (regla === 'art') return 'art' + n;
  if (regla === 'o') return 'a' + (n <= 10 ? UNI[n] : enLetra(n));
  if (regla === 'a' || n < 10) return 'a' + n;
  // Regla s: orden entre los artículos que empiezan por la misma cifra.
  const c = String(n)[0];
  let k = 1;
  for (let i = Number(c) * 10; i <= n; i++) if (String(i)[0] === c) k++;
  return 'a' + c + '-' + k;
}

function direccion(clave, art) {
  if (clave === 'TFUE' || clave === 'TUE') {
    const t = clave === 'TFUE' ? 'tfeu_2016' : 'teu_2016';
    return `https://eur-lex.europa.eu/eli/treaty/${t}/${/^\d+$/.test(art) ? 'art_' + art + '/' : ''}oj/spa`;
  }
  if (clave.startsWith('eli/')) return `https://eur-lex.europa.eu/${clave}/oj/spa`;
  const a = art ? ancla(clave, art) : '';
  return 'https://www.boe.es/buscar/act.php?id=' + NORMAS[clave][0] + (a ? '#' + a : '');
}

function claveDe(m) {
  const r = RANGOS.findIndex((_, i) => m[i + 1]);
  if (r >= 0) return RANGOS[r][1] + ' ' + m[6];
  if (m[7]) {
    // Desde 2015 el año va delante; antes, en los reglamentos iba detrás: 182/2011, 1467/97.
    const [, , , , , , , tipo, no, x, y] = m;
    const delante = tipo !== 'Reglamento' || (!no && /^20(1[5-9]|[2-9]\d)$/.test(x));
    const anyo = delante ? x : y;
    return `eli/${{ Reglamento: 'reg', Directiva: 'dir', Decisión: 'dec' }[tipo]}/${anyo.length === 2 ? '19' + anyo : anyo}/${delante ? y : x}`;
  }
  return NOMBRES[NOMBRES.findIndex((_, i) => m[i + 11])][1];
}

// Artículos citados: [{ art, ini, fin }]. Con «Art.» en singular solo cuenta el primero.
function articulos(texto, base) {
  const m = /\b[Aa]rts?\. /.exec(texto);
  if (!m || /anexo|protocolo/i.test(texto)) return [];
  const resto = texto.slice(m.index + m[0].length);
  const uno = new RegExp('^(\\d+' + SUFIJO + ')(?:\\.(?:\\d+(?:\\.[ªº])?|[a-zñ]{1,2}\\)|[A-Z][a-z]+))*');
  const lista = [];
  let i = 0;
  for (;;) {
    const a = uno.exec(resto.slice(i));
    if (!a) break;
    lista.push({ art: a[1].replace(' ', ''), ini: base + m.index + (lista.length ? m[0].length + i : 0), fin: base + m.index + m[0].length + i + a[0].length });
    if (!/^arts/i.test(m[0])) break;
    i += a[0].length;
    const sep = /^(?:, | y | e | a | al )/.exec(resto.slice(i));
    if (!sep) break;
    i += sep[0].length;
  }
  return lista;
}

// Trozos de la explicación que llevan enlace: [[desde, hasta, url], …].
export function enlacesBoe(texto) {
  const t = String(texto || '').trim();
  const corte = t.lastIndexOf('\n') + 1;
  const cita = t.slice(corte);
  if (cita.length > 260 || !/^(?:Arts?\. \d|Ley |LO |Real Decreto|RD|Constituci|Reglamento|Directiva|Decisión|TREBEP|Estatuto)/.test(cita)) return [];
  const enlaces = [];
  let desde = 0;
  NORMA.lastIndex = 0;
  for (let m = NORMA.exec(cita); m; m = NORMA.exec(cita)) {
    const clave = claveDe(m);
    const tramo = cita.slice(desde, m.index);
    const entreParentesis = /\($/.test(tramo);
    const fin = m.index + m[0].length;
    const conocida = NORMAS[clave] || !/^[A-Z]+[a-z]* \d/.test(clave);
    if (!entreParentesis && conocida) {
      const arts = articulos(tramo, desde);
      const distintos = new Set(arts.map((a) => a.art));
      if (distintos.size <= 1) {
        enlaces.push([arts.length ? arts[0].ini : m.index, fin, direccion(clave, arts.length ? arts[0].art : '')]);
      } else {
        arts.forEach((a) => enlaces.push([a.ini, a.fin, direccion(clave, a.art)]));
        enlaces.push([m.index, fin, direccion(clave, '')]);
      }
    }
    desde = fin;
  }
  return enlaces.map(([a, b, url]) => [corte + a, corte + b, url]);
}
