// tools/iskele/uret.mjs üretir, elle değiştirme. Her sürümde beş liman, her limanda 8 bölüm; kolaydan zora sıralı.
export const PORTS = {
  kolay: [
    ['.....AA.C..B.C..B.C......', '.............B..AAB...CC.', '.............C.AA.C....BB', '.........B....BAAC....C..', '.........B..C.BAAC.......', '......AAB....B........CC.', '.......C....CB.AA.B....B.', '..C....C.....B.AA.B....B.'],
    ['..........CC.B..AABD...BD', 'DD...AA..C....C...BB.....', '.....AADB.C.DB.C.D.......', '..DDD.....C...BCAA.BC...B', '.....AABC..DBC..D........', '..CCC...B.AA.B.........DD', '.............BB.AA.CDD..C', '............BB.AAC....C..'],
    ['BB.DEAACDE..CD...........', '...C..AACD....D.BBB......', '.......BB...DD.AAE....ECC', '.........C...DCAABDC..B..', '........CC..BBBAA..D....D', '.....C..E.C.DEBAADEB..D..', '.......EC.AAECBDD..B.....', '.....D....D.B.CAABEC...E.'],
    ['EEEF.AABFD..BFD....D...CC', '.CCBFAA.BF...BF..D....DEE', '.....CFFBBC.EED.AA.D.....', '.......CCF.BBBFAA.EF.DDE.', '...CC.FFDD....BAA..B..EEB', '...F..AAF...BDD..B...EECC', '...DB.AADB...D...EEE..CC.', '......B....BECCAAED....D.'],
    ['FCCC.F..D.F..DBAAEDB..E..', '...CC...FF....BAAEDB..EDB', 'C....CBBB.DD....AAEF...EF', '..BBB...DD.CCCEAA.FE...FE', '.DEEE.D.CF..BCFAABCF.....', '...BB...CC..EEF.AADF...DF', '..CDEAACDE.FFDE...BB.....', '.....E..B.EDDBFAACBF..C..'],
  ],
  orta: [
    ['...E.BAACE.B..CE...GF..D.GF..D.G....', '.C..FF.CGGEEAA...I..DD.I...HBB...H..', '.DDG.EAA.G.E..CCC.FBBB..F...........', '......GG.....DFFHH.DEE..AAC...BBC...', '...DDD.E..CC.E..BBAAF..G..F..G.....G', '.GGCF.AAECF...EB..D.EB..D.......HH..', '..HCCC..H.EFAAHBEF...B..D....GD....G', '..HIICAAH.GCJFE.G.JFE...JDDD..BBB...'],
    ['DGGGHHD.E...CCE..BAA...B.....B.FF...', '..D.....DGGB...F.B.AAFEB..H.EC..HIIC', '..B..I..BGGI.EEFCI.AAFCJ.D.HHJ.D....', '.DD..F.AA..F....GG.II..C.H...C.HBBEE', '........CEEEAAC.D...C.DHFFGGGH..BB..', 'F.CCC.F..E..F..E......HDAAGBHD..GBHD', '...FGHAA.FGHC...GBC.E..BC.EIII...DDD', '..CC....HHGG..EEII..BBBFAA.D.F...D..'],
    ['..EEB..DD.BF.AA.BF..GCC...G.HH..G...', '....D....CDF.AACDF..BCGG..B.EE..B...', '..CDD...CG....CGHH.EE.B..AA.B..FF.B.', '.JE....JEIG.AAFIG...FIBB..FHHC.DD..C', '..E.....EFF...CDH...CDHB.AA.GB....GB', '.GGG....EE..AAB.D...BHD...CHFF..CH..', '.....EAAH..EF.H..GFBBB.G...CDD...C..', '.......F.C..DF.CBBDJJGGIAA.HEI...HEI'],
    ['II...C.AA..CHGFFFCHG.EBB...EJ.DDDEJ.', '..ICC.G.IHEEG..HF.GAAHF.....FD..BBBD', '..II......CC.HHEE....DGGAA.DB.FF.DB.', 'DHHHJCDAA.JCD.G....BGIIF.B...F.B.EEE', '.HHH.G..D..G..DEEIBBBCFIAA.CF.......', '....F..AA.F.CCHBJJ..HB.ID.GB.ID.GEEI', '...BHIGAABHIG.JCCI..JFF.D.E...D.E...', '...E...AAE....BGGGIIB..CF.B..CF.DDHH'],
    ['....DHAAJEDH..JECH..B.C..IBGFF.I.G..', '..E.....EGG.DDFI..AAFI..CJJHB.C..HB.', '.EEF.....F.GDDDFCG.JJ.CHAAI.CH..I.BB', '..GCCC..G.BHFFIIBH...EDD.AAE........', 'IIIF..GG.F.B.ECDDB.EC.HB.AA.H.....H.', '.....D.AA.ED.II.E..BH.CC.BHFFJ.BGGGJ', 'DIBBH.DIGFH.AAGFC....FC...E.....E...', '.......FFF.E..BDDE..BCCEAAB.H..GGGH.'],
  ],
  zor: [
    ['GGCC.J...F.J.AAFH.x.KKH.I.BEEEI.B.DD', '.FFEDG.AAEDGIIH.JJ..HCBB..xC........', '......B.HHx.B.D.EEAAD......FC.GGGFC.', 'I.FFF.I..BDD...BHH.AAJ.Cx..J.CGG.EEC', '.JJJF..AADF.BEEDHHBG.I.xBGKI..CCK...', '.J...xEJCCIIEHKK..EHB..FAAB.GF.DDDG.', 'HHF.BB.xFJ....FJCC...IEGDAAIEGD.KK.G', '...CFF.BxCI..BHCIG.BHEEGJAA.DGJ...D.'],
    ['.EEE.HIx.CCHIGGD.JI..D.JAAB...FFB...', 'Gx....GCC.F...H.FDAAH.FD..HB..EEEB..', 'D...F.D.HHFEDAAGFEIIBG....BJJ..CC..x', '..GGG.AAE...K.EHHJKBBBDJKCFFDJ.C.xII', '..FFE....CE..HHC.xAA.B...IJB.G.IJDDG', '.I.FF..I.CCCGGG.H..AA.H.x.DBH...DBEE', 'CC.......x....GBDDAAGBF.H.G.FEHJJIIE', '.IIIHG.AA.HG..BDDGFxB.CCF.B...FEEE..'],
    ['FFH..E..H..E..BCCCG.BD..GAAD...x....', '.x...EGGIIIED...H.DAA.H.CCF.....FBBB', 'BBD.IE..DxIEAAC..E..CF..JHHF..JGGGKK', 'EEE..K..JJHK.AA.HCxFF.HC..IDDCBBIGG.', 'EED.JJAAD.BI.GFFBIxGHHHI.GCC...KKK..', 'FF.B..DDDBH.AA.CH.I.ECH.I.EGGx......', '.DJ.G..DJ.GB.IIIxBAAKC.BE.KCF.EHHCF.', 'JKKEB.J.GEB.AAGC..DDDCx.HH.II...FFF.'],
    ['JCCC.KJI..xKJIE.HH.IEFFGAAEB.G...BDD', '...KKKAA..H.FGEEH.FGJCBBDDJC..II.Cx.', 'JJJ.....CBBE..CDIEFAADIEFx.H.GKKKH.G', 'GGGC....BCDDAAB..IH.FJJIHEFKKI.E..x.', 'GBB.JJG.EEEKHHIDCK..IDCFAA.DCF.x....', '..CCD.JJJ.D..HF.GGxHF.B.AA..B..IIEE.', 'H.IIEEHAAG..BBDG.x..DFFF..CCJ..KKKJ.', '.x...CJ.EEECJ.F.GGAAF.DIHHH.DIBBB.D.'],
    ['.FFF.H..GJJH..GEBBxCCEDI.AAEDI......', 'EEFH..IGFHKKIGBCC.AAB.D..JJ.D.....x.', 'CCCJ...EEJ...BDFF..BDGGx.AA.K.HHIIK.', '..F.JxAAFIJ.BBBIJHG.EE.HG..C.HDDDC..', '...F.DAA.F.Dx..FHHGEEE.CG.B.ICJJB.I.', 'B....GBAAI.GBJJICF.KKHCF..DHEE..D.x.', '.x...IGGBD.I..BDJJKKB.E.CAAFE.C..FHH', 'EE.C..AAHC....HCIIJ.FFDGJBBBDGx...D.'],
  ],
};
