export const stateSources = {
  Chhattisgarh:{
    records:'https://bhuiyan.cg.nic.in/', recordLabel:'Bhuiyan · B-I and P-II',
    map:'https://bhunaksha.cg.nic.in/bhunaksha/', mapState:'22',
    levels:['District','Tehsil','Revenue circle','Village'], trailing:true
  },
  Bihar:{
    records:'https://emutation.bihar.gov.in/biharBhumireport/ViewJamabandi.aspx', recordLabel:'BiharBhumi · Jamabandi',
    map:'https://bhunaksha.bihar.gov.in/10/indexmain.jsp', mapState:'10',
    levels:['District','Subdivision','Circle','Mauza','Survey type','Map instance','Sheet']
  },
  Jharkhand:{
    records:'https://jharbhoomi.jharkhand.gov.in/MISRegister2/DistrictMap.aspx', recordLabel:'Jharbhoomi · Register-II',
    map:'https://jharbhunaksha.jharkhand.gov.in/',
    reason:'Open the official map and complete any verification on Jharbhoomi.'
  },
  Rajasthan:{
    records:'https://apnakhata.rajasthan.gov.in/', recordLabel:'Apna Khata · Jamabandi',
    map:'https://bhunaksha.rajasthan.gov.in/Viewmap/',
    reason:'Open the official portals to view maps and Jamabandi.'
  },
  'Uttar Pradesh':{
    records:'https://upbhulekh.gov.in/', recordLabel:'UP Bhulekh · Khatauni',
    map:'https://upbhunaksha.gov.in/', mapState:'09', plotOnly:true,
    levels:['District','Tehsil','Village'],
    reason:'Use UP BhuNaksha for parcels and UP Bhulekh for the Khatauni.'
  },
  'Andhra Pradesh':{
    records:'https://meebhoomi.ap.gov.in/', recordLabel:'MeeBhoomi',
    map:'https://bhunaksha.ap.gov.in/bhunakshalpm/28/index.jsp', mapLabel:'BhuNaksha citizen login',
    reason:'Select Citizen Login on the official BhuNaksha site and complete its mobile OTP and CAPTCHA verification to view parcels.'
  },
  Goa:{
    records:'https://dslr.goa.gov.in/', recordLabel:'Directorate of Settlement and Land Records',
    map:'https://bhunaksha.goa.gov.in/bhunaksha/', mapState:'30',
    levels:['District','Taluka','Village','Sheet'], trailing:true, multiPlot:true,
    reason:'Choose the official district, taluka, village and sheet to load the parcel map and exact Plot Info.'
  },
  Assam:{
    records:'https://ilrms.assam.gov.in/dhar/index.php/Welcome/SelectLOC',recordLabel:'Dharitree · Jamabandi',
    map:'https://bhunaksha.assam.gov.in/',mapState:'18',levels:['District','Circle','Village'],listOnly:true,
    reason:'Live village directory and Dag records from Assam BhuNaksha and Dharitree. Parcel geometry and owner details remain on the official portals.'
  },
  Maharashtra:{
    records:'https://mahabhumi.gov.in/Mahabhumilink/',recordLabel:'Mahabhumi · Land records',
    map:'https://mahabhunakasha.mahabhumi.gov.in/27/',mapState:'27',levels:['Category','District','Taluka','Village'],
    modern:true,multiPlot:true,reason:'Live vector cadastral maps and exact parcel details for the urban and rural public directories. Available owner and area fields vary by parcel.'
  }
};

export const stateSourcePath='/api/state-maps';
