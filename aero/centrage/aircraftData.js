// Base de données des spécifications des avions (PA-28, TB-20, Abeille)
const aircraftData = [
  {
    name: "PA 28 Warrior II (F-GDJF)",
    params: {
      masseVide: 734.5,
      masseVideBL: 2.18,
      piloteBL: 2.04,
      passagersARBL: 3,
      carburantBL: 2.41,
      carburantMax: 162,
      densite: 0.84,
      bagagesBL: 3.63,
      bagagesMax: 23,
      consoMasse: -1,
      consoBL: 2.41,
      masseMax: 1107,
      sch_x: [210.75, 210.75, 224.2, 236.25, 236.25, 236.25],
      sch_y: [550, 885, 1107, 1107, 550, 550],
      limite_x: [212.5, 236.25, 236.25],
      limite_y: [910, 910, 910]
    }
  },
  {
    name: "PA 28 TDI Cadet (F-GIED)",
    params: {
      masseVide: 728,
      masseVideBL: 2.169,
      piloteBL: 2.04,
      passagersARBL: 3,
      carburantBL: 2.41,
      carburantMax: 162,
      densite: 0.84,
      bagagesBL: 3.63,
      bagagesMax: 23,
      consoMasse: -1,
      consoBL: 2.41,
      masseMax: 1055,
      sch_x: [210.75, 210.75, 220.9, 236.25, 236.25, 236.25],
      sch_y: [725, 880, 1055, 1055, 725, 725],
      limite_x: [213.5, 236.25, 236.25],
      limite_y: [925, 925, 925]
    }
  },
  {
    name: "PA 28 Archer II (F-GGAC)",
    params: {
      masseVide: 731.9,
      masseVideBL: 2.189,
      piloteBL: 2.045,
      passagersARBL: 3,
      carburantBL: 2.413,
      carburantMax: 182,
      densite: 0.72,
      bagagesBL: 3.627,
      bagagesMax: 91,
      consoMasse: -1,
      consoBL: 0,
      masseMax: 1157,
      sch_x: [207.8, 207.8, 225.75, 236.25, 236.25, 236.25],
      sch_y: [550, 930, 1157, 1157, 550, 550],
      limite_x: [210.325, 236.25, 236.25],
      limite_y: [960, 960, 960]
    }
  },
  {
    name: "TB 20 (F-HAGE)",
    params: {
      masseVide: 909,
      masseVideBL: 0.91,
      piloteBL: 1.155,
      passagersARBL: 2.035,
      carburantBL: 1.085,
      carburantMax: 326,
      densite: 0.72,
      bagagesBL: 2.6,
      bagagesMax: 65,
      consoMasse: -1,
      consoBL: 0,
      masseMax: 1400,
      sch_x: [91.25, 91.25, 93.75, 103.125, 121.875, 121.875],
      sch_y: [900, 1000, 1250, 1400, 1400, 900],
      limite_x: [121.875, 121.875, 121.875],
      limite_y: [900, 900, 900]
    }
  },
  {
    name: "Abeille D140 (F-GONG)",
    params: {
      masseVide: 513.13,
      masseVideBL: 0.391,
      piloteBL: 0.48,
      passagersARBL: 1.28,
      carburantBL: 1.12,
      carburantMax: 110,
      densite: 0.72,
      bagagesBL: 0,
      bagagesMax: 0,
      consoMasse: -1,
      consoBL: 0,
      masseMax: 840,
      sch_x: [31, 31, 47, 58, 58, 58],
      sch_y: [500, 600, 840, 840, 500, 500],
      limite_x: [43, 51, 51],
      limite_y: [775, 775, 500]
    }
  }
];
