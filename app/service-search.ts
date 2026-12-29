import {validDate} from './szallas/model';
export function serviceQuery(destination:string,start:string,end:string,today:string,car:boolean){
 const city=destination.trim(); if(!city||city.length>150)return null;
 if(start&&(!validDate(start)||start<today))return null;
 if(end&&(!start||!validDate(end)||end<start||(car&&end===start)))return null;
 if(car&&Boolean(start)!==Boolean(end))return null;
 return {destination:city,start,end};
}
